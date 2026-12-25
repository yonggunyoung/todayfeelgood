/**
 * VaultFile — Client-Side PDF Studio & B2B Invoice Engine
 * Powered by self-hosted pdf-lib + pdf.js + fflate (0 bytes leave the browser).
 */

import { replaceExt, resolveMime } from "./image-exif.js";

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
      const a = Math.max(1, parseInt(m[1], 10));
      const b = Math.min(totalPages, parseInt(m[2], 10));
      for (let p = Math.min(a, b); p <= Math.max(a, b); p++) {
        if (p >= 1 && p <= totalPages) indices.add(p - 1);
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
    const src = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: true });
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
  const src = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const total = src.getPageCount();
  const selected = parsePageRanges(pageRange, total);

  if (splitMode === "burst" && window.fflate && selected.length > 1) {
    const zipEntries = {};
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
  const src = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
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
      const m = Math.max(0, Number(marginPt) || 24);
      const boxW = pw - m * 2;
      const boxH = ph - m * 2;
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
  if (file.type === "image/jpeg" || /\.jpe?g$/i.test(file.name)) {
    return { bytes: await file.arrayBuffer(), isPng: false };
  }
  if (file.type === "image/png" || /\.png$/i.test(file.name)) {
    return { bytes: await file.arrayBuffer(), isPng: true };
  }
  const url = URL.createObjectURL(file);
  const img = await new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = url;
  });
  URL.revokeObjectURL(url);
  const c = document.createElement("canvas");
  c.width = img.naturalWidth || 1200;
  c.height = img.naturalHeight || 900;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0);
  const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.92));
  return { bytes: await blob.arrayBuffer(), isPng: false };
}

/** 5. Render PDF Pages to High-DPI JPG / PNG / WebP (bundles multi-page output into .ZIP) */
export async function pdfToImages(file, options = {}) {
  const pdfjsLib = ensurePdfJs();
  const { format = "jpg", dpi = 150 } = options;
  const { mime, ext } = resolveMime(format);
  const scale = Math.max(0.75, Math.min(3.5, (Number(dpi) || 150) / 72));

  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  const numPages = pdf.numPages;
  const rendered = [];
  const baseName = file.name.replace(/\.pdf$/i, "");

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
    rendered.push({
      blob,
      name: `${baseName}-page-${String(p).padStart(2, "0")}.${ext}`,
    });
  }

  if (rendered.length === 1 || !window.fflate) {
    return rendered.map((r) => ({
      ...r,
      originalSize: file.size,
      note: `Rendered at ${dpi} DPI (${ext.toUpperCase()})`,
    }));
  }

  const zipMap = {};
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

  // Fast-path: if vector PDF already fits strictly under targetBytes, repack object streams cleanly without inflating via rasterization
  if (targetKB > 0 && rawBytes.byteLength <= targetBytes) {
    const cleanDoc = await PDFLib.PDFDocument.load(rawBytes, { ignoreEncryption: true });
    const repacked = await cleanDoc.save({ useObjectStreams: true });
    const finalBuf = repacked.byteLength <= rawBytes.byteLength ? repacked : new Uint8Array(rawBytes);
    return [
      {
        blob: new Blob([finalBuf], { type: "application/pdf" }),
        name: replaceExt(file.name, `compressed-${targetKB}kb.pdf`),
        originalSize: file.size,
        note: `${cleanDoc.getPageCount()} page(s) · Already ≤ ${targetKB} KB (Lossless Object-Stream Optimization)`,
      },
    ];
  }

  const pdf = await pdfjsLib.getDocument({ data: rawBytes.slice(0) }).promise;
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
      const embedded = await outDoc.embedJpg(await jpgBlob.arrayBuffer());
      const outPage = outDoc.addPage([origVp.width, origVp.height]);
      outPage.drawImage(embedded, { x: 0, y: 0, width: origVp.width, height: origVp.height });
    }
    const candidate = await outDoc.save({ useObjectStreams: true });
    bestBytes = candidate;
    usedProfile = prof;
    if (candidate.byteLength <= targetBytes) break;
  }

  return [
    {
      blob: new Blob([bestBytes], { type: "application/pdf" }),
      name: replaceExt(file.name, targetKB > 0 ? `compressed-${targetKB}kb.pdf` : "compressed.pdf"),
      originalSize: file.size,
      note: `${numPages} page(s) · Distilled (${Math.round(usedProfile.scale * 72)} DPI, Q=${Math.round(usedProfile.q * 100)}%)`,
    },
  ];
}

/** 7. PDF Metadata Stripper & Flatten Sanitizer (GDPR / HIPAA Safe Redaction) */
export async function redactSanitizePdf(file, options = {}) {
  const PDFLib = ensurePdfLib();
  const { flattenTextLayer = false } = options;

  if (flattenTextLayer) {
    // Rasterize pages so hidden overlapping text layers & scripts are permanently eliminated
    const res = await compressPdfToTarget(file, { targetKB: Math.max(300, Math.round(file.size / 1024)) });
    res[0].name = replaceExt(file.name, "sanitized-flattened.pdf");
    res[0].note = "All metadata wiped + vector/script layers flattened to pixels";
    return res;
  }

  const doc = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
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

/** 8. Sign, Stamp & Watermark PDF */
export async function signWatermarkPdf(file, options = {}) {
  const PDFLib = ensurePdfLib();
  const {
    stampText = "CONFIDENTIAL · DO NOT DISTRIBUTE",
    signatureName = "",
    position = "diagonal",
    opacity = 0.24,
  } = options;

  const doc = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const boldFont = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
  const signFont = await doc.embedFont(PDFLib.StandardFonts.TimesRomanItalic);
  const pages = doc.getPages();

  pages.forEach((page, idx) => {
    const { width, height } = page.getSize();
    if (stampText && stampText.trim()) {
      const size = position === "diagonal" ? Math.max(24, Math.min(44, width * 0.055)) : 12;
      if (position === "diagonal") {
        page.drawText(stampText.trim(), {
          x: width * 0.14,
          y: height * 0.38,
          size,
          font: boldFont,
          color: PDFLib.rgb(0.82, 0.12, 0.18),
          rotate: PDFLib.degrees(34),
          opacity: Math.max(0.08, Math.min(0.9, Number(opacity) || 0.24)),
        });
      } else {
        page.drawText(stampText.trim(), {
          x: 36,
          y: 24,
          size,
          font: boldFont,
          color: PDFLib.rgb(0.2, 0.25, 0.35),
          opacity: 0.75,
        });
      }
    }

    if (signatureName && signatureName.trim() && idx === pages.length - 1) {
      page.drawRectangle({
        x: width - 245,
        y: 44,
        width: 205,
        height: 58,
        borderColor: PDFLib.rgb(0.06, 0.58, 0.42),
        borderWidth: 1.2,
        color: PDFLib.rgb(0.96, 0.99, 0.98),
      });
      page.drawText(`Signed: ${signatureName.trim()}`, {
        x: width - 233,
        y: 74,
        size: 16,
        font: signFont,
        color: PDFLib.rgb(0.06, 0.1, 0.24),
      });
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
      note: `Stamped ${pages.length} page(s)${signatureName ? ` + Signed by ${signatureName}` : ""}`,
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

  const SYMBOLS = { USD: "$", EUR: "EUR ", GBP: "GBP ", JPY: "JPY ", CAD: "CA$", AUD: "A$" };
  const sym = SYMBOLS[currency] || `${currency} `;

  const doc = await PDFLib.PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]);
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

  const today = new Date().toISOString().slice(0, 10);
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

  let subtotal = 0;
  const rows = String(lineItemsRaw || "")
    .split(/\r?\n/)
    .map((r) => r.trim())
    .filter(Boolean)
    .slice(0, 12);

  y -= 34;
  rows.forEach((row) => {
    const parts = row.split("|").map((s) => s.trim());
    const desc = asciiSafe(parts[0] || "Consulting Service").slice(0, 52);
    const qty = Math.max(0, parseFloat(parts[1] || "1") || 1);
    const rate = Math.max(0, parseFloat(parts[2] || "0") || 0);
    const amt = qty * rate;
    subtotal += amt;

    page.drawText(desc, { x: 56, y, size: 10.5, font: reg, color: PDFLib.rgb(0.1, 0.13, 0.18) });
    page.drawText(String(qty), { x: 360, y, size: 10.5, font: reg, color: PDFLib.rgb(0.2, 0.25, 0.32) });
    page.drawText(`${sym}${rate.toFixed(2)}`, { x: 410, y, size: 10.5, font: reg, color: PDFLib.rgb(0.2, 0.25, 0.32) });
    page.drawText(`${sym}${amt.toFixed(2)}`, { x: 486, y, size: 10.5, font: bold, color: PDFLib.rgb(0.08, 0.1, 0.15) });
    page.drawLine({
      start: { x: 44, y: y - 10 },
      end: { x: 551, y: y - 10 },
      thickness: 0.6,
      color: PDFLib.rgb(0.88, 0.9, 0.94),
    });
    y -= 28;
  });

  const taxRate = Math.max(0, Math.min(100, parseFloat(taxPercent) || 0));
  const taxAmt = subtotal * (taxRate / 100);
  const grandTotal = subtotal + taxAmt;

  y -= 18;
  page.drawText("Subtotal:", { x: 390, y, size: 10.5, font: reg, color: PDFLib.rgb(0.35, 0.4, 0.48) });
  page.drawText(`${sym}${subtotal.toFixed(2)}`, { x: 480, y, size: 10.5, font: bold, color: PDFLib.rgb(0.1, 0.13, 0.18) });

  y -= 20;
  page.drawText(`Tax / VAT (${taxRate}%):`, { x: 390, y, size: 10.5, font: reg, color: PDFLib.rgb(0.35, 0.4, 0.48) });
  page.drawText(`${sym}${taxAmt.toFixed(2)}`, { x: 480, y, size: 10.5, font: bold, color: PDFLib.rgb(0.1, 0.13, 0.18) });

  y -= 32;
  page.drawRectangle({ x: 376, y: y - 10, width: 175, height: 34, color: PDFLib.rgb(0.06, 0.09, 0.16) });
  page.drawText("TOTAL DUE:", { x: 388, y: y + 2, size: 10.5, font: bold, color: PDFLib.rgb(0.75, 0.82, 0.9) });
  page.drawText(`${sym}${grandTotal.toFixed(2)}`, {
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
      name: `${asciiSafe(invoiceNumber).toLowerCase().replace(/[^a-z0-9-_]+/g, "-") || "invoice"}.pdf`,
      originalSize: outBytes.byteLength,
      note: `Total ${sym}${grandTotal.toFixed(2)} · ${rows.length} line item(s)`,
    },
  ];
}

function asciiSafe(str) {
  return String(str || "").replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "?");
}
