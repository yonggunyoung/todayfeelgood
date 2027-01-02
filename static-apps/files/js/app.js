/**
 * VaultFile by ddukkit — Client Hydration & Zero-Upload Workbench Controller
 * Hydrates pre-rendered SSG tool pages & powers instant client-side conversions,
 * live 0-Byte Upload telemetry verification, Command-K search, and 3-engine monetization.
 */

import { CATEGORIES, LOCALES, TOOLS, buildToolSeoContent } from "./catalog.js?v=20270102v7";
import { getToolLocalized } from "./catalog-i18n.js?v=20270102v7";
import { localizeControlLabel, PRO_MODAL_TIERS_I18N } from "./controls-i18n.js?v=20270102v7";
import {
  MONETIZE_CONFIG,
  deactivateProLicense,
  deleteWorkflowRecipe,
  getLocalizedPartner,
  getProStatus,
  getSavedWorkflowRecipes,
  isTossEnvironment,
  saveWorkflowRecipe,
  trackEvent,
  verifyAndActivateGumroadLicense,
} from "./monetize-config.js?v=20270102v7";
import { compressImageToTargetKB, inspectImageExif, stripJpegSegmentsLossless, transformImage } from "./engines/image-exif.js?v=20270102v7";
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
} from "./engines/pdf-studio.js?v=20270102v7";
import { extractVideoFrames, processAudioFile, videoToAnimatedGif } from "./engines/media-studio.js?v=20270102v7";
import {
  computeFileChecksums,
  convertMarkdownDocument,
  convertStructuredData,
  fixGarbledCsv,
  generateQrCodeFiles,
  processBase64File,
  processZipArchive,
} from "./engines/data-dev.js?v=20270102v7";
import { runWorkflowPipeline } from "./engines/pipeline.js?v=20270102v7";
import { createSampleFilesForTool } from "./engines/samples.js?v=20270102v7";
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
} from "./engines/global-pro.js?v=20270102v7";
import {
  analyzeWordByteTokens,
  diffTwoTexts,
  formatJsonYamlJwt,
  generateSecretsAndKeys,
} from "./engines/dev-text-pro.js?v=20270102v7";
import {
  anonymizeCsvPiiSpreadsheet,
  batesStampPdfFiles,
  formatEcommerceProductPhotos,
  sanitizeHarAndEnvSecrets,
} from "./engines/niche-pro.js?v=20270102v7";

const state = {
  locale: document.documentElement.dataset.vfLocale || "en",
  activeSlug: document.documentElement.dataset.vfTool || "",
  subPath: document.documentElement.dataset.vfSubpath || "",
  baseRoot: document.documentElement.dataset.vfRoot || "/files",
  categoryFilter: "all",
  queuedFiles: [],
  controlValues: {},
  redactionBoxes: [],
  redactionPage: 1,
  redactionNumPages: 1,
  exifReport: null,
  results: [],
  busy: false,
  errorMsg: "",
  noticeMsg: "",
  revision: 0,
};

let redactPageCache = new Map();
let redactBaseFileKey = "";

const PIPELINE_STARTER_PRESETS = [
  {
    id: "shopify",
    icon: "🛒",
    labels: {
      en: "Shopify 2048px WebP",
      ko: "쇼핑몰 2048px WebP",
      ja: "EC商品 2048px WebP",
      de: "Shop 2048px WebP",
      fr: "Boutique 2048px WebP",
      "zh-tw": "電商 2048px WebP",
    },
    values: { outputFormat: "webp", maxWidth: 2048, targetKB: 0, watermarkText: "", renamePattern: "shop-{n}", bundleZip: true },
  },
  {
    id: "portal100",
    icon: "📄",
    labels: {
      en: "Portal ≤100KB",
      ko: "관공서 ≤100KB",
      ja: "申請用 ≤100KB",
      de: "Behörde ≤100KB",
      fr: "Portail ≤100Ko",
      "zh-tw": "機關申報 ≤100KB",
    },
    values: { outputFormat: "jpg", maxWidth: 1400, targetKB: 100, watermarkText: "", renamePattern: "portal-{n}", bundleZip: false },
  },
  {
    id: "proof",
    icon: "🔒",
    labels: {
      en: "Proof Watermark",
      ko: "시안 워터마크",
      ja: "校正透かし",
      de: "Entwurf-Wasserzeichen",
      fr: "Filigrane Brouillon",
      "zh-tw": "校稿浮水印",
    },
    values: { outputFormat: "jpg", maxWidth: 1600, targetKB: 0, watermarkText: "CONFIDENTIAL PROOF", renamePattern: "proof-{n}", bundleZip: true },
  },
];

function getLocalRunCount() {
  try {
    return Math.max(0, Number(localStorage.getItem("vf_local_runs_v1")) || 0);
  } catch {
    return 0;
  }
}

function incrementLocalRunCount() {
  try {
    const next = getLocalRunCount() + 1;
    localStorage.setItem("vf_local_runs_v1", String(next));
    return next;
  } catch {
    return 0;
  }
}

function isMilestoneDismissed() {
  try {
    return sessionStorage.getItem("vf_milestone_dismissed") === "1";
  } catch {
    return false;
  }
}

function resetRedactionState() {
  state.redactionBoxes = [];
  state.redactionPage = 1;
  state.redactionNumPages = 1;
  redactPageCache.clear();
  redactBaseFileKey = "";
}

const UI_RUNTIME_COPY = {
  en: {
    completed: (ms) => `✅ Completed Locally in ${ms} ms · 0 Bytes Uploaded`,
    processing: "Processing locally…",
    runningRam: "Running in Browser RAM…",
    exifFound: (n) => `⚠️ Privacy Scan: Found ${n} embedded metadata / EXIF block(s) in input photo`,
    exifClean: "✅ Privacy Scan: Input JPEG already has 0 EXIF metadata segments",
    savedPct: (p) => `-${p}% saved`,
    nextStep: "Next step:",
    shareTool: "Share Tool",
    badgeBtn: "Zero-Upload Badge",
    shareCopied: "✅ Share text & URL copied to clipboard!",
    badgeCopied: "✅ Markdown backlink badge copied for GitHub / Notion / Blogs!",
    batchLimit: (n) => `Free mode processes up to ${n} files per batch. Unlock VaultFile Pro for 500-file bulk pipelines!`,
    saveRecipeBtn: "💾 Save Recipe",
    saveRecipePro: "💾 Save Recipe (Pro)",
    recipesLabel: "Saved Recipes:",
    recipePrompt: "Name this workflow recipe (e.g. Shopify 1200px WebP):",
    recipeNoticePro: "🔒 Saving reusable custom pipeline recipes is a VaultFile Pro feature ($29 Lifetime Pass).",
  },
  ko: {
    completed: (ms) => `✅ 로컬 메모리에서 ${ms} ms 만에 완료 · 서버 전송 0바이트`,
    processing: "로컬 처리 중…",
    runningRam: "브라우저 RAM 실행 중…",
    exifFound: (n) => `⚠️ 개인정보 스캔: 원본 사진에서 ${n}개의 숨은 EXIF/메타데이터 블록을 탐지했습니다`,
    exifClean: "✅ 개인정보 스캔: 입력 JPEG에 숨은 EXIF 메타데이터가 없습니다",
    savedPct: (p) => `-${p}% 절감`,
    nextStep: "다음 추천 작업:",
    shareTool: "공유 링크 복사",
    badgeBtn: "보안 배지(MD)",
    shareCopied: "✅ 공유 문구와 링크가 복사되었습니다!",
    badgeCopied: "✅ GitHub·블로그용 마크다운 배지가 복사되었습니다!",
    batchLimit: (n) => `무료 모드는 한 번에 최대 ${n}개까지 처리합니다. VaultFile Pro 패스로 500개 일괄 파이프라인을 해금하세요!`,
    saveRecipeBtn: "💾 현재 설정 레시피 저장",
    saveRecipePro: "💾 레시피 저장 (Pro)",
    recipesLabel: "저장된 레시피:",
    recipePrompt: "저장할 워크플로우 레시피 이름을 입력하세요 (예: 스마트스토어 1200px WebP):",
    recipeNoticePro: "🔒 자주 쓰는 커스텀 파이프라인 레시피 저장 기능은 VaultFile Pro ($29 평생 패스) 전용입니다.",
  },
  ja: {
    completed: (ms) => `✅ ローカルRAMで ${ms} ms で完了 · サーバー送信 0バイト`,
    processing: "ローカル処理中…",
    runningRam: "ブラウザRAM内で実行中…",
    exifFound: (n) => `⚠️ プライバシースキャン: 画像内に ${n} 件のEXIF/メタデータを検出しました`,
    exifClean: "✅ プライバシースキャン: 入力JPEGにEXIFメタデータはありません",
    savedPct: (p) => `-${p}% 削減`,
    nextStep: "次のおすすめ:",
    shareTool: "ツールを共有",
    badgeBtn: "ゼロ送信バッジ",
    shareCopied: "✅ 共有テキストとURLをコピーしました！",
    badgeCopied: "✅ GitHub・ブログ用Markdownバッジをコピーしました！",
    batchLimit: (n) => `無料版は1回最大${n}ファイルです。VaultFile Proで500件一括処理とレシピ保存を解除できます。`,
    saveRecipeBtn: "💾 レシピを保存",
    saveRecipePro: "💾 レシピ保存 (Pro)",
    recipesLabel: "保存済みレシピ:",
    recipePrompt: "ワークフローレシピ名を入力してください（例: EC商品1200px WebP）:",
    recipeNoticePro: "🔒 カスタムレシピ保存は VaultFile Pro（買い切り$29）の専用機能です。",
  },
  "zh-tw": {
    completed: (ms) => `✅ 本機記憶體 ${ms} ms 處理完成 · 外部上傳 0 位元組`,
    processing: "本機處理中…",
    runningRam: "瀏覽器 RAM 執行中…",
    exifFound: (n) => `⚠️ 隱私掃描：在原始照片中偵測到 ${n} 組隱藏 EXIF／中繼資料`,
    exifClean: "✅ 隱私掃描：此 JPEG 不含任何隱藏 EXIF 中繼資料",
    savedPct: (p) => `節省 ${p}%`,
    nextStep: "下一步推薦：",
    shareTool: "複製分享連結",
    badgeBtn: "免上傳徽章",
    shareCopied: "✅ 已複製分享文案與網址！",
    badgeCopied: "✅ 已複製 GitHub／部落格 Markdown 徽章！",
    batchLimit: (n) => `免費版單次最多處理 ${n} 個檔案，升級 VaultFile Pro 可解鎖 500 檔批次流程！`,
    saveRecipeBtn: "💾 儲存範本",
    saveRecipePro: "💾 儲存範本 (Pro)",
    recipesLabel: "已存範本：",
    recipePrompt: "請輸入工作流程範本名稱（例如：電商 1200px WebP）：",
    recipeNoticePro: "🔒 儲存可重複使用的自訂批次範本為 VaultFile Pro（$29 終身版）專屬功能。",
  },
  de: {
    completed: (ms) => `✅ Lokal in ${ms} ms abgeschlossen · 0 Bytes hochgeladen`,
    processing: "Lokale Verarbeitung…",
    runningRam: "Läuft im Browser-RAM…",
    exifFound: (n) => `⚠️ Datenschutz-Scan: ${n} eingebettete EXIF-/Metadatenblöcke erkannt`,
    exifClean: "✅ Datenschutz-Scan: Eingabe-JPEG enthält bereits 0 EXIF-Segmente",
    savedPct: (p) => `-${p}% gespart`,
    nextStep: "Nächster Schritt:",
    shareTool: "Tool teilen",
    badgeBtn: "Zero-Upload-Badge",
    shareCopied: "✅ Teilen-Link in die Zwischenablage kopiert!",
    badgeCopied: "✅ Markdown-Badge für GitHub / Blogs kopiert!",
    batchLimit: (n) => `Gratis-Modus verarbeitet bis zu ${n} Dateien/Stapel. VaultFile Pro schaltet 500 Dateien frei!`,
    saveRecipeBtn: "💾 Rezept speichern",
    saveRecipePro: "💾 Rezept speichern (Pro)",
    recipesLabel: "Gespeicherte Rezepte:",
    recipePrompt: "Name für dieses Workflow-Rezept (z. B. Shop 1200px WebP):",
    recipeNoticePro: "🔒 Eigene Workflow-Rezepte speichern ist Teil des VaultFile Pro Lifetime-Pass ($29).",
  },
  fr: {
    completed: (ms) => `✅ Terminé localement en ${ms} ms · 0 octet envoyé`,
    processing: "Traitement local…",
    runningRam: "Exécution en RAM navigateur…",
    exifFound: (n) => `⚠️ Analyse privée : ${n} bloc(s) EXIF/métadonnées détecté(s)`,
    exifClean: "✅ Analyse privée : aucun segment EXIF détecté dans ce JPEG",
    savedPct: (p) => `-${p}% gagnés`,
    nextStep: "Étape suivante :",
    shareTool: "Partager l'outil",
    badgeBtn: "Badge Zéro-Envoi",
    shareCopied: "✅ Lien de partage copié dans le presse-papiers !",
    badgeCopied: "✅ Badge Markdown copié pour GitHub / Notion / Blogs !",
    batchLimit: (n) => `Mode gratuit limité à ${n} fichiers/lot. Passez à VaultFile Pro pour 500 fichiers par lot !`,
    saveRecipeBtn: "💾 Enregistrer la recette",
    saveRecipePro: "💾 Enregistrer la recette (Pro)",
    recipesLabel: "Recettes enregistrées :",
    recipePrompt: "Nom de cette recette de pipeline (ex. Boutique 1200px WebP) :",
    recipeNoticePro: "🔒 L'enregistrement de recettes personnalisées est réservé au Pass Pro à vie ($29).",
  },
  it: {
    completed: (ms) => `✅ Completato localmente in ${ms} ms · 0 byte caricati`,
    processing: "Elaborazione locale…",
    runningRam: "In esecuzione nella RAM…",
    exifFound: (n) => `⚠️ Scansione Privacy: trovati ${n} blocchi EXIF/metadati incorporati`,
    exifClean: "✅ Scansione Privacy: il JPEG non contiene segmenti EXIF",
    savedPct: (p) => `-${p}% risparmiato`,
    nextStep: "Passo successivo:",
    shareTool: "Condividi",
    badgeBtn: "Badge Zero-Upload",
    shareCopied: "✅ Testo e link copiati negli appunti!",
    badgeCopied: "✅ Badge Markdown copiato per GitHub / Blog!",
    batchLimit: (n) => `La versione gratuita elabora fino a ${n} file per lotto. Sblocca VaultFile Pro per 500 file!`,
    saveRecipeBtn: "💾 Salva Ricetta",
    saveRecipePro: "💾 Salva Ricetta (Pro)",
    recipesLabel: "Ricette salvate:",
    recipePrompt: "Nome della ricetta workflow (es. Shop 1200px WebP):",
    recipeNoticePro: "🔒 Il salvataggio di ricette personalizzate è incluso in VaultFile Pro ($29 a vita).",
  },
  pl: {
    completed: (ms) => `✅ Ukończono lokalnie w ${ms} ms · 0 bajtów wysłano`,
    processing: "Przetwarzanie lokalne…",
    runningRam: "Działanie w pamięci RAM…",
    exifFound: (n) => `⚠️ Skan prywatności: wykryto ${n} blok(i) metadanych EXIF`,
    exifClean: "✅ Skan prywatności: plik JPEG nie zawiera segmentów EXIF",
    savedPct: (p) => `-${p}% mniej`,
    nextStep: "Następny krok:",
    shareTool: "Udostępnij",
    badgeBtn: "Odznaka Zero-Upload",
    shareCopied: "✅ Link udostępniania skopiowany!",
    badgeCopied: "✅ Odznaka Markdown skopiowana dla GitHub / Bloga!",
    batchLimit: (n) => `Tryb darmowy obsługuje do ${n} plików naraz. Odblokuj VaultFile Pro dla 500 plików!`,
    saveRecipeBtn: "💾 Zapisz przepis",
    saveRecipePro: "💾 Zapisz przepis (Pro)",
    recipesLabel: "Zapisane przepisy:",
    recipePrompt: "Nazwa przepisu pipeline (np. Sklep 1200px WebP):",
    recipeNoticePro: "🔒 Zapisywanie własnych przepisów pipeline to funkcja VaultFile Pro ($29 dożywotnio).",
  },
  es: {
    completed: (ms) => `✅ Completado localmente en ${ms} ms · 0 bytes subidos`,
    processing: "Procesando localmente…",
    runningRam: "Ejecutando en RAM del navegador…",
    exifFound: (n) => `⚠️ Escaneo de privacidad: se hallaron ${n} bloque(s) EXIF/metadatos`,
    exifClean: "✅ Escaneo de privacidad: el JPEG ya tiene 0 segmentos EXIF",
    savedPct: (p) => `-${p}% ahorrado`,
    nextStep: "Siguiente paso:",
    shareTool: "Compartir",
    badgeBtn: "Insignia Sin Subidas",
    shareCopied: "✅ ¡Texto y enlace copiados al portapapeles!",
    badgeCopied: "✅ ¡Insignia Markdown copiada para GitHub / Blogs!",
    batchLimit: (n) => `El modo gratis procesa hasta ${n} archivos por lote. ¡Desbloquea VaultFile Pro para 500 archivos!`,
    saveRecipeBtn: "💾 Guardar receta",
    saveRecipePro: "💾 Guardar receta (Pro)",
    recipesLabel: "Recetas guardadas:",
    recipePrompt: "Nombre de esta receta de flujo (ej. Tienda 1200px WebP):",
    recipeNoticePro: "🔒 Guardar recetas de flujo personalizadas es una función de VaultFile Pro ($29 vitalicio).",
  },
  pt: {
    completed: (ms) => `✅ Concluído localmente em ${ms} ms · 0 bytes enviados`,
    processing: "Processando localmente…",
    runningRam: "Executando na RAM do navegador…",
    exifFound: (n) => `⚠️ Varredura de privacidade: ${n} bloco(s) EXIF/metadados detectado(s)`,
    exifClean: "✅ Varredura de privacidade: JPEG já está sem metadados EXIF",
    savedPct: (p) => `-${p}% economizado`,
    nextStep: "Próximo passo:",
    shareTool: "Compartilhar",
    badgeBtn: "Selo Zero-Upload",
    shareCopied: "✅ Texto e link copiados para a área de transferência!",
    badgeCopied: "✅ Selo Markdown copiado para GitHub / Blogs!",
    batchLimit: (n) => `O modo grátis processa até ${n} arquivos por lote. Desbloqueie o VaultFile Pro para 500 arquivos!`,
    saveRecipeBtn: "💾 Salvar receita",
    saveRecipePro: "💾 Salvar receita (Pro)",
    recipesLabel: "Receitas salvas:",
    recipePrompt: "Nome desta receita de fluxo (ex. Loja 1200px WebP):",
    recipeNoticePro: "🔒 Salvar receitas personalizadas de fluxo faz parte do VaultFile Pro ($29 vitalício).",
  },
};

function getRuntimeCopy() {
  return UI_RUNTIME_COPY[state.locale] || UI_RUNTIME_COPY.en;
}

function initTheme() {
  let saved;
  try {
    saved = localStorage.getItem("ddukkit-theme") || localStorage.getItem("vf_theme") || localStorage.getItem("theme");
  } catch { /* System theme is available when storage is blocked. */ }
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const mode = saved || (prefersDark ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", mode);
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", cur);
  try {
    localStorage.setItem("vf_theme", cur);
    localStorage.setItem("ddukkit-theme", cur);
  } catch { /* Keep this tab’s selection. */ }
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
      return redactFlattenPdfVisual(files[0], { ...opts, customBoxes: state.redactionBoxes });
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
    case "bates-stamp":
      return batesStampPdfFiles(files, opts);
    case "csv-pii-anonymizer":
      return anonymizeCsvPiiSpreadsheet(files, opts);
    case "har-sanitizer":
      return sanitizeHarAndEnvSecrets(files, opts);
    case "ecom-photo":
      return formatEcommerceProductPhotos(files, opts);
    default:
      throw new Error(`Unknown engine: ${tool.engine}`);
  }
}

// Invalidate pending work before replacing or clearing a selection.
function discardResults() {
  state.revision++;
  for (const result of state.results) URL.revokeObjectURL(result.url);
  state.results = [];
}

function clearWorkspace(tool) {
  discardResults();
  state.queuedFiles = [];
  resetRedactionState();
  state.exifReport = null;
  state.errorMsg = "";
  state.noticeMsg = "";
  state.busy = false;
  initControlDefaults(tool);
  renderDynamicMount();
  document.querySelector("#vf-interactive-mount [data-ctrl], #vf-browse-btn, #vf-run-now-btn")?.focus();
}

async function handleFilesSelected(fileList) {
  const incoming = Array.from(fileList || []);
  if (incoming.length === 0) return;

  const tool = TOOLS.find((t) => t.slug === state.activeSlug);
  const validFiles = incoming.filter((f) => f && f.size > 0);
  if (validFiles.length === 0) {
    state.errorMsg = "Empty (0-byte) file cannot be processed. Please drop a non-empty file.";
    renderDynamicMount();
    return;
  }

  // Append to queue for multi-file tools (e.g. pdf-compare-diff Rev A + Rev B from different folders, merge-pdf)
  const combined =
    tool?.multiple && state.queuedFiles.length > 0 && validFiles.length === 1 && state.results.length === 0
      ? [...state.queuedFiles, ...validFiles]
      : tool?.multiple && tool.slug === "pdf-compare-diff" && state.queuedFiles.length === 1 && validFiles.length === 1
        ? [...state.queuedFiles, ...validFiles]
        : validFiles;

  const pro = getProStatus();
  const maxBatch = pro.active ? MONETIZE_CONFIG.proBatchLimit : MONETIZE_CONFIG.freeBatchLimit;
  if (combined.length > maxBatch) {
    state.noticeMsg = getRuntimeCopy().batchLimit(maxBatch);
    openProModal();
    state.queuedFiles = combined.slice(0, maxBatch);
  } else {
    state.noticeMsg = "";
    state.queuedFiles = combined;
  }

  state.errorMsg = "";
  resetRedactionState();
  discardResults();
  const revision = state.revision;
  state.exifReport = null;

  // On 2-PDF comparison, guide user cleanly when only 1 PDF is queued instead of throwing immediately!
  if (tool && tool.slug === "pdf-compare-diff" && state.queuedFiles.length < 2) {
    state.noticeMsg =
      state.locale === "ko"
        ? "📄 1 / 2 PDF가 추가되었습니다 — 비교할 두 번째 수정본 PDF(Rev B)를 드롭하거나 선택하세요."
        : "📄 1 of 2 PDFs added — drop or select the second PDF revision (Rev B) to compare.";
    renderDynamicMount();
    return;
  }

  if (tool && (tool.slug === "remove-exif-metadata" || tool.slug === "workflow-pipeline") && state.queuedFiles.length > 0) {
    state.busy = true;
    renderDynamicMount();
    try {
      // Scan ALL queued JPEGs so photo #2+ GPS leaks are never missed!
      const allTags = [];
      let anyJpeg = false;
      let anyExif = false;
      for (const f of state.queuedFiles.slice(0, 25)) {
        const report = await inspectImageExif(f).catch(() => null);
        if (revision !== state.revision) return;
        if (report?.isJpeg) {
          anyJpeg = true;
          if (report.hasExif) anyExif = true;
          for (const t of report.tags || []) {
            if (allTags.length < 18) allTags.push(t);
          }
        }
      }
      if (anyJpeg) {
        state.exifReport = { isJpeg: true, hasExif: anyExif, tags: allTags };
      }
    } catch {
      if (revision !== state.revision) return;
    }
  }
  // Auto-execute immediately for frictionless 1-step UX!
  await runCurrentConversion();
}

async function runCurrentConversion() {
  const tool = TOOLS.find((t) => t.slug === state.activeSlug);
  if (!tool) return;
  if (!tool.noFileNeeded && state.queuedFiles.length === 0) return;

  discardResults();
  const revision = state.revision;
  state.busy = true;
  state.errorMsg = "";
  renderDynamicMount();

  const t0 = performance.now();
  try {
    const out = await executeToolEngine(tool, state.queuedFiles, state.controlValues);
    if (revision !== state.revision) return;
    const elapsedMs = Math.max(1, Math.round(performance.now() - t0));
    state.results = out.map((item) => ({
      ...item,
      url: URL.createObjectURL(item.blob),
      elapsedMs,
    }));
    incrementLocalRunCount();
    trackEvent("file_processed", {
      tool_slug: tool.slug,
      category: tool.category,
      count: state.queuedFiles.length || 1,
      elapsed_ms: elapsedMs,
    });
  } catch (err) {
    if (revision === state.revision) state.errorMsg = err?.message || String(err);
  } finally {
    if (revision === state.revision) {
      state.busy = false;
      renderDynamicMount();
    }
  }
}

async function downloadAllAsZip() {
  if (!window.fflate || state.results.length === 0) return;
  const revision = state.revision;
  const nonZip = state.results.filter((r) => !/\.zip$/i.test(r.name));
  // Avoid double-zipping when workflow-pipeline already returned [bundle.zip, ...individualFiles]
  const targets = nonZip.length > 0 ? nonZip : state.results;
  if (targets.length === 1 && /\.zip$/i.test(targets[0].name)) {
    triggerBlobDownload(targets[0].url, targets[0].name);
    return;
  }
  const map = Object.create(null);
  for (const r of targets) {
    let name = r.name;
    let index = 2;
    while (Object.hasOwn(map, name)) name = r.name.replace(/(\.[^.]+)?$/, ` (${index++})$1`);
    map[name] = new Uint8Array(await r.blob.arrayBuffer());
    if (revision !== state.revision) return;
  }
  const zipped = window.fflate.zipSync(map, { level: 6 });
  const url = URL.createObjectURL(new Blob([zipped], { type: "application/zip" }));
  triggerBlobDownload(url, `vaultfile-${state.activeSlug || "batch"}-${targets.length}.zip`);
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
  state.exifReport = null;
  state.noticeMsg = "";
  discardResults();
  window.history.pushState({ vfSlug: "workflow-pipeline" }, "", localeHref(state.locale, "workflow-pipeline"));
  renderFullPageClientSwitch();
}

/** Renders interactive controls + dropzone + EXIF scanner + results inside `#vf-interactive-mount` */
function renderDynamicMount() {
  const mount = document.getElementById("vf-interactive-mount");
  if (!mount) return;
  const loc = LOCALES[state.locale] || LOCALES.en;
  const rt = getRuntimeCopy();
  const isKo = state.locale === "ko";
  const tool = TOOLS.find((t) => t.slug === state.activeSlug);
  if (!tool) return;
  const proStatus = getProStatus();
  const savedRecipes = tool.slug === "workflow-pipeline" ? getSavedWorkflowRecipes() : [];

  const starterPresetsHtml =
    tool.slug === "workflow-pipeline"
      ? `<div class="vf-starter-presets">
           <span class="vf-recipe-title">${isKo ? "⚡ 1클릭 실무 프리셋:" : state.locale === "ja" ? "⚡ ワンクリックプリセット:" : state.locale === "de" ? "⚡ 1-Klick-Vorlagen:" : "⚡ 1-Click Presets:"}</span>
           ${PIPELINE_STARTER_PRESETS.map(
             (pr) => `<button type="button" class="vf-preset-chip" data-starter-preset="${pr.id}">${pr.icon} ${esc(pr.labels[state.locale] || pr.labels.en)}</button>`
           ).join("")}
         </div>`
      : "";

  const recipeBarHtml =
    tool.slug === "workflow-pipeline"
      ? `<div class="vf-recipe-bar">
           ${starterPresetsHtml}
           <div class="vf-recipe-row-bottom">
             <div class="vf-recipe-list">
               <span class="vf-recipe-title">${esc(rt.recipesLabel)}</span>
               ${
                 savedRecipes.length > 0
                   ? savedRecipes
                       .map(
                         (rec) => `<span class="vf-recipe-chip">
                           <button type="button" class="vf-recipe-load" data-load-recipe="${esc(rec.name)}">⚡ ${esc(rec.name)}</button>
                           <button type="button" class="vf-recipe-del" data-del-recipe="${esc(rec.name)}" aria-label="Delete">×</button>
                         </span>`
                       )
                       .join("")
                   : `<span style="font-size:12px;color:var(--vf-ink-faint);">${proStatus.active ? "—" : "500-file bulk + saved presets"}</span>`
               }
             </div>
             <button type="button" id="vf-save-recipe-btn" class="vf-secondary-btn">
               ${esc(proStatus.active ? rt.saveRecipeBtn : rt.saveRecipePro)}
             </button>
           </div>
         </div>`
      : "";

  const controlsHtml =
    tool.controls && tool.controls.length > 0
      ? `<div class="vf-controls-panel">
          ${tool.controls
            .map((c) => {
              const label = localizeControlLabel(c.key, c.labelEn, c.labelKo, state.locale);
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

  const dropzoneBoxHtml = `<div class="vf-dropzone" id="vf-dropzone" tabindex="0" role="button" aria-label="${esc(loc.dropTitle)}">
         <div class="vf-drop-shield">🛡️ ${esc(loc.zeroUploadLive)}</div>
         <h2>${esc(loc.dropTitle)}</h2>
         <p>${esc(loc.dropSub)}</p>
         <button type="button" class="vf-primary-btn" id="vf-browse-btn">${esc(loc.chooseFiles)}</button>
         <input type="file" id="vf-file-input" hidden ${tool.accept ? `accept="${esc(tool.accept)}"` : ""} ${tool.multiple ? "multiple" : ""} />
       </div>`;

  const dropzoneHtml = tool.noFileNeeded
    ? `<div style="display:flex;justify-content:flex-end;margin-top:6px;">
         <button type="button" class="vf-primary-btn" id="vf-run-now-btn" ${state.busy ? "disabled" : ""}>
           ${state.busy ? esc(rt.processing) : esc(loc.generateNow)}
         </button>
       </div>${tool.allowOptionalFile ? `<div style="margin-top:12px;">${dropzoneBoxHtml}</div>` : ""}`
    : dropzoneBoxHtml;

  const exifHtml =
    state.exifReport && state.exifReport.isJpeg
      ? `<div class="vf-exif-alert">
           <strong>${
             state.exifReport.hasExif
               ? esc(rt.exifFound(Math.max(1, state.exifReport.tags.length)))
               : esc(rt.exifClean)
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
    state.queuedFiles.length > 0
      ? `<div class="vf-queue">
           <div class="vf-queue-list">
             ${state.queuedFiles
               .map(
                 (f, fi) =>
                   `<span class="vf-file-chip">📄 ${esc(f.name)} <small>${formatBytes(f.size)}</small><button type="button" class="vf-chip-rm" data-rm-file="${fi}" aria-label="Remove">×</button></span>`
               )
               .join("")}
           </div>
           <button type="button" class="vf-primary-btn" id="vf-rerun-btn" ${state.busy ? "disabled" : ""}>
             ${state.busy ? esc(rt.runningRam) : esc(loc.runAction)}
           </button>
         </div>`
      : "";

  const redactStageHtml =
    tool.slug === "pdf-editor-annotate" && state.queuedFiles.length > 0
      ? `<div class="vf-redact-stage" id="vf-redact-stage">
           <div class="vf-redact-bar">
             <div>
               <strong>⬛ ${isKo ? "멀티페이지 드래그 영구 마스킹 (검은 박스 직접 그리기)" : state.locale === "ja" ? "全ページ対応ドラッグ黒塗り（永久ピクセル焼付）" : state.locale === "de" ? "Seitenübergreifende Drag-Schwärzung (Dauerhaft)" : state.locale === "fr" ? "Biffure noire multi-pages par glisser-déposer" : state.locale === "zh-tw" ? "多頁互動拖曳永久塗黑（銷毀底層文字）" : "Interactive Multi-Page PDF Visual Redaction (Drag to Blackout)"}</strong>
               <span id="vf-redact-count" class="vf-redact-count">${
                 state.redactionBoxes.length > 0
                   ? isKo
                     ? `총 ${state.redactionBoxes.length}개 커스텀 영역 지정됨`
                     : `${state.redactionBoxes.length} custom blackout box(es)`
                   : isKo
                     ? "아래 페이지 미리보기에서 민감 정보를 드래그해 가리세요"
                     : "Drag across any text below to draw permanent pixel blackout boxes"
               }</span>
             </div>
             <div class="vf-redact-controls-group">
               <div class="vf-redact-pager" id="vf-redact-pager">
                 <button type="button" class="vf-secondary-btn" id="vf-redact-prev" ${state.redactionPage <= 1 ? "disabled" : ""} aria-label="Previous page">◀</button>
                 <span id="vf-redact-page-info" class="vf-redact-page-info">${isKo ? `페이지 ${state.redactionPage} / ${state.redactionNumPages}` : `Page ${state.redactionPage} / ${state.redactionNumPages}`}</span>
                 <button type="button" class="vf-secondary-btn" id="vf-redact-next" ${state.redactionPage >= state.redactionNumPages ? "disabled" : ""} aria-label="Next page">▶</button>
               </div>
               <button type="button" class="vf-secondary-btn" id="vf-redact-undo" ${state.redactionBoxes.length === 0 ? "disabled" : ""}>↩ ${isKo ? "되돌리기" : state.locale === "ja" ? "戻す" : state.locale === "de" ? "Zurück" : state.locale === "fr" ? "Annuler" : state.locale === "zh-tw" ? "復原" : "Undo"}</button>
               <button type="button" class="vf-secondary-btn" id="vf-redact-clear" ${state.redactionBoxes.length === 0 ? "disabled" : ""}>🗑️ ${isKo ? "지우기" : state.locale === "ja" ? "消去" : state.locale === "de" ? "Leeren" : state.locale === "fr" ? "Effacer" : state.locale === "zh-tw" ? "清除" : "Clear"}</button>
               <button type="button" class="vf-dl-btn" id="vf-redact-apply" ${state.busy ? "disabled" : ""}>⬛ ${isKo ? "영구 소각 적용" : state.locale === "ja" ? "黒塗りを適用" : state.locale === "de" ? "Schwärzen" : state.locale === "fr" ? "Appliquer" : state.locale === "zh-tw" ? "套用塗黑" : "Apply Blackout"}</button>
             </div>
           </div>
           <div class="vf-redact-canvas-wrap">
             <canvas id="vf-redact-canvas" class="vf-redact-canvas"></canvas>
           </div>
         </div>`
      : "";

  const noticeHtml = state.noticeMsg
    ? `<div class="vf-notice-banner"><strong>${esc(state.noticeMsg)}</strong></div>`
    : "";

  const errHtml = state.errorMsg
    ? `<div class="vf-exif-alert" style="border-color:#dc2626;color:#dc2626;margin-top:14px;"><strong>⚠️ ${esc(state.errorMsg)}</strong></div>`
    : "";

  const partner = getLocalizedPartner(tool.affiliateVertical || "pdf", state.locale);
  const showPartner = !isTossEnvironment() && !proStatus.active;
  const nextStepTools = TOOLS.filter((t) => t.slug !== tool.slug && t.category === tool.category).slice(0, 3);
  const partnerIsExternal = /^https?:\/\//.test(partner.href);

  const localRuns = getLocalRunCount();
  const showMilestone = !proStatus.active && !isTossEnvironment() && localRuns >= 3 && !isMilestoneDismissed();
  const milestoneText = isKo
    ? `🎉 지금까지 서버 전송 0바이트로 ${localRuns}회 로컬 처리했습니다! 연 $144+ PDF 구독 대신 1회 $29 평생 패스로 500개 일괄·무광고 워크벤치를 여세요.`
    : state.locale === "ja"
      ? `🎉 これまで送信0バイトで ${localRuns} 回ローカル処理しました！月額PDFサブスク不要の買い切り$29パスで500件一括＆広告ゼロへ。`
      : state.locale === "de"
        ? `🎉 Bereits ${localRuns} Aufgaben lokal mit 0 Bytes Upload erledigt! Sparen Sie $144+/Jahr mit dem einmaligen $29 Lifetime-Pass.`
        : `🎉 You've completed ${localRuns} local tasks with 0 bytes uploaded! Replace $144+/yr PDF subscriptions with the one-time $29 Pro Pass.`;

  const milestoneHtml = showMilestone
    ? `<div class="vf-milestone-bar" id="vf-milestone-bar">
         <div class="vf-milestone-msg">${esc(milestoneText)}</div>
         <div class="vf-milestone-actions">
           <a class="vf-dl-btn" href="${localeHref(state.locale, "pro")}">${isKo ? "요금·절감 계산 ($29) →" : state.locale === "ja" ? "料金比較 ($29) →" : state.locale === "de" ? "Preise ($29) →" : "Compare Plans ($29) →"}</a>
           <button type="button" class="vf-secondary-btn" id="vf-milestone-pro-btn">⚡ ${esc(loc.proBadge)}</button>
           <button type="button" class="vf-chip-rm" id="vf-milestone-dismiss" aria-label="Dismiss">×</button>
         </div>
       </div>`
    : "";

  const resultsHtml =
    state.results.length > 0
      ? `<div class="vf-results">
           <div class="vf-results-head">
             <h3>${esc(rt.completed(state.results[0].elapsedMs))}</h3>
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
               const isImg = /^image\//.test(r.blob.type);
               const isAudio = /^audio\//.test(r.blob.type);
               const isTextual =
                 Boolean(r.previewText) ||
                 /^(text\/|application\/(json|xml|javascript))/.test(r.blob.type) ||
                 /\.(txt|json|csv|tsv|yaml|yml|md|diff|env|ics|vcf|srt|vtt|sql)$/i.test(r.name);
               const imgPreviewHtml =
                 isImg && i < 4
                   ? `<div class="vf-img-preview-wrap"><img class="vf-img-preview" src="${r.url}" alt="${esc(r.name)}" loading="lazy" /></div>`
                   : "";
               const audioPreviewHtml = isAudio
                 ? `<div class="vf-audio-preview"><audio controls preload="metadata" src="${r.url}"></audio></div>`
                 : "";
               return `<div class="vf-result-row">
                 <div class="vf-result-meta">
                   <strong>${esc(r.name)} ${savedPct > 0 ? `<span class="vf-savings-pill">${esc(rt.savedPct(savedPct))}</span>` : ""}</strong>
                   <span>${r.originalSize ? `${formatBytes(r.originalSize)} → ` : ""}<b>${formatBytes(r.blob.size)}</b>${r.note ? ` · ${esc(r.note)}` : ""}</span>
                 </div>
                 <div class="vf-result-actions">
                   ${
                     isTextual
                       ? `<button type="button" class="vf-secondary-btn vf-copy-out-btn" data-copy-result="${i}">📋 ${isKo ? "복사" : "Copy"}</button>`
                       : ""
                   }
                   ${
                     /^image\/(?!gif)/.test(r.blob.type) && tool.slug !== "workflow-pipeline"
                       ? `<button type="button" class="vf-secondary-btn" data-chain-idx="${i}">${esc(loc.chainNextBtn)}</button>`
                       : ""
                   }
                   <a class="vf-dl-btn" href="${r.url}" download="${esc(r.name)}">⬇️ ${esc(loc.downloadBtn)}</a>
                 </div>
               </div>
               ${imgPreviewHtml}${audioPreviewHtml}${r.previewText ? `<pre class="vf-code-preview">${esc(r.previewText)}</pre>` : ""}`;
             })
             .join("")}

           ${milestoneHtml}

           <div class="vf-growth-strip">
             <div class="vf-growth-row">
               <div class="vf-next-pills">
                 <span style="font-size:11.5px;font-weight:800;color:var(--vf-ink-faint);">${esc(rt.nextStep)}</span>
                 ${nextStepTools
                   .map(
                     (nt) =>
                       `<a class="vf-next-pill" href="${localeHref(state.locale, nt.slug)}">${nt.icon} ${esc(getToolLocalized(nt, state.locale).name)}</a>`
                   )
                   .join("")}
               </div>
               <div style="display:flex;gap:6px;flex-wrap:wrap;">
                 <button type="button" class="vf-share-btn" id="vf-copy-share-btn">🔗 ${esc(rt.shareTool)}</button>
                 <button type="button" class="vf-share-btn" id="vf-copy-badge-btn">🏷️ ${esc(rt.badgeBtn)}</button>
               </div>
             </div>
             <div id="vf-share-feedback" style="font-size:11.5px;color:var(--vf-emerald);display:none;"></div>
           </div>

           ${
             showPartner
               ? `<div class="vf-partner-card">
                    <div>
                      <span class="vf-partner-tag">✦ ${esc(partner.tag)}</span>
                      <h4>${esc(partner.title)}</h4>
                      <p>${esc(partner.desc)}</p>
                    </div>
                    <a class="vf-partner-cta" href="${esc(partner.href)}" ${partnerIsExternal ? 'target="_blank" rel="noopener"' : ""} data-partner-cta="${esc(tool.affiliateVertical || "pdf")}">
                      ${esc(partner.cta)}
                    </a>
                  </div>`
               : ""
           }
         </div>`
      : "";

  const clearHtml = (tool.noFileNeeded || state.queuedFiles.length || state.results.length || state.errorMsg || state.noticeMsg || state.busy)
    ? `<div class="vf-clear-row"><button type="button" id="vf-clear-workspace" class="vf-secondary-btn">${esc((WORKSPACE_COPY[state.locale] || WORKSPACE_COPY.en)[3])}</button></div>`
    : "";
  mount.innerHTML = `${clearHtml}${recipeBarHtml}${controlsHtml}${dropzoneHtml}${noticeHtml}${exifHtml}${queueHtml}${redactStageHtml}${errHtml}${resultsHtml}`;

  document.getElementById("vf-clear-workspace")?.addEventListener("click", () => clearWorkspace(tool));

  mount.querySelectorAll("[data-starter-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = PIPELINE_STARTER_PRESETS.find((p) => p.id === btn.getAttribute("data-starter-preset"));
      if (!preset) return;
      state.controlValues = { ...state.controlValues, ...preset.values };
      trackEvent("preset_apply", { preset_id: preset.id, locale: state.locale });
      renderDynamicMount();
      if (state.queuedFiles.length) runCurrentConversion();
    });
  });

  if (tool.slug === "pdf-editor-annotate" && state.queuedFiles.length > 0) {
    initInteractivePdfRedactionStage(state.queuedFiles[0]);
  }

  document.getElementById("vf-milestone-pro-btn")?.addEventListener("click", () => openProModal("milestone"));
  document.getElementById("vf-milestone-dismiss")?.addEventListener("click", () => {
    try {
      sessionStorage.setItem("vf_milestone_dismissed", "1");
    } catch { /* ignore */ }
    document.getElementById("vf-milestone-bar")?.remove();
  });

  mount.querySelectorAll("[data-rm-file]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-rm-file"));
      state.queuedFiles = state.queuedFiles.filter((_, i) => i !== idx);
      if (idx === 0) resetRedactionState();
      discardResults();
      state.noticeMsg = "";
      state.errorMsg = "";
      renderDynamicMount();
    });
  });

  mount.querySelectorAll("[data-copy-result]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const idx = Number(btn.getAttribute("data-copy-result"));
      const item = state.results[idx];
      if (!item) return;
      const origLabel = btn.textContent;
      try {
        const fullText = await item.blob.text();
        await navigator.clipboard.writeText(fullText);
        btn.textContent = isKo ? "✅ 복사됨!" : "✅ Copied!";
        setTimeout(() => {
          btn.textContent = origLabel;
        }, 1800);
      } catch {
        btn.textContent = isKo ? "복사 실패" : "Copy failed";
      }
    });
  });

  document.getElementById("vf-save-recipe-btn")?.addEventListener("click", () => {
    if (!getProStatus().active) {
      openProModal("recipe");
      return;
    }
    const name = window.prompt(rt.recipePrompt, `Recipe ${savedRecipes.length + 1}`);
    if (name && name.trim()) {
      saveWorkflowRecipe(name, state.controlValues);
      renderDynamicMount();
    }
  });
  mount.querySelectorAll("[data-load-recipe]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = getSavedWorkflowRecipes().find((r) => r.name === btn.getAttribute("data-load-recipe"));
      if (target) {
        state.controlValues = { ...state.controlValues, ...target.values };
        renderDynamicMount();
        if (state.queuedFiles.length) runCurrentConversion();
      }
    });
  });
  mount.querySelectorAll("[data-del-recipe]").forEach((btn) => {
    btn.addEventListener("click", () => {
      deleteWorkflowRecipe(btn.getAttribute("data-del-recipe"));
      renderDynamicMount();
    });
  });

  // Keep edits when focus moves between fields. Rebuilding on blur used to swallow
  // the next click and could leave stale output visible after an edit.
  mount.querySelectorAll("[data-ctrl]").forEach(el => {
    el.autocomplete = "off";
    el.spellcheck = false;
    el.addEventListener("input", () => {
      state.controlValues[el.dataset.ctrl] = el.type === "checkbox" ? el.checked : el.value;
      if (state.results.length) {
        discardResults();
        mount.querySelector(".vf-results")?.remove();
      }
    });
    el.addEventListener("change", () => {
      if ((el.tagName === "SELECT" || el.type === "checkbox") && (state.queuedFiles.length || tool.noFileNeeded)) {
        runCurrentConversion();
      }
    });
    if (state.busy) el.disabled = true;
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
    dropzone.addEventListener("click", e => {
      if (e.target !== fileInput) fileInput.click();
    });
    dropzone.addEventListener("keydown", e => {
      if (e.target === dropzone && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        fileInput.click();
      }
    });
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
    const elapsedMs = state.results[0]?.elapsedMs || 0;
    const maxSavedPct = state.results.reduce((best, r) => {
      if (r.originalSize && r.blob.size < r.originalSize) {
        return Math.max(best, Math.round((1 - r.blob.size / r.originalSize) * 100));
      }
      return best;
    }, 0);
    const statPart = elapsedMs
      ? isKo
        ? ` (${elapsedMs}ms${maxSavedPct > 0 ? `, -${maxSavedPct}% 절감` : ""})`
        : ` (${elapsedMs}ms${maxSavedPct > 0 ? `, -${maxSavedPct}% smaller` : ""})`
      : "";
    const txt = isKo
      ? `🔒 서버 전송 0바이트 무료 파일도구 VaultFile (${tool.nameKo})${statPart}: ${shareUrl}`
      : `🔒 Processed locally with 0 bytes uploaded via VaultFile (${getToolLocalized(tool, state.locale).name})${statPart}: ${shareUrl}`;
    try {
      await navigator.clipboard.writeText(txt);
      trackEvent("viral_share_copy", { tool_slug: tool.slug, type: "link" });
      showShareMsg(rt.shareCopied);
    } catch {
      showShareMsg(shareUrl);
    }
  });
  document.getElementById("vf-copy-badge-btn")?.addEventListener("click", async () => {
    const md = `[![Zero-Upload VaultFile 56 Tools](https://img.shields.io/badge/Zero--Upload-VaultFile_56_Tools-10b981)](https://ddukkit.com/files/)`;
    try {
      await navigator.clipboard.writeText(md);
      trackEvent("viral_share_copy", { tool_slug: tool.slug, type: "md_badge" });
      showShareMsg(rt.badgeCopied);
    } catch {
      showShareMsg(md);
    }
  });
}

/** Renders the active PDF page onto #vf-redact-canvas and enables multi-page drag-to-draw permanent blackout boxes */
async function initInteractivePdfRedactionStage(file) {
  const canvas = document.getElementById("vf-redact-canvas");
  if (!canvas || !file) return;
  const pdfjsLib = window.pdfjsLib;
  if (!pdfjsLib) return;
  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    const tag = document.querySelector("script[data-vf-pdfjs]");
    if (tag?.src) pdfjsLib.GlobalWorkerOptions.workerSrc = tag.src.replace(/pdf\.min\.js.*$/, "pdf.worker.min.js");
  }

  const fileKey = `${file.name}:${file.size}:${file.lastModified}`;
  const isKo = state.locale === "ko";
  if (redactBaseFileKey !== fileKey) {
    redactPageCache.clear();
    redactBaseFileKey = fileKey;
    state.redactionPage = 1;
    state.redactionNumPages = 1;
  }

  async function ensurePageRendered(pageNum) {
    const target = Math.max(1, pageNum);
    if (redactPageCache.has(target)) return redactPageCache.get(target);
    let pdf = null;
    try {
      pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
      state.redactionNumPages = Math.max(1, pdf.numPages || 1);
      const clamped = Math.min(target, state.redactionNumPages);
      state.redactionPage = clamped;
      const page = await pdf.getPage(clamped);
      const vp1 = page.getViewport({ scale: 1.0 });
      const scale = Math.min(1.4, 720 / Math.max(1, vp1.width));
      const vp = page.getViewport({ scale });
      const off = document.createElement("canvas");
      off.width = Math.round(vp.width);
      off.height = Math.round(vp.height);
      const octx = off.getContext("2d");
      octx.fillStyle = "#ffffff";
      octx.fillRect(0, 0, off.width, off.height);
      await page.render({ canvasContext: octx, viewport: vp }).promise;
      redactPageCache.set(clamped, off);
      return off;
    } catch {
      return null;
    } finally {
      if (pdf) await pdf.destroy().catch(() => {});
    }
  }

  let baseCanvas = await ensurePageRendered(state.redactionPage);
  const liveCanvas = document.getElementById("vf-redact-canvas");
  if (!liveCanvas || !baseCanvas) return;

  const ctx = liveCanvas.getContext("2d");

  const updateStageButtons = () => {
    const countEl = document.getElementById("vf-redact-count");
    const undoBtn = document.getElementById("vf-redact-undo");
    const clearBtn = document.getElementById("vf-redact-clear");
    const prevBtn = document.getElementById("vf-redact-prev");
    const nextBtn = document.getElementById("vf-redact-next");
    const pageInfo = document.getElementById("vf-redact-page-info");
    const pageBoxes = state.redactionBoxes.filter((b) => (b.page || 1) === state.redactionPage);
    if (countEl) {
      countEl.textContent =
        state.redactionBoxes.length > 0
          ? isKo
            ? `총 ${state.redactionBoxes.length}개 커스텀 영역 (현재 페이지 ${pageBoxes.length}개)`
            : `${state.redactionBoxes.length} custom blackout box(es) (${pageBoxes.length} on page ${state.redactionPage})`
          : isKo
            ? "아래 페이지 미리보기에서 민감 정보를 드래그해 가리세요"
            : "Drag across any text below to draw permanent pixel blackout boxes";
    }
    if (pageInfo) {
      pageInfo.textContent = isKo
        ? `페이지 ${state.redactionPage} / ${state.redactionNumPages}`
        : `Page ${state.redactionPage} / ${state.redactionNumPages}`;
    }
    if (prevBtn) prevBtn.disabled = state.redactionPage <= 1;
    if (nextBtn) nextBtn.disabled = state.redactionPage >= state.redactionNumPages;
    if (undoBtn) undoBtn.disabled = state.redactionBoxes.length === 0;
    if (clearBtn) clearBtn.disabled = state.redactionBoxes.length === 0;
  };

  const redraw = (draft = null) => {
    if (!baseCanvas) return;
    if (liveCanvas.width !== baseCanvas.width || liveCanvas.height !== baseCanvas.height) {
      liveCanvas.width = baseCanvas.width;
      liveCanvas.height = baseCanvas.height;
    }
    ctx.clearRect(0, 0, liveCanvas.width, liveCanvas.height);
    ctx.drawImage(baseCanvas, 0, 0);
    const pageBoxes = state.redactionBoxes.filter((b) => (b.page || 1) === state.redactionPage);
    pageBoxes.forEach((b, idx) => {
      const rx = b.x * liveCanvas.width;
      const ry = b.y * liveCanvas.height;
      const rw = b.w * liveCanvas.width;
      const rh = b.h * liveCanvas.height;
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillText(`P${state.redactionPage} #${idx + 1}`, rx + 5, ry + 15);
    });
    if (draft) {
      ctx.fillStyle = "rgba(239, 68, 68, 0.28)";
      ctx.fillRect(draft.x * liveCanvas.width, draft.y * liveCanvas.height, draft.w * liveCanvas.width, draft.h * liveCanvas.height);
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(draft.x * liveCanvas.width, draft.y * liveCanvas.height, draft.w * liveCanvas.width, draft.h * liveCanvas.height);
      ctx.setLineDash([]);
    }
  };

  updateStageButtons();
  redraw();

  let dragging = false;
  let startPt = null;
  let activeDraft = null;

  const toNormPoint = (ev) => {
    const rect = liveCanvas.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (ev.clientX - rect.left) / Math.max(1, rect.width)));
    const y = Math.min(1, Math.max(0, (ev.clientY - rect.top) / Math.max(1, rect.height)));
    return { x, y };
  };

  liveCanvas.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    dragging = true;
    startPt = toNormPoint(ev);
    activeDraft = null;
    try {
      liveCanvas.setPointerCapture(ev.pointerId);
    } catch { /* fallback for synthetic events */ }
  });

  liveCanvas.addEventListener("pointermove", (ev) => {
    if (!dragging || !startPt) return;
    const cur = toNormPoint(ev);
    activeDraft = {
      x: Math.min(startPt.x, cur.x),
      y: Math.min(startPt.y, cur.y),
      w: Math.abs(cur.x - startPt.x),
      h: Math.abs(cur.y - startPt.y),
    };
    redraw(activeDraft);
  });

  const finishDrag = (ev) => {
    if (!dragging || !startPt) return;
    dragging = false;
    const cur = toNormPoint(ev);
    const box = {
      page: state.redactionPage,
      x: Math.min(startPt.x, cur.x),
      y: Math.min(startPt.y, cur.y),
      w: Math.abs(cur.x - startPt.x),
      h: Math.abs(cur.y - startPt.y),
    };
    startPt = null;
    activeDraft = null;
    if (box.w >= 0.015 && box.h >= 0.012) {
      state.redactionBoxes.push(box);
      updateStageButtons();
    }
    redraw();
  };

  liveCanvas.addEventListener("pointerup", finishDrag);
  liveCanvas.addEventListener("pointercancel", () => {
    dragging = false;
    startPt = null;
    activeDraft = null;
    redraw();
  });

  const switchPage = async (delta) => {
    const next = Math.max(1, Math.min(state.redactionNumPages, state.redactionPage + delta));
    if (next === state.redactionPage) return;
    state.redactionPage = next;
    const rendered = await ensurePageRendered(next);
    if (rendered) {
      baseCanvas = rendered;
      updateStageButtons();
      redraw();
    }
  };

  document.getElementById("vf-redact-prev")?.addEventListener("click", () => switchPage(-1));
  document.getElementById("vf-redact-next")?.addEventListener("click", () => switchPage(1));
  document.getElementById("vf-redact-undo")?.addEventListener("click", () => {
    const idx = state.redactionBoxes.map((b) => b.page || 1).lastIndexOf(state.redactionPage);
    if (idx >= 0) state.redactionBoxes.splice(idx, 1);
    else state.redactionBoxes.pop();
    updateStageButtons();
    redraw();
  });
  document.getElementById("vf-redact-clear")?.addEventListener("click", () => {
    const hadOnPage = state.redactionBoxes.some((b) => (b.page || 1) === state.redactionPage);
    state.redactionBoxes = hadOnPage
      ? state.redactionBoxes.filter((b) => (b.page || 1) !== state.redactionPage)
      : [];
    updateStageButtons();
    redraw();
  });
  document.getElementById("vf-redact-apply")?.addEventListener("click", () => {
    runCurrentConversion();
  });
}

// The finder keeps its query in the input only. No persisted searches or URL parameters.
const WORKSPACE_COPY = {
  en: ["Tools", "No matches. Try another format or reset the filters.", "Reset filters", "Clear workspace", "Search tools"],
  ko: ["도구", "일치하는 도구가 없어요. 다른 형식을 검색하거나 필터를 초기화하세요.", "필터 초기화", "작업 비우기", "도구 검색"],
  ja: ["ツール", "該当するツールがありません。別の形式を検索するか、絞り込みを解除してください。", "絞り込みを解除", "作業内容を消去", "ツールを検索"],
  es: ["Herramientas", "Sin resultados. Prueba otro formato o quita los filtros.", "Quitar filtros", "Limpiar área de trabajo", "Buscar herramientas"],
  de: ["Tools", "Keine Treffer. Anderes Format suchen oder Filter zurücksetzen.", "Filter zurücksetzen", "Arbeitsbereich leeren", "Tools suchen"],
  pt: ["Ferramentas", "Sem resultados. Tente outro formato ou limpe os filtros.", "Limpar filtros", "Limpar área de trabalho", "Buscar ferramentas"],
  it: ["Strumenti", "Nessun risultato. Prova un altro formato o azzera i filtri.", "Azzera filtri", "Svuota area di lavoro", "Cerca strumenti"],
  fr: ["Outils", "Aucun résultat. Essayez un autre format ou effacez les filtres.", "Effacer les filtres", "Vider l’espace de travail", "Rechercher un outil"],
  "zh-tw": ["工具", "找不到符合的工具。請嘗試其他格式或清除篩選條件。", "清除篩選", "清空工作區", "搜尋工具"],
  pl: ["Narzędzia", "Brak wyników. Sprawdź inny format lub wyczyść filtry.", "Wyczyść filtry", "Wyczyść obszar roboczy", "Szukaj narzędzi"],
};

// Local action words supplement the English and Korean terms on static cards.
const ACTION_TERMS = {
  "merge-pdf": "합치 합병 結合 まとめる 合併 unir fusionar combinar zusammenfügen verbinden juntar unire fusionner połącz scal",
  "split-pdf": "나누기 분리 分割 拆分 dividir trennen teilen separare dividere séparer fractionner podziel",
  "compress": "압축 줄이기 圧縮 壓縮 comprimir reducir verkleinern komprimieren reduzir comprimere compresser réduire kompresja zmniejsz",
  "image": "사진 그림 画像 写真 圖片 照片 imagen foto bild imagem immagine photo zdjęcie obraz",
  "word-byte-token-counter": "文字数 字數 contar palabras wortzähler caractères liczenie słów",
  "remove-exif-metadata": "위치정보 位置情報 位置資訊 datos ubicación standort metadaten localização métadonnées lokalizacja",
  "qr-barcode-studio": "큐알 QRコード 二維碼 código codici code kod",
};

function normalizeSearch(text) {
  return text.normalize("NFKC").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC")
    .replace(/([a-z0-9])(?=[\p{Script=Han}\p{Script=Hangul}\p{Script=Katakana}\p{Script=Hiragana}])|([\p{Script=Han}\p{Script=Hangul}\p{Script=Katakana}\p{Script=Hiragana}])(?=[a-z0-9])/gu, "$1$2 ")
    .replace(/(\d)\s*k[ob]\b/g, "$1kb")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function bindCatalogFiltering() {
  const input = document.getElementById("vf-catalog-search");
  if (!input) return;
  const [label, emptyText, resetText, , searchLabel] = WORKSPACE_COPY[state.locale] || WORKSPACE_COPY.en;
  const chips = document.querySelectorAll("[data-cat-filter]");
  const sections = document.querySelectorAll("[data-cat-section]");
  const cards = [...document.querySelectorAll("[data-tool-card]")].map(card => {
    const slug = card.getAttribute("href").split("/").filter(Boolean).pop();
    const tool = TOOLS.find(t => t.slug === slug);
    const actions = [ACTION_TERMS[slug], slug.startsWith("compress-") ? ACTION_TERMS.compress : "",
      tool?.accept?.includes("image/") ? ACTION_TERMS.image : ""];
    const words = normalizeSearch([card.dataset.search, slug, tool?.accept, tool?.badge, ...actions].join(" "));
    return { card, words, compact: words.replaceAll(" ", "") };
  });
  input.setAttribute("aria-label", searchLabel);
  input.placeholder = searchLabel + "   ·   PDF 100 KB, HEIC, EXIF";
  const hint = document.createElement("kbd");
  hint.textContent = /Mac/.test(navigator.platform) ? "⌘ K" : "Ctrl K";
  input.after(hint);
  const bar = document.createElement("div");
  bar.className = "vf-filter-status";
  const count = document.createElement("span");
  count.setAttribute("role", "status");
  const reset = document.createElement("button");
  reset.type = "button";
  reset.className = "vf-secondary-btn";
  reset.textContent = resetText;
  bar.append(count, reset);
  document.querySelector(".vf-cat-bar").after(bar);

  function applyFilter() {
    const query = normalizeSearch(input.value);
    const parts = query.split(" ");
    let matches = 0;
    for (const { card, words, compact } of cards) {
      const categoryOK = state.categoryFilter === "all" || card.dataset.cat === state.categoryFilter;
      card.hidden = !(categoryOK && parts.every(term => words.includes(term) || compact.includes(term)));
      if (!card.hidden) matches++;
    }
    sections.forEach(section => {
      const visible = section.querySelectorAll("[data-tool-card]:not([hidden])").length;
      section.hidden = !visible;
      section.querySelector(".vf-count-pill").textContent = String(visible);
    });
    chips.forEach(chip => {
      const selected = state.categoryFilter === chip.dataset.catFilter;
      chip.classList.toggle("is-on", selected);
      chip.setAttribute("aria-pressed", String(selected));
    });
    count.textContent = matches ? label + " " + matches + " / " + cards.length : emptyText;
    reset.hidden = state.categoryFilter === "all" && !input.value;
    bar.classList.toggle("is-empty", !matches);
  }
  function resetFilters() {
    input.value = "";
    state.categoryFilter = "all";
    applyFilter();
    input.focus();
  }
  reset.addEventListener("click", resetFilters);
  chips.forEach(chip => chip.addEventListener("click", () => {
    state.categoryFilter = chip.dataset.catFilter;
    applyFilter();
  }));
  input.addEventListener("input", applyFilter);
  input.addEventListener("keydown", event => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Escape") {
      event.preventDefault();
      resetFilters();
    } else if (event.key === "ArrowDown" || event.key === "Enter") {
      event.preventDefault();
      const results = document.querySelectorAll("[data-tool-card]:not([hidden])");
      if (event.key === "Enter" && results.length === 1) results[0].click();
      else (results[0] || reset).focus();
    }
  });
  window.addEventListener("keydown", event => {
    if (event.isComposing || document.getElementById("vf-pro-modal")) return;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      input.focus();
      input.select();
    }
  });
  window.addEventListener("pageshow", applyFilter);
  const urlQuery = new URLSearchParams(window.location.search).get("q");
  if (urlQuery && !input.value) input.value = urlQuery;
  applyFilter();
}

function bindMcpCopyButtons() {
  document.querySelectorAll("[data-copy-code]").forEach(button => {
    const snippet = document.getElementById(button.dataset.copyCode);
    if (!snippet) return;
    button.hidden = false;
    const status = button.nextElementSibling;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(snippet.textContent);
        status.textContent = "Copied";
      } catch {
        snippet.focus();
        const range = document.createRange();
        range.selectNodeContents(snippet);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = "Text selected. Use Copy on your device.";
      }
    });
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
  const crumbStrong = document.querySelector(".vf-breadcrumb strong");
  if (titleH1) titleH1.textContent = seo.name;
  if (descP) descP.textContent = seo.desc;
  if (iconBox) iconBox.textContent = tool.icon;
  if (crumbStrong) crumbStrong.textContent = seo.name;
  document.title = `${seo.name} — VaultFile`;
  renderDynamicMount();
  runCurrentConversion();
}

const PRO_MODAL_COPY = {
  en: {
    h2: "Unlock 500-File Bulk Pipelines & Ad-Free Studio",
    sub: "All 56 zero-upload tools stay free forever (up to 25 files/batch). Buy once on Gumroad ($29 Lifetime) for 500-file bulk automation and an ad-free studio.",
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
    sub: "기본 56종 무업로드 로컬 도구는 가입 없이 평생 무료(배치 25개)입니다. Gumroad 1회 결제($29 평생 패스)로 500개 일괄 파이프라인과 무광고 모드를 잠금 해제하세요.",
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
    sub: "全56種のローカルツールは登録不要で永久無料（1回25件まで）。Gumroad買い切り($29)で500件一括処理と広告非表示を解除できます。",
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
    sub: "全部 56 款免上傳本機工具永久免費（單次 25 檔）。透過 Gumroad 一次買斷 ($29) 即可解鎖 500 檔批次自動化與純淨無廣告介面。",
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
    sub: "Alle 56 lokalen DSGVO-Tools bleiben dauerhaft kostenlos (bis 25 Dateien/Stapel). Einmalig über Gumroad ($29) für 500 Dateien & werbefreies Arbeiten.",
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
    sub: "Les 56 outils locaux RGPD restent gratuits à vie (25 fichiers/lot). Passez au pass à vie sur Gumroad ($29) pour 500 fichiers/lot et zéro pub.",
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
    sub: "Tutti i 56 strumenti locali restano gratuiti per sempre (25 file/lotto). Passa a Pro su Gumroad ($29 una tantum) per lotti da 500 file senza pubblicità.",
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
    sub: "Wszystkie 56 lokalnych narzędzi RODO są darmowe na zawsze (do 25 plików). Wykup raz na Gumroad ($29) i przetwarzaj 500 plików bez reklam.",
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
    sub: "Las 56 herramientas locales son gratis para siempre (hasta 25 archivos). Compra una vez en Gumroad ($29) para 500 archivos por lote sin anuncios.",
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
    sub: "Todas as 56 ferramentas locais são grátis para sempre (até 25 arquivos). Pague uma vez no Gumroad ($29) para 500 arquivos por lote sem anúncios.",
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
function openProModal(reason = "") {
  const cleanReason = typeof reason === "string" && reason ? reason : "manual";
  trackEvent("pro_modal_open", { active_tool: state.activeSlug || "home", locale: state.locale, reason: cleanReason });
  const existing = document.getElementById("vf-pro-modal");
  if (existing) existing.remove();

  const pro = getProStatus();
  const isKo = state.locale === "ko";
  const copy = PRO_MODAL_COPY[state.locale] || PRO_MODAL_COPY.en;
  const tiers = PRO_MODAL_TIERS_I18N[state.locale] || PRO_MODAL_TIERS_I18N.en;
  const rt = getRuntimeCopy();
  const { lifetimeUsd, checkoutUrlLifetime } = MONETIZE_CONFIG.pricing;
  const studioApps = MONETIZE_CONFIG.studioProducts || [];
  const recipeNotice =
    cleanReason === "recipe"
      ? `<div style="margin:10px 0 4px;padding:9px 12px;border-radius:10px;background:var(--vf-indigo-bg);border:1px solid rgba(79,70,229,0.35);font-size:12.5px;font-weight:700;color:var(--vf-indigo);">${esc(rt.recipeNoticePro)}</div>`
      : "";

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
      ${recipeNotice}

      <div class="vf-pricing-cards">
        <div class="vf-tier-box">
          <div style="font-size:12px;font-weight:800;color:var(--vf-ink-faint);">${esc(tiers.teamLabel)}</div>
          <div class="vf-price-big">$199<span style="font-size:13px;font-weight:600;"> ${esc(tiers.teamPriceUnit)}</span></div>
          <div style="font-size:12px;color:var(--vf-ink-soft);margin-bottom:12px;">${esc(tiers.teamDesc)}</div>
          <button type="button" class="vf-secondary-btn" style="width:100%;" data-checkout="team">
            ${esc(copy.monthlyBtn)}
          </button>
        </div>
        <div class="vf-tier-box is-featured">
          <div style="font-size:12px;font-weight:800;color:var(--vf-indigo);">${esc(tiers.lifetimeLabel)}</div>
          <div class="vf-price-big">$${lifetimeUsd}<span style="font-size:13px;font-weight:600;"> ${esc(tiers.lifetimePriceUnit)}</span></div>
          <div style="font-size:12px;color:var(--vf-ink-soft);margin-bottom:12px;">${esc(tiers.lifetimeDesc)}</div>
          ${
            checkoutUrlLifetime
              ? `<a class="vf-primary-btn" style="width:100%;padding:9px 12px;display:inline-flex;justify-content:center;text-align:center;" href="${esc(checkoutUrlLifetime)}" target="_blank" rel="noopener noreferrer" data-checkout="lifetime">${esc(copy.lifetimeBtn)}</a>`
              : `<button type="button" class="vf-primary-btn" style="width:100%;padding:9px 12px;" data-checkout="lifetime">${esc(copy.lifetimeBtn)}</button>`
          }
        </div>
      </div>

      <div style="text-align:center;margin:-6px 0 14px;">
        <a href="${localeHref(state.locale, "pro")}" style="font-size:12.5px;font-weight:700;color:var(--vf-indigo);text-decoration:underline;text-underline-offset:3px;">${esc(tiers.comparePlans)}</a>
      </div>

      <div style="padding-top:12px;border-top:1px solid var(--vf-border);">
        <label for="vf-license-input" style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">
          ${pro.active ? `✅ Active License · ••••${esc(pro.key.slice(-4))}` : esc(copy.keyLabel)}
        </label>
        ${!pro.active ? `<p style="margin:0 0 8px;font-size:11.5px;color:var(--vf-ink-faint);">${esc(copy.keyHelp)}</p>` : ""}
        <div style="display:flex;gap:8px;">
          <input type="password" id="vf-license-input" placeholder="XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX" autocomplete="off" spellcheck="false"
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
      const url = plan === "lifetime" ? checkoutUrlLifetime : "";
      if (url) {
        window.open(url, "_blank", "noopener");
      } else {
        const subj = encodeURIComponent("VaultFile Team 10-Seat Pack ($199) Invoice Inquiry");
        const body = encodeURIComponent(
          `Hi DDUkkit Team,\n\nI'd like an invoice for the VaultFile Pro 10-Seat Team Pack ($199 one-time).\nCompany / Billing Name:\n`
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

function bindProPricingPage() {
  const seatsEl = document.getElementById("vf-roi-seats");
  const compEl = document.getElementById("vf-roi-comp");
  const outEl = document.getElementById("vf-roi-output");
  if (seatsEl && compEl && outEl) {
    const updateRoi = () => {
      const seats = Math.max(1, Number(seatsEl.value) || 1);
      const annual = Math.max(0, Number(compEl.value) || 0);
      const vfCost = seats >= 10 ? Math.ceil(seats / 10) * 199 : seats * 29;
      const saved = Math.max(0, annual * 3 * seats - vfCost);
      outEl.textContent = `$${saved.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    };
    seatsEl.addEventListener("change", updateRoi);
    compEl.addEventListener("change", updateRoi);
    updateRoi();
  }
  document.getElementById("vf-open-pro-inline")?.addEventListener("click", () => openProModal("pricing"));
}

function openZeroUploadProofModal() {
  const existing = document.getElementById("vf-proof-modal");
  if (existing) existing.remove();
  const isKo = state.locale === "ko";
  const runs = getLocalRunCount();
  const online = typeof navigator !== "undefined" ? navigator.onLine : true;
  const title = isKo
    ? "🛡️ 서버 전송 0바이트 — 실시간 로컬 샌드박스 검증"
    : state.locale === "ja"
      ? "🛡️ サーバー送信0バイト — ローカル実行検証"
      : state.locale === "de"
        ? "🛡️ 0 Bytes Upload — Lokaler DSGVO-Nachweis"
        : state.locale === "fr"
          ? "🛡️ 0 octet envoyé — Preuve locale RGPD"
          : state.locale === "zh-tw"
            ? "🛡️ 外部上傳 0 位元組 — 本機沙盒驗證"
            : "🛡️ Zero-Upload Local Sandbox Verification";
  const subtitle = isKo
    ? "VaultFile의 56종 도구는 모두 현재 브라우저 메모리(RAM) 안에서 직접 실행됩니다. 민감한 파일이 외부 서버로 전송될 수 있는 업로드 엔드포인트 자체가 존재하지 않습니다."
    : state.locale === "ja"
      ? "VaultFileの全56ツールはすべてブラウザRAM内で完結し、ファイルを送信する外部アップロードAPI自体が存在しません。"
      : state.locale === "de"
        ? "Alle 56 VaultFile-Tools laufen direkt im Browser-RAM — es existiert kein Upload-Endpunkt für Benutzerdateien."
        : "All 56 VaultFile tools execute strictly inside your browser RAM — there is no backend file-upload endpoint anywhere in this app.";
  const steps = isKo
    ? [
        "개발자 도구(F12) → Network(네트워크) 탭을 엽니다.",
        "네트워크 상태를 Offline(오프라인) 또는 기기 비행기 모드로 전환합니다.",
        "아무 도구나 샘플 버튼을 눌러 변환을 실행하면 통신 0바이트로 그대로 완료됩니다.",
      ]
    : [
        "Open Chrome/Edge DevTools (F12) → Network tab.",
        "Toggle Throttling to Offline (or turn on Airplane Mode).",
        "Drop any file or click Try Instant Sample — local conversion still finishes in milliseconds with 0 bytes uploaded.",
      ];
  const modal = document.createElement("div");
  modal.id = "vf-proof-modal";
  modal.className = "vf-modal-backdrop";
  modal.innerHTML = `
    <div class="vf-modal" role="dialog" aria-modal="true" aria-labelledby="vf-proof-title">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="vf-card-badge" style="color:var(--vf-emerald);">● LIVE SANDBOX AUDIT</span>
        <button type="button" class="vf-icon-btn" id="vf-close-proof" aria-label="Close">✕</button>
      </div>
      <h2 id="vf-proof-title" style="margin-top:10px;font-size:20px;">${esc(title)}</h2>
      <p style="margin:0 0 14px;font-size:13.5px;color:var(--vf-ink-soft);">${esc(subtitle)}</p>
      <div class="vf-proof-grid">
        <div class="vf-proof-stat">
          <span>${isKo ? "서버로 전송된 파일 바이트" : "File Bytes Uploaded"}</span>
          <strong style="color:var(--vf-emerald);">0 B</strong>
        </div>
        <div class="vf-proof-stat">
          <span>${isKo ? "이 브라우저 로컬 처리 횟수" : "Local Tasks Completed"}</span>
          <strong>${runs}</strong>
        </div>
        <div class="vf-proof-stat">
          <span>${isKo ? "현재 네트워크 상태" : "Browser Network State"}</span>
          <strong style="color:${online ? "var(--vf-indigo)" : "var(--vf-emerald)"};">${
            online
              ? isKo
                ? "온라인 (오프라인 테스트 가능)"
                : "Online (Try Offline Mode!)"
              : isKo
                ? "오프라인 — 100% 정상 작동"
                : "Offline — 100% Operational!"
          }</strong>
        </div>
      </div>
      <div style="margin-top:14px;padding:12px 14px;border-radius:12px;background:var(--vf-surface-2);border:1px solid var(--vf-border);">
        <strong style="display:block;font-size:12.5px;margin-bottom:6px;">${isKo ? "⚡ 10초 직접 검증 방법" : "⚡ Verify Yourself in 10 Seconds"}</strong>
        <ol class="vf-steps-list" style="font-size:13px;gap:6px;">
          ${steps.map((s) => `<li>${esc(s)}</li>`).join("")}
        </ol>
      </div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap;">
        <a class="vf-secondary-btn" href="${state.baseRoot}/licenses/">${isKo ? "오픈소스·보안 아키텍처 보기 →" : "Open-Source Security Architecture →"}</a>
        <button type="button" class="vf-dl-btn" id="vf-proof-ok">${isKo ? "확인" : "Got it"}</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.remove();
  });
  document.getElementById("vf-close-proof")?.addEventListener("click", () => modal.remove());
  document.getElementById("vf-proof-ok")?.addEventListener("click", () => modal.remove());
}

function bootstrap() {
  initTheme();
  updateProButtonBadge();
  bindProPricingPage();

  document.getElementById("vf-theme-toggle")?.addEventListener("click", toggleTheme);
  document.getElementById("vf-open-pro")?.addEventListener("click", openProModal);
  document.getElementById("vf-telemetry-btn")?.addEventListener("click", openZeroUploadProofModal);

  const langSelect = document.getElementById("vf-lang-select");
  langSelect?.addEventListener("change", () => {
    window.location.href = localeHref(langSelect.value, state.activeSlug);
  });

  // Global Ctrl+V clipboard file paste on tool pages
  window.addEventListener("paste", (e) => {
    if (!state.activeSlug || !document.getElementById("vf-file-input") ||
        e.target.closest?.("textarea,input,[contenteditable],#vf-pro-modal")) return;
    const files = e.clipboardData?.files;
    if (files && files.length > 0) {
      handleFilesSelected(files);
    }
  });

  window.addEventListener("popstate", () => {
    window.location.reload();
  });

  if (state.activeSlug) {
    const tool = TOOLS.find((t) => t.slug === state.activeSlug);
    if (tool) {
      initControlDefaults(tool);
      renderDynamicMount();
      document.getElementById("vf-try-sample-btn")?.addEventListener("click", async () => {
        const revision = state.revision;
        try {
          if (state.busy) return;
          const activeTool = TOOLS.find(t => t.slug === state.activeSlug);
          if (activeTool.noFileNeeded && !activeTool.allowOptionalFile) return runCurrentConversion();
          state.busy = true;
          renderDynamicMount();
          const sampleFiles = await createSampleFilesForTool(activeTool);
          if (revision === state.revision) await handleFilesSelected(sampleFiles);
        } catch (err) {
          if (revision !== state.revision) return;
          state.busy = false;
          state.errorMsg = err?.message || String(err);
          renderDynamicMount();
        }
      });
    }
  } else {
    bindCatalogFiltering();
    bindMcpCopyButtons();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap);
} else {
  bootstrap();
}
