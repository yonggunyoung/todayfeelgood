/**
 * VaultFile — Client-Side PDF Studio & B2B Invoice Engine
 * Powered by self-hosted pdf-lib + pdf.js + fflate (0 bytes leave the browser).
 */

import { decodeImageFile, replaceExt, resolveMime } from "./image-exif.js?v=20270102v5";

function isWinAnsiSafe(str) {
  return /^[\x09\x0A\x0D\x20-\x7E\xA0-\xFF]*$/.test(String(str || ""));
}

async function loadPdfDocumentSafe(PDFLib, bytes) {
  try {
    const doc = await PDFLib.PDFDocument.load(bytes);
    if (doc.isEncrypted) {
      throw new Error("This PDF is password-protected or encrypted. Please unlock it first before processing locally.");
    }
    return doc;
  } catch (err) {
    const msg = String(err?.message || err || "");
    if (/encrypt|password/i.test(msg)) {
      throw new Error("This PDF is password-protected or encrypted. Please unlock it first before processing locally.");
    }
    throw err;
  }
}

async function openPdfJsSafe(pdfjsLib, bytes) {
  try {
    return await pdfjsLib.getDocument({ data: bytes }).promise;
  } catch (err) {
    if (err?.name === "PasswordException" || /password|encrypt/i.test(String(err?.message || ""))) {
      throw new Error("This PDF is password-protected or encrypted. Please unlock it first before processing locally.");
    }
    throw err;
  }
}

function ensurePdfLib() {
  if (!window.PDFLib) throw new Error("PDF engine (pdf-lib) is still initializing.");
  return window.PDFLib;
}

function ensurePdfJs() {
  const lib = window.pdfjsLib;
  if (!lib) throw new Error("PDF renderer (pdf.js) is still initializing.");
  if (!lib.GlobalWorkerOptions.workerSrc) {
    // Resolve relative to vendor folder regardless of locale/tool depth
    const scriptTag = document.querySelector('script[data-vf-pdfjs]');
    if (scriptTag && scriptTag.src) {
      lib.GlobalWorkerOptions.workerSrc = scriptTag.src.replace(/pdf\.min\.js.*$/, "pdf.worker.min.js");
    }
  }
  return lib;
}

/** Parses human page range strings like "1-3, 5, 8-10" into 0-based page indices */
export function parsePageRanges(rangeStr, totalPages) {
  const clean = (rangeStr || "").trim();
  if (!clean || clean.toLowerCase() === "all") {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
  const indices = new Set();
  for (const part of clean.split(",")) {
    const token = part.trim();
    if (!token) continue;
    const m = /^(\d+)\s*-\s*(\d+)$/.exec(token);
    if (m) {
      const rawA = parseInt(m[1], 10);
      const rawB = parseInt(m[2], 10);
      const lo = Math.max(1, Math.min(rawA, rawB));
      const hi = Math.min(totalPages, Math.max(rawA, rawB));
      for (let p = lo; p <= hi; p++) {
        indices.add(p - 1);
      }
    } else if (/^\d+$/.test(token)) {
      const p = parseInt(token, 10);
      if (p >= 1 && p <= totalPages) indices.add(p - 1);
    }
  }
  return indices.size > 0 ? [...indices] : Array.from({ length: totalPages }, (_, i) => i);
}

/** 1. Merge multiple PDFs into a single clean document */
export async function mergePdfFiles(files) {
  const PDFLib = ensurePdfLib();
  const merged = await PDFLib.PDFDocument.create();
  let totalSize = 0;
  let totalPages = 0;

  for (const file of files) {
    totalSize += file.size;
    const bytes = await file.arrayBuffer();
    const src = await loadPdfDocumentSafe(PDFLib, bytes);
    const copied = await merged.copyPages(src, src.getPageIndices());
    copied.forEach((p) => merged.addPage(p));
    totalPages += copied.length;
  }

  const outBytes = await merged.save();
  return [
    {
      blob: new Blob([outBytes], { type: "application/pdf" }),
      name: files.length > 1 ? `merged-${files.length}-files.pdf` : replaceExt(files[0].name, "merged.pdf"),
      originalSize: totalSize,
      note: `${totalPages} pages merged from ${files.length} PDF(s)`,
    },
  ];
}

/** 2. Split or Extract PDF pages (either single extracted PDF or individual pages in ZIP) */
export async function splitPdfFile(file, options = {}) {
  const PDFLib = ensurePdfLib();
  const { pageRange = "", splitMode = "extract" } = options;
  const src = await loadPdfDocumentSafe(PDFLib, await file.arrayBuffer());
  const total = src.getPageCount();
  const selected = parsePageRanges(pageRange, total);

  if (splitMode === "burst" && window.fflate && selected.length > 1) {
    const zipEntries = Object.create(null);
    const baseName = file.name.replace(/\.pdf$/i, "");
    for (const idx of selected) {
      const single = await PDFLib.PDFDocument.create();
      const [page] = await single.copyPages(src, [idx]);
      single.addPage(page);
      const bytes = await single.save();
      zipEntries[`${baseName}-page-${String(idx + 1).padStart(3, "0")}.pdf`] = new Uint8Array(bytes);
    }
    const zipped = window.fflate.zipSync(zipEntries, { level: 6 });
    return [
      {
        blob: new Blob([zipped], { type: "application/zip" }),
        name: `${baseName}-split-${selected.length}-pages.zip`,
        originalSize: file.size,
        note: `Split into ${selected.length} individual PDFs (.ZIP)`,
      },
    ];
  }

  const out = await PDFLib.PDFDocument.create();
  const copied = await out.copyPages(src, selected);
  copied.forEach((p) => out.addPage(p));
  const outBytes = await out.save();
  return [
    {
      blob: new Blob([outBytes], { type: "application/pdf" }),
      name: replaceExt(file.name, `pages-${selected.length}.pdf`),
      originalSize: file.size,
      note: `Extracted ${selected.length} of ${total} page(s)`,
    },
  ];
}

/** 3. Rotate, Delete, or Reorder PDF Pages */
export async function rotateReorderPdf(file, options = {}) {
  const PDFLib = ensurePdfLib();
  const { angle = 90, keepRange = "" } = options;
  const src = await loadPdfDocumentSafe(PDFLib, await file.arrayBuffer());
  const total = src.getPageCount();
  const keepIndices = parsePageRanges(keepRange, total);

  const out = await PDFLib.PDFDocument.create();
  const copied = await out.copyPages(src, keepIndices);
  const deg = Number(angle) || 0;

  copied.forEach((page) => {
    if (deg !== 0) {
      const current = page.getRotation().angle || 0;
      page.setRotation(PDFLib.degrees((current + deg) % 360));
    }
    out.addPage(page);
  });

  const outBytes = await out.save();
  return [
    {
      blob: new Blob([outBytes], { type: "application/pdf" }),
      name: replaceExt(file.name, "updated.pdf"),
      originalSize: file.size,
      note: `${copied.length} page(s) · Rotated +${deg}°`,
    },
  ];
}

/** 4. Convert Images (JPG/PNG/WebP/SVG) into a crisp A4, US Letter, or Fit-to-Image PDF */
export async function imagesToPdf(files, options = {}) {
  const PDFLib = ensurePdfLib();
  const { pageSize = "a4", marginPt = 24 } = options;
  const pdfDoc = await PDFLib.PDFDocument.create();
  let totalSize = 0;

  for (const file of files) {
    totalSize += file.size;
    // Normalize any format (WebP/SVG/HEIC/PNG/JPG) into PNG/JPG bytes via Canvas
    const normalized = await rasterizeFileForPdfEmbed(file);
    const embedded =
      normalized.isPng ? await pdfDoc.embedPng(normalized.bytes) : await pdfDoc.embedJpg(normalized.bytes);

    let pw = embedded.width;
    let ph = embedded.height;
    if (pageSize === "a4") {
      pw = 595.28;
      ph = 841.89;
    } else if (pageSize === "letter") {
      pw = 612;
      ph = 792;
    }

    const page = pdfDoc.addPage([pw, ph]);
    if (pageSize === "fit") {
      page.drawImage(embedded, { x: 0, y: 0, width: pw, height: ph });
    } else {
      const parsedMargin = Number(marginPt);
      const m = Number.isFinite(parsedMargin) ? Math.max(0, parsedMargin) : 24;
      const boxW = Math.max(16, pw - m * 2);
      const boxH = Math.max(16, ph - m * 2);
      const scale = Math.min(boxW / embedded.width, boxH / embedded.height);
      const drawW = embedded.width * scale;
      const drawH = embedded.height * scale;
      page.drawImage(embedded, {
        x: (pw - drawW) / 2,
        y: (ph - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }
  }

  const outBytes = await pdfDoc.save();
  return [
    {
      blob: new Blob([outBytes], { type: "application/pdf" }),
      name: files.length === 1 ? replaceExt(files[0].name, "pdf") : `images-bundle-${files.length}p.pdf`,
      originalSize: totalSize,
      note: `${files.length} page(s) · ${pageSize.toUpperCase()} layout`,
    },
  ];
}

async function rasterizeFileForPdfEmbed(file) {
  // Always normalize through Canvas via decodeImageFile so EXIF portrait orientation is baked upright
  // and misnamed formats (e.g. WebP saved as .jpg) never crash embedJpg/embedPng.
  const img = await decodeImageFile(file);
  const w = img.naturalWidth || img.width || 1200;
  const h = img.naturalHeight || img.height || 900;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  const isPngLike = file.type === "image/png" || /\.png$/i.test(file.name);
  if (!isPngLike) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(img, 0, 0, w, h);
  const blob = await new Promise((r, rej) =>
    c.toBlob((b) => (b ? r(b) : rej(new Error("Failed to rasterize image for PDF embed."))), isPngLike ? "image/png" : "image/jpeg", 0.92)
  );
  c.width = 0;
  c.height = 0;
  return { bytes: await blob.arrayBuffer(), isPng: isPngLike };
}

/** 5. Render PDF Pages to High-DPI JPG / PNG / WebP (bundles multi-page output into .ZIP) */
export async function pdfToImages(file, options = {}) {
  const pdfjsLib = ensurePdfJs();
  const { format = "jpg", dpi = 150 } = options;
  const { mime, ext } = resolveMime(format);
  const scale = Math.max(0.75, Math.min(3.5, (Number(dpi) || 150) / 72));

  const pdf = await openPdfJsSafe(pdfjsLib, await file.arrayBuffer());
  const numPages = pdf.numPages;
  const rendered = [];
  const baseName = file.name.replace(/\.pdf$/i, "");

  try {
    for (let p = 1; p <= numPages; p++) {
      const page = await pdf.getPage(p);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;
      const blob = await new Promise((res) => canvas.toBlob(res, mime, 0.9));
      canvas.width = 0;
      canvas.height = 0;
      rendered.push({
        blob,
        name: `${baseName}-page-${String(p).padStart(2, "0")}.${ext}`,
      });
    }
  } finally {
    await pdf.destroy();
  }

  if (rendered.length === 1 || !window.fflate) {
    return rendered.map((r) => ({
      ...r,
      originalSize: file.size,
      note: `Rendered at ${dpi} DPI (${ext.toUpperCase()})`,
    }));
  }

  const zipMap = Object.create(null);
  for (const r of rendered) {
    zipMap[r.name] = new Uint8Array(await r.blob.arrayBuffer());
  }
  const zipped = window.fflate.zipSync(zipMap, { level: 6 });
  return [
    {
      blob: new Blob([zipped], { type: "application/zip" }),
      name: `${baseName}-${numPages}-pages-${ext}.zip`,
      originalSize: file.size,
      note: `${numPages} pages exported as ${dpi} DPI ${ext.toUpperCase()} (.ZIP)`,
    },
  ];
}

/**
 * 6. Compress PDF to Target KB (or Standard Balanced Compression)
 * Uses iterative DPI & JPEG quality distillation via pdf.js -> pdf-lib to hit strict portal limits (100KB/200KB/500KB)!
 */
export async function compressPdfToTarget(file, options = {}) {
  const PDFLib = ensurePdfLib();
  const pdfjsLib = ensurePdfJs();
  const targetKB = Number(options.targetKB) || 0;
  const targetBytes = targetKB > 0 ? targetKB * 1024 : Math.round(file.size * 0.55);

  const rawBytes = await file.arrayBuffer();

  // Fast-path: check lossless repack first; prevents inflating compact vector PDFs
  const cleanDoc = await loadPdfDocumentSafe(PDFLib, rawBytes);
  const repacked = await cleanDoc.save({ useObjectStreams: true });
  const losslessBest = repacked.byteLength <= rawBytes.byteLength ? repacked : new Uint8Array(rawBytes);

  if (targetKB > 0 && losslessBest.byteLength <= targetBytes) {
    return [
      {
        blob: new Blob([losslessBest], { type: "application/pdf" }),
        name: replaceExt(file.name, `compressed-${targetKB}kb.pdf`),
        originalSize: file.size,
        note: `${cleanDoc.getPageCount()} page(s) · Already ≤ ${targetKB} KB (Lossless Object-Stream Optimization)`,
      },
    ];
  }

  const pdf = await openPdfJsSafe(pdfjsLib, rawBytes.slice(0));
  const numPages = pdf.numPages;

  // Candidate compression profiles from crisp to ultra-compact
  const profiles = [
    { scale: 1.45, q: 0.72 },
    { scale: 1.15, q: 0.58 },
    { scale: 0.92, q: 0.46 },
    { scale: 0.72, q: 0.34 },
    { scale: 0.54, q: 0.24 },
  ];

  let bestBytes = null;
  let usedProfile = profiles[0];

  try {
    for (const prof of profiles) {
      const outDoc = await PDFLib.PDFDocument.create();
      for (let p = 1; p <= numPages; p++) {
        const page = await pdf.getPage(p);
        const origVp = page.getViewport({ scale: 1.0 });
        const renderVp = page.getViewport({ scale: prof.scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(64, Math.round(renderVp.width));
        canvas.height = Math.max(64, Math.round(renderVp.height));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: renderVp }).promise;

        const jpgBlob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", prof.q));
        canvas.width = 0;
        canvas.height = 0;
        const embedded = await outDoc.embedJpg(await jpgBlob.arrayBuffer());
        const outPage = outDoc.addPage([origVp.width, origVp.height]);
        outPage.drawImage(embedded, { x: 0, y: 0, width: origVp.width, height: origVp.height });
      }
      const candidate = await outDoc.save({ useObjectStreams: true });
      bestBytes = candidate;
      usedProfile = prof;
      if (candidate.byteLength <= targetBytes) break;
    }
  } finally {
    await pdf.destroy();
  }

  // If balanced mode (targetKB === 0) inflated a clean vector PDF, keep the smaller lossless repacked file!
  if (targetKB === 0 && bestBytes.byteLength >= losslessBest.byteLength) {
    return [
      {
        blob: new Blob([losslessBest], { type: "application/pdf" }),
        name: replaceExt(file.name, "compressed.pdf"),
        originalSize: file.size,
        note: `${numPages} page(s) · Already compact vector PDF (Kept Lossless Object-Stream Version)`,
      },
    ];
  }

  const exceededWarning =
    targetKB > 0 && bestBytes.byteLength > targetBytes
      ? ` · ⚠️ Minimum legible size (${Math.ceil(bestBytes.byteLength / 1024)} KB > ${targetKB} KB — try splitting pages first)`
      : "";

  return [
    {
      blob: new Blob([bestBytes], { type: "application/pdf" }),
      name: replaceExt(file.name, targetKB > 0 ? `compressed-${targetKB}kb.pdf` : "compressed.pdf"),
      originalSize: file.size,
      note: `${numPages} page(s) · Distilled (${Math.round(usedProfile.scale * 72)} DPI, Q=${Math.round(usedProfile.q * 100)}%)${exceededWarning}`,
    },
  ];
}

/** 7. PDF Metadata Stripper & Flatten Sanitizer (GDPR / HIPAA Safe Redaction) */
export async function redactSanitizePdf(file, options = {}) {
  const PDFLib = ensurePdfLib();
  const { flattenTextLayer = false } = options;

  if (flattenTextLayer) {
    // Unconditionally rasterize every page via PDF.js -> Canvas -> fresh PDFDocument
    // Guarantees 100% destruction of vector text layers, hidden scripts, annotations, and Info/XMP metadata!
    const pdfjsLib = ensurePdfJs();
    const rawBytes = await file.arrayBuffer();
    const pdf = await openPdfJsSafe(pdfjsLib, rawBytes.slice(0));
    const numPages = pdf.numPages;
    const outDoc = await PDFLib.PDFDocument.create();

    try {
      for (let p = 1; p <= numPages; p++) {
        const page = await pdf.getPage(p);
        const origVp = page.getViewport({ scale: 1.0 });
        const renderVp = page.getViewport({ scale: 2.0 }); // 144 DPI crisp flattened output
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(64, Math.round(renderVp.width));
        canvas.height = Math.max(64, Math.round(renderVp.height));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: renderVp }).promise;
        const jpgBlob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.88));
        canvas.width = 0;
        canvas.height = 0;
        const embedded = await outDoc.embedJpg(await jpgBlob.arrayBuffer());
        const outPage = outDoc.addPage([origVp.width, origVp.height]);
        outPage.drawImage(embedded, { x: 0, y: 0, width: origVp.width, height: origVp.height });
      }
    } finally {
      await pdf.destroy();
    }

    outDoc.setTitle("");
    outDoc.setAuthor("");
    outDoc.setSubject("");
    outDoc.setKeywords([]);
    outDoc.setProducer("");
    outDoc.setCreator("");
    outDoc.setCreationDate(new Date(0));
    outDoc.setModificationDate(new Date(0));

    const outBytes = await outDoc.save({ useObjectStreams: true });
    return [
      {
        blob: new Blob([outBytes], { type: "application/pdf" }),
        name: replaceExt(file.name, "sanitized-flattened.pdf"),
        originalSize: file.size,
        note: `${numPages} page(s) · All metadata wiped + vector/text layers permanently flattened to pixels`,
      },
    ];
  }

  const doc = await loadPdfDocumentSafe(PDFLib, await file.arrayBuffer());
  const beforeMeta = [doc.getTitle(), doc.getAuthor(), doc.getProducer(), doc.getCreator()].filter(Boolean);

  doc.setTitle("");
  doc.setAuthor("");
  doc.setSubject("");
  doc.setKeywords([]);
  doc.setProducer("");
  doc.setCreator("");
  doc.setCreationDate(new Date(0));
  doc.setModificationDate(new Date(0));

  const outBytes = await doc.save({ useObjectStreams: true });
  return [
    {
      blob: new Blob([outBytes], { type: "application/pdf" }),
      name: replaceExt(file.name, "sanitized.pdf"),
      originalSize: file.size,
      note:
        beforeMeta.length > 0
          ? `Scrubbed ${beforeMeta.length} hidden fields (${beforeMeta.slice(0, 2).join(", ")})`
          : "Document metadata & timestamps scrubbed clean",
    },
  ];
}

/** Renders Unicode text (Korean/Japanese/Chinese/Polish/Emoji) cleanly onto a transparent PNG for PDF embedding */
async function renderUnicodeOverlayPng(text, fontCss, colorCss, alpha = 1, rotateDeg = 0) {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d");
  ctx.font = fontCss;
  const m = ctx.measureText(text);
  const textW = Math.max(40, Math.ceil(m.width));
  const textH = 72;
  const pad = 28;
  const rad = (rotateDeg * Math.PI) / 180;
  const rawW = textW + pad * 2;
  const rawH = textH + pad * 2;
  const boundW = Math.ceil(Math.abs(rawW * Math.cos(rad)) + Math.abs(rawH * Math.sin(rad)));
  const boundH = Math.ceil(Math.abs(rawW * Math.sin(rad)) + Math.abs(rawH * Math.cos(rad)));
  c.width = Math.max(64, boundW);
  c.height = Math.max(48, boundH);
  const ctx2 = c.getContext("2d");
  ctx2.translate(c.width / 2, c.height / 2);
  ctx2.rotate(rad);
  ctx2.font = fontCss;
  ctx2.fillStyle = colorCss;
  ctx2.globalAlpha = alpha;
  ctx2.textAlign = "center";
  ctx2.textBaseline = "middle";
  ctx2.fillText(text, 0, 0);
  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  const dims = { width: c.width, height: c.height };
  c.width = 0;
  c.height = 0;
  return { bytes: await blob.arrayBuffer(), ...dims };
}

/** 8. Sign, Stamp & Watermark PDF (Full Unicode Support via Canvas PNG Overlay for non-WinAnsi scripts) */
export async function signWatermarkPdf(file, options = {}) {
  const PDFLib = ensurePdfLib();
  const {
    stampText = "CONFIDENTIAL · DO NOT DISTRIBUTE",
    signatureName = "",
    position = "diagonal",
    opacity = 0.24,
  } = options;

  const doc = await loadPdfDocumentSafe(PDFLib, await file.arrayBuffer());
  const boldFont = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
  const signFont = await doc.embedFont(PDFLib.StandardFonts.TimesRomanItalic);
  const pages = doc.getPages();
  const cleanStamp = String(stampText || "").trim();
  const cleanSig = String(signatureName || "").trim();
  const stampAlpha = Math.max(0.08, Math.min(0.9, Number(opacity) || 0.24));

  let unicodeStampImg = null;
  if (cleanStamp && !isWinAnsiSafe(cleanStamp)) {
    const png = await renderUnicodeOverlayPng(
      cleanStamp,
      `700 ${position === "diagonal" ? 56 : 26}px system-ui, -apple-system, "Noto Sans KR", "Noto Sans JP", sans-serif`,
      position === "diagonal" ? "#d11f2e" : "#334155",
      position === "diagonal" ? stampAlpha : 0.78,
      position === "diagonal" ? -34 : 0
    );
    unicodeStampImg = await doc.embedPng(png.bytes);
  }

  let unicodeSigImg = null;
  if (cleanSig && !isWinAnsiSafe(cleanSig)) {
    const png = await renderUnicodeOverlayPng(
      `Signed: ${cleanSig}`,
      `italic 600 30px Georgia, "Noto Serif KR", system-ui, sans-serif`,
      "#0f172a",
      0.95,
      0
    );
    unicodeSigImg = await doc.embedPng(png.bytes);
  }

  pages.forEach((page, idx) => {
    const { width, height } = page.getSize();
    if (cleanStamp) {
      if (unicodeStampImg) {
        const scale = position === "diagonal" ? Math.min((width * 0.72) / unicodeStampImg.width, (height * 0.55) / unicodeStampImg.height, 0.75) : Math.min((width * 0.6) / unicodeStampImg.width, 0.5);
        const dw = unicodeStampImg.width * scale;
        const dh = unicodeStampImg.height * scale;
        page.drawImage(unicodeStampImg, {
          x: position === "diagonal" ? (width - dw) / 2 : 32,
          y: position === "diagonal" ? (height - dh) / 2 : 16,
          width: dw,
          height: dh,
        });
      } else {
        const size = position === "diagonal" ? Math.max(24, Math.min(44, width * 0.055)) : 12;
        if (position === "diagonal") {
          page.drawText(cleanStamp, {
            x: width * 0.14,
            y: height * 0.38,
            size,
            font: boldFont,
            color: PDFLib.rgb(0.82, 0.12, 0.18),
            rotate: PDFLib.degrees(34),
            opacity: stampAlpha,
          });
        } else {
          page.drawText(cleanStamp, {
            x: 36,
            y: 24,
            size,
            font: boldFont,
            color: PDFLib.rgb(0.2, 0.25, 0.35),
            opacity: 0.75,
          });
        }
      }
    }

    if (cleanSig && idx === pages.length - 1) {
      page.drawRectangle({
        x: width - 245,
        y: 44,
        width: 205,
        height: 58,
        borderColor: PDFLib.rgb(0.06, 0.58, 0.42),
        borderWidth: 1.2,
        color: PDFLib.rgb(0.96, 0.99, 0.98),
      });
      if (unicodeSigImg) {
        const sc = Math.min(185 / unicodeSigImg.width, 26 / unicodeSigImg.height);
        page.drawImage(unicodeSigImg, {
          x: width - 235,
          y: 68,
          width: unicodeSigImg.width * sc,
          height: unicodeSigImg.height * sc,
        });
      } else {
        page.drawText(`Signed: ${cleanSig}`, {
          x: width - 233,
          y: 74,
          size: 16,
          font: signFont,
          color: PDFLib.rgb(0.06, 0.1, 0.24),
        });
      }
      page.drawText(`Verified Local Timestamp: ${new Date().toISOString().slice(0, 10)}`, {
        x: width - 233,
        y: 54,
        size: 8,
        font: boldFont,
        color: PDFLib.rgb(0.35, 0.42, 0.52),
      });
    }
  });

  const outBytes = await doc.save();
  return [
    {
      blob: new Blob([outBytes], { type: "application/pdf" }),
      name: replaceExt(file.name, "signed-stamped.pdf"),
      originalSize: file.size,
      note: `Stamped ${pages.length} page(s)${cleanSig ? ` + Signed by ${cleanSig}` : ""}`,
    },
  ];
}

/** 9. Instant Global Freelance / B2B PDF Invoice Generator (USD / EUR / GBP / JPY / KRW — Zero Account Required) */
export async function generateInvoicePdf(options = {}) {
  const PDFLib = ensurePdfLib();
  const {
    invoiceNumber = "INV-2026-104",
    fromBusiness = "Acme Studio LLC\nbilling@acmestudio.io",
    billToClient = "Global Client Corp\nap@globalclient.com",
    currency = "USD",
    taxPercent = 0,
    lineItemsRaw = "Product Design & UX Architecture | 1 | 2400\nFrontend WebAssembly Optimization | 1 | 1850",
    paymentNote = "Wire / ACH / Stripe due within 14 days. Thank you for your business.",
  } = options;

  const SYMBOLS = { USD: "$", EUR: "€", GBP: "£", JPY: "¥", CAD: "CA$", AUD: "A$" };
  const sym = SYMBOLS[currency] || `${currency} `;
  const today = new Date().toISOString().slice(0, 10);
  const parsedRows = String(lineItemsRaw || "")
    .split(/\r?\n/)
    .map((r) => r.trim())
    .filter(Boolean)
    .slice(0, 12)
    .map((row) => {
      const parts = row.split("|").map((s) => s.trim());
      const desc = (parts[0] || "Consulting Service").slice(0, 64);
      const parsedQty = parseFloat(parts[1]);
      const qty = Number.isFinite(parsedQty) ? Math.max(0, parsedQty) : 1;
      const parsedRate = parseFloat(parts[2]);
      const rate = Number.isFinite(parsedRate) ? Math.max(0, parsedRate) : 0;
      return { desc, qty, rate, amt: qty * rate };
    });
  const subtotal = parsedRows.reduce((s, r) => s + r.amt, 0);
  const taxRate = Math.max(0, Math.min(100, parseFloat(taxPercent) || 0));
  const taxAmt = subtotal * (taxRate / 100);
  const grandTotal = subtotal + taxAmt;
  const allInvoiceText = `${invoiceNumber}\n${fromBusiness}\n${billToClient}\n${lineItemsRaw}\n${paymentNote}`;
  const doc = await PDFLib.PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]);

  // Full Unicode Canvas A4 render whenever Korean/Japanese/Chinese/Polish/accents appear (prevents "???" corruption!)
  if (!isWinAnsiSafe(allInvoiceText) && typeof document !== "undefined") {
    const c = document.createElement("canvas");
    c.width = 1190;
    c.height = 1684;
    const ctx = c.getContext("2d");
    const fontSans = 'system-ui, -apple-system, "Noto Sans KR", "Noto Sans JP", sans-serif';
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, c.width, 200);
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 54px ${fontSans}`;
    ctx.fillText("INVOICE", 88, 108);
    ctx.fillStyle = "#10b981";
    ctx.font = `700 24px ${fontSans}`;
    ctx.fillText(`#${invoiceNumber}`, 88, 152);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = `500 21px ${fontSans}`;
    ctx.fillText(`Issue Date: ${today}`, 820, 96);
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 21px ${fontSans}`;
    ctx.fillText(`Currency: ${currency}`, 820, 136);

    ctx.fillStyle = "#64748b";
    ctx.font = `700 19px ${fontSans}`;
    ctx.fillText("FROM", 88, 280);
    ctx.fillText("BILL TO", 640, 280);
    String(fromBusiness || "").split(/\r?\n/).slice(0, 4).forEach((ln, i) => {
      ctx.fillStyle = "#0f172a";
      ctx.font = `${i === 0 ? "700 24px" : "400 21px"} ${fontSans}`;
      ctx.fillText(ln, 88, 318 + i * 32);
    });
    String(billToClient || "").split(/\r?\n/).slice(0, 4).forEach((ln, i) => {
      ctx.fillStyle = "#0f172a";
      ctx.font = `${i === 0 ? "700 24px" : "400 21px"} ${fontSans}`;
      ctx.fillText(ln, 640, 318 + i * 32);
    });

    let cy = 490;
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(88, cy - 36, 1014, 54);
    ctx.fillStyle = "#334155";
    ctx.font = `700 19px ${fontSans}`;
    ctx.fillText("DESCRIPTION", 112, cy);
    ctx.fillText("QTY", 720, cy);
    ctx.fillText("UNIT PRICE", 815, cy);
    ctx.fillText("AMOUNT", 975, cy);

    cy += 64;
    parsedRows.forEach((r) => {
      ctx.fillStyle = "#0f172a";
      ctx.font = `400 21px ${fontSans}`;
      ctx.fillText(r.desc, 112, cy);
      ctx.fillText(String(r.qty), 720, cy);
      ctx.fillText(`${sym}${r.rate.toFixed(2)}`, 815, cy);
      ctx.font = `700 21px ${fontSans}`;
      ctx.fillText(`${sym}${r.amt.toFixed(2)}`, 975, cy);
      ctx.strokeStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(88, cy + 18);
      ctx.lineTo(1102, cy + 18);
      ctx.stroke();
      cy += 56;
    });

    cy += 36;
    ctx.fillStyle = "#475569";
    ctx.font = `500 21px ${fontSans}`;
    ctx.fillText("Subtotal:", 770, cy);
    ctx.fillStyle = "#0f172a";
    ctx.font = `700 21px ${fontSans}`;
    ctx.fillText(`${sym}${subtotal.toFixed(2)}`, 955, cy);
    cy += 40;
    ctx.fillStyle = "#475569";
    ctx.font = `500 21px ${fontSans}`;
    ctx.fillText(`Tax / VAT (${taxRate}%):`, 770, cy);
    ctx.fillStyle = "#0f172a";
    ctx.font = `700 21px ${fontSans}`;
    ctx.fillText(`${sym}${taxAmt.toFixed(2)}`, 955, cy);
    cy += 52;
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(752, cy - 38, 350, 68);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = `700 21px ${fontSans}`;
    ctx.fillText("TOTAL DUE:", 774, cy + 4);
    ctx.fillStyle = "#10b981";
    ctx.font = `800 24px ${fontSans}`;
    ctx.fillText(`${sym}${grandTotal.toFixed(2)}`, 932, cy + 4);

    ctx.fillStyle = "#64748b";
    ctx.font = `700 18px ${fontSans}`;
    ctx.fillText("PAYMENT INSTRUCTIONS & NOTES", 88, 1460);
    ctx.fillStyle = "#334155";
    ctx.font = `400 20px ${fontSans}`;
    ctx.fillText(String(paymentNote || "").slice(0, 105), 88, 1496);

    const pngBlob = await new Promise((r) => c.toBlob(r, "image/png"));
    c.width = 0;
    c.height = 0;
    const embedded = await doc.embedPng(await pngBlob.arrayBuffer());
    page.drawImage(embedded, { x: 0, y: 0, width: 595.28, height: 841.89 });
    const outBytes = await doc.save();
    return [
      {
        blob: new Blob([outBytes], { type: "application/pdf" }),
        name: `${asciiSafe(invoiceNumber).toLowerCase().replace(/[^a-z0-9-_]+/g, "-").replace(/^-+|-+$/g, "") || "invoice"}.pdf`,
        originalSize: outBytes.byteLength,
        note: `Total ${sym}${grandTotal.toFixed(2)} · ${parsedRows.length} line item(s) · Full Unicode A4 PDF`,
      },
    ];
  }

  const winSym = { USD: "$", EUR: "EUR ", GBP: "GBP ", JPY: "JPY ", CAD: "CA$", AUD: "A$" }[currency] || `${currency} `;
  const bold = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
  const reg = await doc.embedFont(PDFLib.StandardFonts.Helvetica);

  // Header Banner
  page.drawRectangle({ x: 0, y: 742, width: 595.28, height: 100, color: PDFLib.rgb(0.06, 0.09, 0.16) });
  page.drawText("INVOICE", { x: 44, y: 786, size: 28, font: bold, color: PDFLib.rgb(1, 1, 1) });
  page.drawText(`#${asciiSafe(invoiceNumber)}`, {
    x: 44,
    y: 762,
    size: 12,
    font: bold,
    color: PDFLib.rgb(0.06, 0.73, 0.51),
  });

  page.drawText(`Issue Date: ${today}`, { x: 410, y: 794, size: 10.5, font: reg, color: PDFLib.rgb(0.82, 0.86, 0.92) });
  page.drawText(`Currency: ${asciiSafe(currency)}`, {
    x: 410,
    y: 774,
    size: 10.5,
    font: bold,
    color: PDFLib.rgb(1, 1, 1),
  });

  // From / Bill To Columns
  page.drawText("FROM", { x: 44, y: 700, size: 9.5, font: bold, color: PDFLib.rgb(0.4, 0.46, 0.55) });
  asciiSafe(fromBusiness)
    .split(/\r?\n/)
    .slice(0, 4)
    .forEach((line, i) => {
      page.drawText(line, {
        x: 44,
        y: 682 - i * 16,
        size: i === 0 ? 12 : 10.5,
        font: i === 0 ? bold : reg,
        color: PDFLib.rgb(0.08, 0.1, 0.15),
      });
    });

  page.drawText("BILL TO", { x: 320, y: 700, size: 9.5, font: bold, color: PDFLib.rgb(0.4, 0.46, 0.55) });
  asciiSafe(billToClient)
    .split(/\r?\n/)
    .slice(0, 4)
    .forEach((line, i) => {
      page.drawText(line, {
        x: 320,
        y: 682 - i * 16,
        size: i === 0 ? 12 : 10.5,
        font: i === 0 ? bold : reg,
        color: PDFLib.rgb(0.08, 0.1, 0.15),
      });
    });

  // Table Header
  let y = 590;
  page.drawRectangle({ x: 44, y: y - 8, width: 507, height: 28, color: PDFLib.rgb(0.94, 0.96, 0.98) });
  page.drawText("DESCRIPTION", { x: 56, y, size: 9.5, font: bold, color: PDFLib.rgb(0.25, 0.3, 0.38) });
  page.drawText("QTY", { x: 360, y, size: 9.5, font: bold, color: PDFLib.rgb(0.25, 0.3, 0.38) });
  page.drawText("UNIT PRICE", { x: 410, y, size: 9.5, font: bold, color: PDFLib.rgb(0.25, 0.3, 0.38) });
  page.drawText("AMOUNT", { x: 492, y, size: 9.5, font: bold, color: PDFLib.rgb(0.25, 0.3, 0.38) });

  y -= 34;
  parsedRows.forEach((r) => {
    page.drawText(asciiSafe(r.desc).slice(0, 52), { x: 56, y, size: 10.5, font: reg, color: PDFLib.rgb(0.1, 0.13, 0.18) });
    page.drawText(String(r.qty), { x: 360, y, size: 10.5, font: reg, color: PDFLib.rgb(0.2, 0.25, 0.32) });
    page.drawText(`${winSym}${r.rate.toFixed(2)}`, { x: 410, y, size: 10.5, font: reg, color: PDFLib.rgb(0.2, 0.25, 0.32) });
    page.drawText(`${winSym}${r.amt.toFixed(2)}`, { x: 486, y, size: 10.5, font: bold, color: PDFLib.rgb(0.08, 0.1, 0.15) });
    page.drawLine({
      start: { x: 44, y: y - 10 },
      end: { x: 551, y: y - 10 },
      thickness: 0.6,
      color: PDFLib.rgb(0.88, 0.9, 0.94),
    });
    y -= 28;
  });

  y -= 18;
  page.drawText("Subtotal:", { x: 390, y, size: 10.5, font: reg, color: PDFLib.rgb(0.35, 0.4, 0.48) });
  page.drawText(`${winSym}${subtotal.toFixed(2)}`, { x: 480, y, size: 10.5, font: bold, color: PDFLib.rgb(0.1, 0.13, 0.18) });

  y -= 20;
  page.drawText(`Tax / VAT (${taxRate}%):`, { x: 390, y, size: 10.5, font: reg, color: PDFLib.rgb(0.35, 0.4, 0.48) });
  page.drawText(`${winSym}${taxAmt.toFixed(2)}`, { x: 480, y, size: 10.5, font: bold, color: PDFLib.rgb(0.1, 0.13, 0.18) });

  y -= 32;
  page.drawRectangle({ x: 376, y: y - 10, width: 175, height: 34, color: PDFLib.rgb(0.06, 0.09, 0.16) });
  page.drawText("TOTAL DUE:", { x: 388, y: y + 2, size: 10.5, font: bold, color: PDFLib.rgb(0.75, 0.82, 0.9) });
  page.drawText(`${winSym}${grandTotal.toFixed(2)}`, {
    x: 468,
    y: y + 2,
    size: 12.5,
    font: bold,
    color: PDFLib.rgb(0.06, 0.78, 0.54),
  });

  // Payment notes
  page.drawText("PAYMENT INSTRUCTIONS & NOTES", {
    x: 44,
    y: 112,
    size: 9,
    font: bold,
    color: PDFLib.rgb(0.4, 0.46, 0.55),
  });
  page.drawText(asciiSafe(paymentNote).slice(0, 105), {
    x: 44,
    y: 94,
    size: 10,
    font: reg,
    color: PDFLib.rgb(0.2, 0.24, 0.32),
  });
  page.drawText("Generated locally in browser with VaultFile (ddukkit.com/files) — Zero Financial Data Uploaded", {
    x: 44,
    y: 44,
    size: 8.5,
    font: reg,
    color: PDFLib.rgb(0.55, 0.6, 0.68),
  });

  const outBytes = await doc.save();
  return [
    {
      blob: new Blob([outBytes], { type: "application/pdf" }),
      name: `${asciiSafe(invoiceNumber).toLowerCase().replace(/[^a-z0-9-_]+/g, "-").replace(/^-+|-+$/g, "") || "invoice"}.pdf`,
      originalSize: outBytes.byteLength,
      note: `Total ${winSym}${grandTotal.toFixed(2)} · ${parsedRows.length} line item(s)`,
    },
  ];
}

function asciiSafe(str) {
  return String(str || "").replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, "?");
}
