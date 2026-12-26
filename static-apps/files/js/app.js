/**
 * VaultFile by ddukkit — Client Hydration & Zero-Upload Workbench Controller
 * Hydrates pre-rendered SSG tool pages & powers instant client-side conversions,
 * live 0-Byte Upload telemetry verification, Command-K search, and 3-engine monetization.
 */

import { CATEGORIES, LOCALES, TOOLS, buildToolSeoContent } from "./catalog.js?v=20261226v2";
import {
  MONETIZE_CONFIG,
  deactivateProLicense,
  getProStatus,
  isTossEnvironment,
  trackEvent,
  verifyAndActivateGumroadLicense,
} from "./monetize-config.js?v=20261226v2";
import { compressImageToTargetKB, inspectImageExif, stripJpegSegmentsLossless, transformImage } from "./engines/image-exif.js";
import {
  compressPdfToTarget,
  generateInvoicePdf,
  imagesToPdf,
  mergePdfFiles,
  pdfToImages,
  redactSanitizePdf,
  rotateReorderPdf,
  signWatermarkPdf,
  splitPdfFile,
} from "./engines/pdf-studio.js";
import { extractVideoFrames, processAudioFile, videoToAnimatedGif } from "./engines/media-studio.js";
import {
  computeFileChecksums,
  convertMarkdownDocument,
  convertStructuredData,
  fixGarbledCsv,
  generateQrCodeFiles,
  processBase64File,
  processZipArchive,
} from "./engines/data-dev.js";
import { runWorkflowPipeline } from "./engines/pipeline.js";
import { createSampleFilesForTool } from "./engines/samples.js";
import {
  bulkRenameAndZipFiles,
  compareTwoPdfsVisual,
  convertSubtitlesSrtVtt,
  extractBrandColorPalette,
  generateIcsCalendarEvent,
  generateSocialOgCard,
  generateVcardContactAndQr,
  parseBankStatementToCsv,
  redactFlattenPdfVisual,
  redactPiiText,
  removeBackgroundChroma,
  trimAudioSilenceAndSpeed,
} from "./engines/global-pro.js";
import {
  analyzeWordByteTokens,
  diffTwoTexts,
  formatJsonYamlJwt,
  generateSecretsAndKeys,
} from "./engines/dev-text-pro.js?v=20261225v3";

const state = {
  locale: document.documentElement.dataset.vfLocale || "en",
  activeSlug: document.documentElement.dataset.vfTool || "",
  subPath: document.documentElement.dataset.vfSubpath || "",
  baseRoot: document.documentElement.dataset.vfRoot || "/files",
  categoryFilter: "all",
  searchQuery: "",
  queuedFiles: [],
  controlValues: {},
  exifReport: null,
  results: [],
  busy: false,
  errorMsg: "",
  uploadedBytesObserved: 0,
};

function initTheme() {
  const saved = localStorage.getItem("ddukkit-theme") || localStorage.getItem("vf_theme") || localStorage.getItem("theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const mode = saved || (prefersDark ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", mode);
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", cur);
  localStorage.setItem("vf_theme", cur);
  localStorage.setItem("ddukkit-theme", cur);
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function localeHref(targetLocale, toolSlug = "") {
  const loc = LOCALES[targetLocale] || LOCALES.en;
  const base = `${state.baseRoot}${loc.prefix}`;
  if (toolSlug) return `${base}/${toolSlug}/`;
  if (state.subPath) return `${base}/${state.subPath.replace(/^\/+|\/+$/g, "")}/`;
  return `${base}/`;
}

function initControlDefaults(tool) {
  const vals = {};
  if (tool && Array.isArray(tool.controls)) {
    for (const c of tool.controls) {
      vals[c.key] = c.default;
    }
  }
  state.controlValues = vals;
}

/** Dispatches the selected tool engine locally in browser memory */
async function executeToolEngine(tool, files, opts) {
  switch (tool.engine) {
    case "pipeline":
      return runWorkflowPipeline(files, opts);
    case "merge-pdf":
      return mergePdfFiles(files);
    case "compress-pdf":
      return compressPdfToTarget(files[0], opts);
    case "split-pdf":
      return splitPdfFile(files[0], opts);
    case "pdf-to-jpg":
      return pdfToImages(files[0], opts);
    case "images-to-pdf":
      return imagesToPdf(files, opts);
    case "sign-watermark-pdf":
      return signWatermarkPdf(files[0], opts);
    case "redact-sanitize-pdf":
      return redactSanitizePdf(files[0], opts);
    case "rotate-reorder-pdf":
      return rotateReorderPdf(files[0], opts);
    case "invoice-pdf":
      return generateInvoicePdf(opts);
    case "remove-exif": {
      const out = [];
      for (const f of files) {
        const lossless = await stripJpegSegmentsLossless(f);
        if (lossless) {
          out.push({
            blob: lossless,
            name: f.name.replace(/\.([^.]+)$/, "-clean.$1"),
            originalSize: f.size,
            note: "100% EXIF/GPS/XMP APP segments stripped losslessly",
          });
        } else {
          const re = await transformImage(f, { format: /\.png$/i.test(f.name) ? "png" : "webp", quality: 0.94 });
          out.push({ ...re, note: "Pixel buffer re-encoded with zero metadata chunks" });
        }
      }
      return out;
    }
    case "image-convert": {
      const out = [];
      for (const f of files) {
        const r = await transformImage(f, {
          ...opts,
          scaleMultiplier: Number(opts.scaleMultiplier) || 1,
          maxWidth: Number(opts.maxWidth) || 0,
          quality: Number(opts.quality) || 0.88,
        });
        out.push({ ...r, note: `${r.width}×${r.height}px` });
      }
      return out;
    }
    case "image-target-kb": {
      const out = [];
      for (const f of files) {
        out.push(await compressImageToTargetKB(f, Number(opts.targetKB) || 100, opts.format || "jpg"));
      }
      return out;
    }
    case "video-to-gif":
      return videoToAnimatedGif(files[0], opts);
    case "audio-trim":
      return processAudioFile(files[0], opts);
    case "video-frames":
      return extractVideoFrames(files[0], opts);
    case "zip-tool":
      return processZipArchive(files, opts);
    case "data-convert":
      return convertStructuredData(files[0], opts);
    case "csv-fix":
      return fixGarbledCsv(files[0], opts);
    case "qr-generator":
      return generateQrCodeFiles(opts);
    case "checksum":
      return computeFileChecksums(files[0], opts);
    case "base64":
      return processBase64File(files[0], opts);
    case "markdown-export":
      return convertMarkdownDocument(files[0], opts);
    case "pii-redactor":
      return redactPiiText(files, opts);
    case "pdf-compare":
      return compareTwoPdfsVisual(files, opts);
    case "pdf-redact-visual":
      return redactFlattenPdfVisual(files[0], opts);
    case "bank-ofx":
      return parseBankStatementToCsv(files[0], opts);
    case "bg-remover":
      return removeBackgroundChroma(files, opts);
    case "color-palette":
      return extractBrandColorPalette(files[0]);
    case "subtitle-sync":
      return convertSubtitlesSrtVtt(files[0], opts);
    case "audio-silence":
      return trimAudioSilenceAndSpeed(files[0], opts);
    case "ics-calendar":
      return generateIcsCalendarEvent(opts);
    case "vcard-qr":
      return generateVcardContactAndQr(opts);
    case "social-og-card":
      return generateSocialOgCard(opts);
    case "bulk-rename":
      return bulkRenameAndZipFiles(files, opts);
    case "json-jwt-formatter":
      return formatJsonYamlJwt(opts);
    case "text-code-diff":
      return diffTwoTexts(opts);
    case "word-byte-token":
      return analyzeWordByteTokens(opts);
    case "secret-key-gen":
      return generateSecretsAndKeys(opts);
    default:
      throw new Error(`Unknown engine: ${tool.engine}`);
  }
}

async function handleFilesSelected(fileList) {
  const incoming = Array.from(fileList || []);
  if (incoming.length === 0) return;

  const pro = getProStatus();
  const maxBatch = pro.active ? MONETIZE_CONFIG.proBatchLimit : MONETIZE_CONFIG.freeBatchLimit;
  if (incoming.length > maxBatch) {
    state.errorMsg = `Free mode processes up to ${maxBatch} files per batch. Unlock VaultFile Pro for 500-file bulk pipelines!`;
    openProModal();
    state.queuedFiles = incoming.slice(0, maxBatch);
  } else {
    state.errorMsg = "";
    state.queuedFiles = incoming;
  }

  state.results = [];
  state.exifReport = null;

  const tool = TOOLS.find((t) => t.slug === state.activeSlug);
  if (tool && (tool.slug === "remove-exif-metadata" || tool.slug === "workflow-pipeline") && state.queuedFiles[0]) {
    try {
      state.exifReport = await inspectImageExif(state.queuedFiles[0]);
    } catch {
      state.exifReport = null;
    }
  }
  renderDynamicMount();
  // Auto-execute immediately for frictionless 1-step UX!
  await runCurrentConversion();
}

async function runCurrentConversion() {
  const tool = TOOLS.find((t) => t.slug === state.activeSlug);
  if (!tool) return;
  if (!tool.noFileNeeded && state.queuedFiles.length === 0) return;

  state.busy = true;
  state.errorMsg = "";
  renderDynamicMount();

  const t0 = performance.now();
  try {
    const out = await executeToolEngine(tool, state.queuedFiles, state.controlValues);
    const elapsedMs = Math.max(1, Math.round(performance.now() - t0));
    state.results = out.map((item) => ({
      ...item,
      url: URL.createObjectURL(item.blob),
      elapsedMs,
    }));
    trackEvent("file_processed", {
      tool_slug: tool.slug,
      category: tool.category,
      count: state.queuedFiles.length || 1,
      elapsed_ms: elapsedMs,
    });
  } catch (err) {
    state.errorMsg = err?.message || String(err);
  } finally {
    state.busy = false;
    renderDynamicMount();
  }
}

async function downloadAllAsZip() {
  if (!window.fflate || state.results.length === 0) return;
  const map = {};
  for (const r of state.results) {
    if (/\.zip$/i.test(r.name) && state.results.length === 1) {
      triggerBlobDownload(r.url, r.name);
      return;
    }
    map[r.name] = new Uint8Array(await r.blob.arrayBuffer());
  }
  const zipped = window.fflate.zipSync(map, { level: 6 });
  const url = URL.createObjectURL(new Blob([zipped], { type: "application/zip" }));
  triggerBlobDownload(url, `vaultfile-${state.activeSlug || "batch"}-${state.results.length}.zip`);
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}

function triggerBlobDownload(url, filename) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

async function chainResultToPipeline(resultIdx = 0) {
  const item = state.results[resultIdx];
  if (!item) return;
  const file = new File([item.blob], item.name, { type: item.blob.type || "application/octet-stream" });
  state.activeSlug = "workflow-pipeline";
  const pipeTool = TOOLS.find((t) => t.slug === "workflow-pipeline");
  initControlDefaults(pipeTool);
  state.queuedFiles = [file];
  state.results = [];
  window.history.pushState({}, "", localeHref(state.locale, "workflow-pipeline"));
  renderFullPageClientSwitch();
}

/** Renders interactive controls + dropzone + EXIF scanner + results inside `#vf-interactive-mount` */
function renderDynamicMount() {
  const mount = document.getElementById("vf-interactive-mount");
  if (!mount) return;
  const loc = LOCALES[state.locale] || LOCALES.en;
  const isKo = state.locale === "ko";
  const tool = TOOLS.find((t) => t.slug === state.activeSlug);
  if (!tool) return;

  const controlsHtml =
    tool.controls && tool.controls.length > 0
      ? `<div class="vf-controls-panel">
          ${tool.controls
            .map((c) => {
              const label = isKo ? c.labelKo : c.labelEn;
              const val = state.controlValues[c.key] ?? c.default;
              if (c.type === "select") {
                return `<div class="vf-field">
                  <label for="ctrl-${c.key}">${esc(label)}</label>
                  <select id="ctrl-${c.key}" data-ctrl="${c.key}">
                    ${c.options
                      .map(([ov, ol]) => `<option value="${esc(ov)}" ${String(val) === String(ov) ? "selected" : ""}>${esc(ol)}</option>`)
                      .join("")}
                  </select>
                </div>`;
              }
              if (c.type === "checkbox") {
                return `<div class="vf-field">
                  <label class="vf-check-row">
                    <input type="checkbox" data-ctrl="${c.key}" ${val ? "checked" : ""} />
                    <span>${esc(label)}</span>
                  </label>
                </div>`;
              }
              if (c.type === "textarea") {
                return `<div class="vf-field is-wide">
                  <label for="ctrl-${c.key}">${esc(label)}</label>
                  <textarea id="ctrl-${c.key}" data-ctrl="${c.key}">${esc(val)}</textarea>
                </div>`;
              }
              return `<div class="vf-field">
                <label for="ctrl-${c.key}">${esc(label)}</label>
                <input id="ctrl-${c.key}" type="${c.type || "text"}" data-ctrl="${c.key}" value="${esc(val)}"
                  ${c.min !== undefined ? `min="${c.min}"` : ""} ${c.max !== undefined ? `max="${c.max}"` : ""} ${c.step !== undefined ? `step="${c.step}"` : ""}/>
              </div>`;
            })
            .join("")}
        </div>`
      : "";

  const dropzoneHtml = tool.noFileNeeded
    ? `<div style="display:flex;justify-content:flex-end;margin-top:6px;">
         <button type="button" class="vf-primary-btn" id="vf-run-now-btn" ${state.busy ? "disabled" : ""}>
           ${state.busy ? "Processing locally…" : esc(loc.generateNow)}
         </button>
       </div>`
    : `<div class="vf-dropzone" id="vf-dropzone" tabindex="0" role="button" aria-label="${esc(loc.dropTitle)}">
         <div class="vf-drop-shield">🛡️ ${esc(loc.zeroUploadLive)}</div>
         <h2>${esc(loc.dropTitle)}</h2>
         <p>${esc(loc.dropSub)}</p>
         <button type="button" class="vf-primary-btn" id="vf-browse-btn">${esc(loc.chooseFiles)}</button>
         <input type="file" id="vf-file-input" hidden ${tool.accept ? `accept="${esc(tool.accept)}"` : ""} ${tool.multiple ? "multiple" : ""} />
       </div>`;

  const exifHtml =
    state.exifReport && state.exifReport.isJpeg
      ? `<div class="vf-exif-alert">
           <strong>${
             state.exifReport.hasExif
               ? `⚠️ Privacy Scan: Found ${Math.max(1, state.exifReport.tags.length)} embedded metadata / EXIF block(s) in input photo`
               : `✅ Privacy Scan: Input JPEG already has 0 EXIF metadata segments`
           }</strong>
           ${
             state.exifReport.tags.length > 0
               ? `<div class="vf-exif-tags">${state.exifReport.tags
                   .map((t) => `<span class="vf-exif-tag">${esc(t.key)}: ${esc(t.value)}</span>`)
                   .join("")}</div>`
               : ""
           }
         </div>`
      : "";

  const queueHtml =
    !tool.noFileNeeded && state.queuedFiles.length > 0
      ? `<div class="vf-queue">
           <div class="vf-queue-list">
             ${state.queuedFiles
               .map((f) => `<span class="vf-file-chip">📄 ${esc(f.name)} <small>${formatBytes(f.size)}</small></span>`)
               .join("")}
           </div>
           <button type="button" class="vf-primary-btn" id="vf-rerun-btn" ${state.busy ? "disabled" : ""}>
             ${state.busy ? "Running in Browser RAM…" : esc(loc.runAction)}
           </button>
         </div>`
      : "";

  const errHtml = state.errorMsg
    ? `<div class="vf-exif-alert" style="border-color:#dc2626;color:#dc2626;margin-top:14px;"><strong>⚠️ ${esc(state.errorMsg)}</strong></div>`
    : "";

  const partner = MONETIZE_CONFIG.partners[tool.affiliateVertical || "pdf"] || MONETIZE_CONFIG.partners.pdf;
  const showPartner = !isTossEnvironment() && !getProStatus().active;
  const nextStepTools = TOOLS.filter((t) => t.slug !== tool.slug && t.category === tool.category).slice(0, 3);
  const partnerIsExternal = /^https?:\/\//.test(partner.href);

  const resultsHtml =
    state.results.length > 0
      ? `<div class="vf-results">
           <div class="vf-results-head">
             <h3>✅ Completed Locally in ${state.results[0].elapsedMs} ms · 0 Bytes Uploaded</h3>
             ${
               state.results.length > 1
                 ? `<button type="button" class="vf-dl-btn" id="vf-dl-all-btn">📦 ${esc(loc.downloadAllZip)}</button>`
                 : ""
             }
           </div>
           ${state.results
             .map((r, i) => {
               const savedPct =
                 r.originalSize && r.blob.size < r.originalSize
                   ? Math.round((1 - r.blob.size / r.originalSize) * 100)
                   : 0;
               return `<div class="vf-result-row">
                 <div class="vf-result-meta">
                   <strong>${esc(r.name)} ${savedPct > 0 ? `<span class="vf-savings-pill">-${savedPct}% saved</span>` : ""}</strong>
                   <span>${r.originalSize ? `${formatBytes(r.originalSize)} → ` : ""}<b>${formatBytes(r.blob.size)}</b>${r.note ? ` · ${esc(r.note)}` : ""}</span>
                 </div>
                 <div class="vf-result-actions">
                   ${
                     /^image\//.test(r.blob.type) && tool.slug !== "workflow-pipeline"
                       ? `<button type="button" class="vf-secondary-btn" data-chain-idx="${i}">${esc(loc.chainNextBtn)}</button>`
                       : ""
                   }
                   <a class="vf-dl-btn" href="${r.url}" download="${esc(r.name)}">⬇️ ${esc(loc.downloadBtn)}</a>
                 </div>
               </div>
               ${r.previewText ? `<pre class="vf-code-preview">${esc(r.previewText)}</pre>` : ""}`;
             })
             .join("")}

           <div class="vf-growth-strip">
             <div class="vf-growth-row">
               <div class="vf-next-pills">
                 <span style="font-size:11.5px;font-weight:800;color:var(--vf-ink-faint);">${isKo ? "다음 추천 작업:" : "Next step:"}</span>
                 ${nextStepTools
                   .map(
                     (nt) =>
                       `<a class="vf-next-pill" href="${localeHref(state.locale, nt.slug)}">${nt.icon} ${esc(isKo ? nt.nameKo : nt.nameEn)}</a>`
                   )
                   .join("")}
               </div>
               <div style="display:flex;gap:6px;flex-wrap:wrap;">
                 <button type="button" class="vf-share-btn" id="vf-copy-share-btn">🔗 ${isKo ? "공유 링크 복사" : "Share Tool"}</button>
                 <button type="button" class="vf-share-btn" id="vf-copy-badge-btn">🏷️ ${isKo ? "보안 배지(MD)" : "Zero-Upload Badge"}</button>
               </div>
             </div>
             <div id="vf-share-feedback" style="font-size:11.5px;color:var(--vf-emerald);display:none;"></div>
           </div>

           ${
             showPartner
               ? `<div class="vf-partner-card">
                    <div>
                      <span class="vf-partner-tag">✦ ${esc(partner.tag)}</span>
                      <h4>${esc(isKo ? partner.titleKo : partner.titleEn)}</h4>
                      <p>${esc(isKo ? partner.descKo : partner.descEn)}</p>
                    </div>
                    <a class="vf-partner-cta" href="${esc(partner.href)}" ${partnerIsExternal ? 'target="_blank" rel="noopener"' : ""} data-partner-cta="${esc(tool.affiliateVertical || "pdf")}">
                      ${esc(isKo ? partner.ctaKo : partner.ctaEn)}
                    </a>
                  </div>`
               : ""
           }
         </div>`
      : "";

  mount.innerHTML = `${controlsHtml}${dropzoneHtml}${exifHtml}${queueHtml}${errHtml}${resultsHtml}`;

  // Bind control inputs
  mount.querySelectorAll("[data-ctrl]").forEach((el) => {
    el.addEventListener("change", () => {
      const k = el.getAttribute("data-ctrl");
      state.controlValues[k] = el.type === "checkbox" ? el.checked : el.value;
      if (state.queuedFiles.length > 0 || tool.noFileNeeded) {
        runCurrentConversion();
      }
    });
  });

  const fileInput = document.getElementById("vf-file-input");
  const dropzone = document.getElementById("vf-dropzone");
  const browseBtn = document.getElementById("vf-browse-btn");

  if (browseBtn && fileInput) {
    browseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      fileInput.click();
    });
  }
  if (dropzone && fileInput) {
    dropzone.addEventListener("click", () => fileInput.click());
    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("is-dragover");
    });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("is-dragover"));
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("is-dragover");
      if (e.dataTransfer?.files?.length) handleFilesSelected(e.dataTransfer.files);
    });
    fileInput.addEventListener("change", () => {
      if (fileInput.files?.length) handleFilesSelected(fileInput.files);
    });
  }

  document.getElementById("vf-run-now-btn")?.addEventListener("click", () => runCurrentConversion());
  document.getElementById("vf-rerun-btn")?.addEventListener("click", () => runCurrentConversion());
  document.getElementById("vf-dl-all-btn")?.addEventListener("click", () => downloadAllAsZip());

  mount.querySelectorAll("[data-chain-idx]").forEach((btn) => {
    btn.addEventListener("click", () => chainResultToPipeline(Number(btn.getAttribute("data-chain-idx"))));
  });

  mount.querySelectorAll("[data-partner-cta]").forEach((link) => {
    link.addEventListener("click", (e) => {
      const vert = link.getAttribute("data-partner-cta");
      trackEvent("partner_click", { vertical: vert, tool_slug: tool.slug });
      if (link.getAttribute("href") === "#pro-upgrade") {
        e.preventDefault();
        openProModal();
      }
    });
  });

  const shareFb = document.getElementById("vf-share-feedback");
  const showShareMsg = (msg) => {
    if (!shareFb) return;
    shareFb.textContent = msg;
    shareFb.style.display = "block";
    setTimeout(() => {
      shareFb.style.display = "none";
    }, 3000);
  };
  document.getElementById("vf-copy-share-btn")?.addEventListener("click", async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}`;
    const txt = isKo
      ? `🔒 서버 전송 0바이트 무료 파일도구 VaultFile (${tool.nameKo}): ${shareUrl}`
      : `🔒 Processed locally with 0 bytes uploaded via VaultFile (${tool.nameEn}): ${shareUrl}`;
    try {
      await navigator.clipboard.writeText(txt);
      trackEvent("viral_share_copy", { tool_slug: tool.slug, type: "link" });
      showShareMsg(isKo ? "✅ 공유 문구와 링크가 복사되었습니다!" : "✅ Share text & URL copied to clipboard!");
    } catch {
      showShareMsg(shareUrl);
    }
  });
  document.getElementById("vf-copy-badge-btn")?.addEventListener("click", async () => {
    const md = `[![Zero-Upload VaultFile 52 Tools](https://img.shields.io/badge/Zero--Upload-VaultFile_52_Tools-10b981)](https://ddukkit.com/files/)`;
    try {
      await navigator.clipboard.writeText(md);
      trackEvent("viral_share_copy", { tool_slug: tool.slug, type: "md_badge" });
      showShareMsg(isKo ? "✅ GitHub·블로그용 마크다운 배지가 복사되었습니다!" : "✅ Markdown backlink badge copied for GitHub / Notion / Blogs!");
    } catch {
      showShareMsg(md);
    }
  });
}

/** Client-side search & category filter on the Catalog Home page */
function bindCatalogFiltering() {
  const searchEl = document.getElementById("vf-catalog-search");
  const chips = document.querySelectorAll("[data-cat-filter]");
  const cards = document.querySelectorAll("[data-tool-card]");
  const sections = document.querySelectorAll("[data-cat-section]");
  if (!searchEl && chips.length === 0) return;

  const applyFilter = () => {
    const q = state.searchQuery.trim().toLowerCase();
    cards.forEach((card) => {
      const cat = card.getAttribute("data-cat") || "";
      const hay = (card.getAttribute("data-search") || "").toLowerCase();
      const catOk = state.categoryFilter === "all" || state.categoryFilter === cat;
      const qOk = !q || hay.includes(q);
      card.style.display = catOk && qOk ? "" : "none";
    });
    sections.forEach((sec) => {
      const visible = sec.querySelectorAll('[data-tool-card]:not([style*="display: none"])').length;
      sec.style.display = visible > 0 ? "" : "none";
    });
  };

  searchEl?.addEventListener("input", () => {
    state.searchQuery = searchEl.value;
    applyFilter();
  });

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      state.categoryFilter = chip.getAttribute("data-cat-filter") || "all";
      chips.forEach((c) => c.classList.toggle("is-on", c === chip));
      applyFilter();
    });
  });

  // Cmd+K / Ctrl+K shortcut focuses tool search
  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      if (searchEl) {
        e.preventDefault();
        searchEl.focus();
      }
    }
  });
}

/** Used when chaining an output image straight into Workflow Pipeline without page reload */
function renderFullPageClientSwitch() {
  const tool = TOOLS.find((t) => t.slug === state.activeSlug);
  if (!tool) return;
  const seo = buildToolSeoContent(tool, state.locale);
  const titleH1 = document.querySelector(".vf-tool-head h1");
  const descP = document.querySelector(".vf-tool-head p");
  const iconBox = document.querySelector(".vf-tool-big-icon");
  if (titleH1) titleH1.textContent = seo.name;
  if (descP) descP.textContent = seo.desc;
  if (iconBox) iconBox.textContent = tool.icon;
  renderDynamicMount();
  runCurrentConversion();
}

const PRO_MODAL_COPY = {
  en: {
    h2: "Unlock 500-File Bulk Pipelines & Ad-Free Studio",
    sub: "All 52 zero-upload tools stay free forever (up to 25 files/batch). Buy once on Gumroad ($29 Lifetime) for 500-file bulk automation and an ad-free studio.",
    monthlyBtn: "Team / Monthly Inquiry",
    lifetimeBtn: "Buy Lifetime Pass ($29) ↗",
    keyLabel: "Activate Gumroad License Key (1 Seat per Purchase)",
    keyHelp: "Paste the UUID License key from your Gumroad receipt email to unlock Pro immediately.",
    verifying: "Verifying with Gumroad…",
    activate: "Verify & Activate",
    reset: "Reset",
    studioHeading: "⚡ Ready-to-Buy SummonPet × DDUkkit Studio Apps (Live Now)",
  },
  ko: {
    h2: "500개 대량 자동화 & 무광고 프로 워크벤치",
    sub: "기본 52종 무업로드 로컬 도구는 가입 없이 평생 무료(배치 25개)입니다. Gumroad 1회 결제($29 평생 패스)로 500개 일괄 파이프라인과 무광고 모드를 잠금 해제하세요.",
    monthlyBtn: "팀·월간 도입 문의",
    lifetimeBtn: "Gumroad 평생 패스 구매 ($29) ↗",
    keyLabel: "Gumroad 라이선스 키 인증 (1건당 1좌석)",
    keyHelp: "Gumroad 결제 완료 메일에 발급된 License key(UUID)를 입력하면 즉시 Pro가 활성화됩니다.",
    verifying: "Gumroad 라이선스 검증 중…",
    activate: "키 인증하기",
    reset: "해제",
    studioHeading: "⚡ 지금 바로 구매·다운로드 가능한 뚝딱 스튜디오 유료 앱",
  },
  ja: {
    h2: "500件一括処理＆広告なしプロ版ワークベンチ",
    sub: "全52種のローカルツールは登録不要で永久無料（1回25件まで）。Gumroad買い切り($29)で500件一括処理と広告非表示を解除できます。",
    monthlyBtn: "チーム・月額のお問い合わせ",
    lifetimeBtn: "Gumroadで買い切り購入 ($29) ↗",
    keyLabel: "Gumroadライセンスキー認証（1購入1シート）",
    keyHelp: "Gumroad購入メール記載のLicense key（UUID）を入力して即座に有効化してください。",
    verifying: "Gumroadで認証確認中…",
    activate: "認証",
    reset: "解除",
    studioHeading: "⚡ 今すぐ購入できる DDUkkit スタジオ製品",
  },
  "zh-tw": {
    h2: "解鎖 500 檔批次流程與無廣告專業版",
    sub: "全部 52 款免上傳本機工具永久免費（單次 25 檔）。透過 Gumroad 一次買斷 ($29) 即可解鎖 500 檔批次自動化與純淨無廣告介面。",
    monthlyBtn: "團隊／月付方案洽詢",
    lifetimeBtn: "前往 Gumroad 購買終身版 ($29) ↗",
    keyLabel: "輸入 Gumroad 授權金鑰（每組 1 席位）",
    keyHelp: "請貼上 Gumroad 購買收據中的 License key（UUID）立即驗證啟用。",
    verifying: "正在透過 Gumroad 驗證…",
    activate: "驗證啟用",
    reset: "重設",
    studioHeading: "⚡ 立即購買 DDUkkit 工作室正式上架產品",
  },
  de: {
    h2: "500-Dateien-Stapelverarbeitung & Werbefreies Studio",
    sub: "Alle 52 lokalen DSGVO-Tools bleiben dauerhaft kostenlos (bis 25 Dateien/Stapel). Einmalig über Gumroad ($29) für 500 Dateien & werbefreies Arbeiten.",
    monthlyBtn: "Team / Monats-Anfrage",
    lifetimeBtn: "Lifetime-Pass kaufen ($29) ↗",
    keyLabel: "Gumroad-Lizenzschlüssel aktivieren (1 Platz)",
    keyHelp: "Geben Sie den UUID-Lizenzschlüssel aus Ihrer Gumroad-Bestätigung ein.",
    verifying: "Prüfung über Gumroad…",
    activate: "Aktivieren",
    reset: "Zurücksetzen",
    studioHeading: "⚡ Sofort verfügbare DDUkkit Studio Pro-Apps",
  },
  fr: {
    h2: "Débloquez 500 fichiers par lot et le mode sans publicité",
    sub: "Les 52 outils locaux RGPD restent gratuits à vie (25 fichiers/lot). Passez au pass à vie sur Gumroad ($29) pour 500 fichiers/lot et zéro pub.",
    monthlyBtn: "Demande Équipe / Mensuel",
    lifetimeBtn: "Acheter Pass à vie ($29) ↗",
    keyLabel: "Activer votre clé de licence Gumroad (1 poste)",
    keyHelp: "Collez la clé UUID reçue dans votre reçu Gumroad pour activer Pro.",
    verifying: "Vérification Gumroad…",
    activate: "Activer",
    reset: "Réinitialiser",
    studioHeading: "⚡ Applications payantes DDUkkit Studio déjà en ligne",
  },
  it: {
    h2: "Sblocca 500 file in blocco e modalità senza pubblicità",
    sub: "Tutti i 52 strumenti locali restano gratuiti per sempre (25 file/lotto). Passa a Pro su Gumroad ($29 una tantum) per lotti da 500 file senza pubblicità.",
    monthlyBtn: "Richiesta Team / Mensile",
    lifetimeBtn: "Acquista Pass a Vita ($29) ↗",
    keyLabel: "Attiva chiave di licenza Gumroad (1 postazione)",
    keyHelp: "Incolla la chiave UUID ricevuta nella ricevuta Gumroad.",
    verifying: "Verifica con Gumroad…",
    activate: "Attiva",
    reset: "Reimposta",
    studioHeading: "⚡ App ufficiali DDUkkit Studio disponibili subito",
  },
  pl: {
    h2: "Odblokuj partie 500 plików i tryb bez reklam",
    sub: "Wszystkie 52 lokalne narzędzia RODO są darmowe na zawsze (do 25 plików). Wykup raz na Gumroad ($29) i przetwarzaj 500 plików bez reklam.",
    monthlyBtn: "Zapytanie Zespołowe",
    lifetimeBtn: "Kup Licencję Dożywotnią ($29) ↗",
    keyLabel: "Aktywuj klucz licencyjny Gumroad (1 stanowisko)",
    keyHelp: "Wklej klucz UUID z potwierdzenia zakupu Gumroad.",
    verifying: "Weryfikacja w Gumroad…",
    activate: "Aktywuj",
    reset: "Resetuj",
    studioHeading: "⚡ Oficjalne płatne aplikacje DDUkkit Studio",
  },
  es: {
    h2: "Desbloquea lotes de 500 archivos y estudio sin anuncios",
    sub: "Las 52 herramientas locales son gratis para siempre (hasta 25 archivos). Compra una vez en Gumroad ($29) para 500 archivos por lote sin anuncios.",
    monthlyBtn: "Consulta Equipo / Mensual",
    lifetimeBtn: "Comprar Pase Vitalicio ($29) ↗",
    keyLabel: "Activar clave de licencia Gumroad (1 puesto)",
    keyHelp: "Pega la clave UUID de tu recibo de compra de Gumroad.",
    verifying: "Verificando con Gumroad…",
    activate: "Activar",
    reset: "Restablecer",
    studioHeading: "⚡ Apps oficiales de DDUkkit Studio disponibles hoy",
  },
  pt: {
    h2: "Desbloqueie lotes de 500 arquivos e modo sem anúncios",
    sub: "Todas as 52 ferramentas locais são grátis para sempre (até 25 arquivos). Pague uma vez no Gumroad ($29) para 500 arquivos por lote sem anúncios.",
    monthlyBtn: "Consulta Equipe / Mensal",
    lifetimeBtn: "Comprar Passe Vitalício ($29) ↗",
    keyLabel: "Ativar chave de licença Gumroad (1 assento)",
    keyHelp: "Cole a chave UUID do seu recibo Gumroad para ativar.",
    verifying: "Verificando no Gumroad…",
    activate: "Ativar",
    reset: "Redefinir",
    studioHeading: "⚡ Apps oficiais do DDUkkit Studio disponíveis agora",
  },
};

/** VaultFile Pro Pass Modal (Revenue Engine #2 — 10-Locale + Gumroad/Stripe + Live Studio Products) */
function openProModal() {
  trackEvent("pro_modal_open", { active_tool: state.activeSlug || "home", locale: state.locale });
  const existing = document.getElementById("vf-pro-modal");
  if (existing) existing.remove();

  const pro = getProStatus();
  const isKo = state.locale === "ko";
  const copy = PRO_MODAL_COPY[state.locale] || PRO_MODAL_COPY.en;
  const { monthlyUsd, lifetimeUsd, checkoutUrlMonthly, checkoutUrlLifetime } = MONETIZE_CONFIG.pricing;
  const studioApps = MONETIZE_CONFIG.studioProducts || [];

  const modal = document.createElement("div");
  modal.id = "vf-pro-modal";
  modal.className = "vf-modal-backdrop";
  modal.innerHTML = `
    <div class="vf-modal" role="dialog" aria-modal="true" aria-labelledby="vf-pro-title">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="vf-card-badge">⚡ VAULTFILE PRO WORKBENCH · ${TOOLS.length} TOOLS</span>
        <button type="button" class="vf-icon-btn" id="vf-close-pro" aria-label="Close">✕</button>
      </div>
      <h2 id="vf-pro-title" style="margin-top:10px;">${esc(copy.h2)}</h2>
      <p style="margin:0;font-size:13.5px;color:var(--vf-ink-soft);">${esc(copy.sub)}</p>

      <div class="vf-pricing-cards">
        <div class="vf-tier-box">
          <div style="font-size:12px;font-weight:800;color:var(--vf-ink-faint);">MONTHLY PRO</div>
          <div class="vf-price-big">$${monthlyUsd}<span style="font-size:13px;font-weight:600;">/mo</span></div>
          <div style="font-size:12px;color:var(--vf-ink-soft);margin-bottom:12px;">500 files/batch · Ad-free · Priority formats</div>
          <button type="button" class="vf-secondary-btn" style="width:100%;" data-checkout="monthly">
            ${esc(copy.monthlyBtn)}
          </button>
        </div>
        <div class="vf-tier-box is-featured">
          <div style="font-size:12px;font-weight:800;color:var(--vf-indigo);">LIFETIME PASS · GUMROAD LIVE</div>
          <div class="vf-price-big">$${lifetimeUsd}<span style="font-size:13px;font-weight:600;"> once</span></div>
          <div style="font-size:12px;color:var(--vf-ink-soft);margin-bottom:12px;">Pay once, own forever · Instant Gumroad License Key (1 seat)</div>
          ${
            checkoutUrlLifetime
              ? `<a class="vf-primary-btn" style="width:100%;padding:9px 12px;display:inline-flex;justify-content:center;text-align:center;" href="${esc(checkoutUrlLifetime)}" target="_blank" rel="noopener noreferrer" data-checkout="lifetime">${esc(copy.lifetimeBtn)}</a>`
              : `<button type="button" class="vf-primary-btn" style="width:100%;padding:9px 12px;" data-checkout="lifetime">${esc(copy.lifetimeBtn)}</button>`
          }
        </div>
      </div>

      <div style="padding-top:12px;border-top:1px solid var(--vf-border);">
        <label for="vf-license-input" style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">
          ${pro.active ? `✅ Active License: ${esc(pro.key)}` : esc(copy.keyLabel)}
        </label>
        ${!pro.active ? `<p style="margin:0 0 8px;font-size:11.5px;color:var(--vf-ink-faint);">${esc(copy.keyHelp)}</p>` : ""}
        <div style="display:flex;gap:8px;">
          <input type="text" id="vf-license-input" placeholder="XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX" autocomplete="off" spellcheck="false"
            style="flex:1;padding:9px 11px;border-radius:9px;border:1px solid var(--vf-border-strong);background:var(--vf-bg);color:var(--vf-ink);font-family:var(--vf-mono);font-size:12.5px;" />
          <button type="button" class="vf-dl-btn" id="vf-activate-key-btn">${esc(copy.activate)}</button>
          ${pro.active ? `<button type="button" class="vf-secondary-btn" id="vf-deactivate-key-btn">${esc(copy.reset)}</button>` : ""}
        </div>
        <div id="vf-key-feedback" style="font-size:12px;margin-top:6px;color:var(--vf-ink-faint);"></div>
      </div>

      ${
        !isTossEnvironment() && studioApps.length
          ? `<div class="vf-studio-bundle">
               <div style="font-size:11.5px;font-weight:800;color:var(--vf-ink-faint);">${esc(copy.studioHeading)}</div>
               <div class="vf-studio-grid">
                 ${studioApps
                   .map(
                     (sp) => `<a class="vf-studio-mini" href="${esc(sp.href)}" target="_blank" rel="noopener">
                       <div style="font-size:10px;font-weight:800;color:var(--vf-emerald);">${esc(sp.badge)}</div>
                       <div style="font-weight:800;margin-top:2px;">${esc(isKo ? sp.nameKo : sp.nameEn)}</div>
                       <div style="color:var(--vf-ink-faint);font-size:11px;margin-top:2px;">${esc(sp.price)} ↗</div>
                     </a>`
                   )
                   .join("")}
               </div>
             </div>`
          : ""
      }
    </div>
  `;
  document.body.appendChild(modal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.remove();
  });
  document.getElementById("vf-close-pro")?.addEventListener("click", () => modal.remove());

  modal.querySelectorAll("[data-checkout]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const plan = btn.getAttribute("data-checkout");
      trackEvent("checkout_click", { plan });
      if (btn.tagName === "A") return;
      const url = plan === "lifetime" ? checkoutUrlLifetime : checkoutUrlMonthly;
      if (url) {
        window.open(url, "_blank", "noopener");
      } else {
        const subj = encodeURIComponent(`VaultFile Pro (${plan.toUpperCase()}) Team / Monthly Inquiry`);
        const body = encodeURIComponent(
          `Hi DDUkkit Team,\n\nI'd like to inquire about VaultFile Pro (${plan}) seats.\n`
        );
        window.location.href = `mailto:${MONETIZE_CONFIG.contactEmail}?subject=${subj}&body=${body}`;
      }
    });
  });

  document.getElementById("vf-deactivate-key-btn")?.addEventListener("click", () => {
    deactivateProLicense();
    const btn = document.getElementById("vf-open-pro");
    if (btn) {
      btn.textContent = `⚡ ${LOCALES[state.locale]?.proBadge || "PRO PASS"}`;
      btn.classList.remove("is-active");
    }
    modal.remove();
  });

  const activateBtn = document.getElementById("vf-activate-key-btn");
  activateBtn?.addEventListener("click", async () => {
    const val = document.getElementById("vf-license-input")?.value || "";
    const fb = document.getElementById("vf-key-feedback");
    if (!val.trim()) {
      if (fb) {
        fb.style.color = "#dc2626";
        fb.textContent = `❌ ${copy.keyHelp}`;
      }
      return;
    }
    activateBtn.disabled = true;
    if (fb) {
      fb.style.color = "var(--vf-indigo)";
      fb.textContent = `⏳ ${copy.verifying}`;
    }
    const res = await verifyAndActivateGumroadLicense(val);
    activateBtn.disabled = false;
    if (res.ok) {
      if (fb) {
        fb.style.color = "#059669";
        fb.textContent = "✅ VaultFile Pro Activated via Gumroad! 500-file bulk limit & Ad-Free mode unlocked.";
      }
      updateProButtonBadge();
      setTimeout(() => modal.remove(), 1200);
    } else if (fb) {
      fb.style.color = "#dc2626";
      fb.textContent = `❌ ${res.error}`;
    }
  });
}

function updateProButtonBadge() {
  const btn = document.getElementById("vf-open-pro");
  if (!btn) return;
  const pro = getProStatus();
  if (pro.active) {
    btn.textContent = "✓ PRO ACTIVE";
    btn.classList.add("is-active");
  }
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function bootstrap() {
  initTheme();
  updateProButtonBadge();

  document.getElementById("vf-theme-toggle")?.addEventListener("click", toggleTheme);
  document.getElementById("vf-open-pro")?.addEventListener("click", openProModal);

  const langSelect = document.getElementById("vf-lang-select");
  langSelect?.addEventListener("change", () => {
    window.location.href = localeHref(langSelect.value, state.activeSlug);
  });

  // Global Ctrl+V clipboard file paste on tool pages
  window.addEventListener("paste", (e) => {
    if (!state.activeSlug) return;
    const files = e.clipboardData?.files;
    if (files && files.length > 0) {
      handleFilesSelected(files);
    }
  });

  if (state.activeSlug) {
    const tool = TOOLS.find((t) => t.slug === state.activeSlug);
    if (tool) {
      initControlDefaults(tool);
      renderDynamicMount();
      document.getElementById("vf-try-sample-btn")?.addEventListener("click", async () => {
        try {
          state.busy = true;
          renderDynamicMount();
          const sampleFiles = await createSampleFilesForTool(tool);
          await handleFilesSelected(sampleFiles);
        } catch (err) {
          state.busy = false;
          state.errorMsg = err?.message || String(err);
          renderDynamicMount();
        }
      });
    }
  } else {
    bindCatalogFiltering();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}
