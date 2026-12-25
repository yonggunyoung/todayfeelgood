/**
 * VaultFile — 12 Tier-1 Global Pro Client-Side Engines
 * 100% browser-executed (0 bytes uploaded):
 *  1. AI/ChatGPT PII & Secret Redactor (SSN, Luhn Credit Cards, IBAN, Emails, API Keys, Phones)
 *  2. Edge-Aware Background Remover & E-Com/Passport Background Replacer
 *  3. Bank Statement OFX/QFX/QBO -> QuickBooks / Xero / Excel UTF-8 CSV Cleaner
 *  4. Visual PDF Contract Comparator (Side-by-Side + Pixel-Diff Highlight)
 *  5. Interactive PDF Visual Blackout Redactor & Freehand Signature Flattener
 *  6. Image -> Brand Color Palette, CSS/Tailwind Variables & WCAG 2.1 Contrast Auditor
 *  7. SRT <-> VTT <-> Plain Transcript Subtitle Converter & Time-Shifter
 *  8. Universal RFC 5545 Calendar Invite (.ICS) Creator
 *  9. Digital Business Card (.VCF vCard 3.0 + Scannable Contact QR PNG)
 * 10. Podcast / Voice Memo Dead-Air Silence Remover & Speed Resampler (WebAudio WAV)
 * 11. Instant 1200x630 OpenGraph / 1280x720 YouTube Social Card PNG Generator
 * 12. Bulk Regex File Renamer & Auto-ZIP Packager
 */

import { decodeImageFile, replaceExt } from "./image-exif.js";
import { generateQrCodeFiles } from "./data-dev.js";

/** 1. AI & ChatGPT PII / Secret Redactor */
export async function redactPiiText(files, options = {}) {
  const {
    inputText = "",
    maskStyle = "placeholder",
    redactEmails = true,
    redactSecrets = true,
  } = options;

  let sourceText = String(inputText || "");
  let baseName = "redacted-prompt.txt";
  let originalSize = new TextEncoder().encode(sourceText).byteLength;

  if (files && files.length > 0) {
    sourceText = await files[0].text();
    baseName = replaceExt(files[0].name, "redacted.txt");
    originalSize = files[0].size;
  }
  if (!sourceText.trim()) {
    throw new Error("Paste text in the box above or drop a .txt/.csv/.json/.log file.");
  }

  const counts = {};
  const mapCounters = {};
  const tokenMap = new Map();

  const replaceEntity = (type, match) => {
    counts[type] = (counts[type] || 0) + 1;
    if (maskStyle === "solid") return "█".repeat(Math.min(14, Math.max(6, match.length)));
    const key = `${type}:${match}`;
    if (!tokenMap.has(key)) {
      mapCounters[type] = (mapCounters[type] || 0) + 1;
      tokenMap.set(key, `[${type}_${mapCounters[type]}]`);
    }
    return tokenMap.get(key);
  };

  let out = sourceText;

  if (redactSecrets) {
    // OpenAI / Anthropic / Stripe / AWS / GitHub / Slack tokens
    out = out.replace(
      /\b(sk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{20,}|xox[baprs]-[A-Za-z0-9-]{12,}|AIza[0-9A-Za-z\-_]{30,})\b/g,
      (m) => replaceEntity("API_KEY", m)
    );
  }

  if (redactEmails) {
    out = out.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, (m) => replaceEntity("EMAIL", m));
  }

  // US SSN (XXX-XX-XXXX)
  out = out.replace(/\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/g, (m) => replaceEntity("SSN", m));

  // EU IBAN
  out = out.replace(/\b[A-Z]{2}\d{2}(?:[\s-]?[A-Z0-9]{4}){3,7}(?:[\s-]?[A-Z0-9]{1,4})?\b/g, (m) =>
    m.replace(/[\s-]/g, "").length >= 15 ? replaceEntity("IBAN", m) : m
  );

  // Credit Cards (13-19 digits, Luhn validated to avoid false positives!)
  out = out.replace(/\b(?:\d[ -]*?){13,19}\b/g, (m) => {
    const digits = m.replace(/\D/g, "");
    if (digits.length >= 13 && digits.length <= 19 && luhnValid(digits)) {
      return replaceEntity("CREDIT_CARD", m);
    }
    return m;
  });

  // International & US/KR Phone Numbers
  out = out.replace(/(?:\+\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\b0\d{1,2}|\b[2-9]\d{2})[\s.-]\d{3,4}[\s.-]\d{4}\b/g, (m) =>
    replaceEntity("PHONE", m)
  );

  // IPv4 addresses
  out = out.replace(/\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g, (m) =>
    replaceEntity("IP_ADDR", m)
  );

  const totalRedacted = Object.values(counts).reduce((a, b) => a + b, 0);
  const summary =
    totalRedacted > 0
      ? `Redacted ${totalRedacted} sensitive item(s): ${Object.entries(counts)
          .map(([k, v]) => `${k}×${v}`)
          .join(", ")}`
      : "No PII patterns detected (text is already clean)";

  return [
    {
      blob: new Blob([out], { type: "text/plain;charset=utf-8" }),
      name: baseName,
      originalSize,
      note: summary,
      previewText: out.slice(0, 1800),
    },
  ];
}

function luhnValid(digits) {
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = digits.charCodeAt(i) - 48;
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
}

/** 2. Edge-Aware Background Remover & Passport / E-Commerce Background Replacer */
export async function removeBackgroundChroma(files, options = {}) {
  const { tolerance = 38, feather = 14, replacementBg = "transparent" } = options;
  const tol = Math.max(8, Math.min(120, Number(tolerance) || 38));
  const soft = Math.max(0, Math.min(40, Number(feather) || 14));
  const results = [];

  for (const file of files) {
    const img = await decodeImageFile(file);
    const w = img.naturalWidth || img.width || 800;
    const h = img.naturalHeight || img.height || 800;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // Sample average background RGB from the 4 outer corners
    const corners = [
      0,
      (w - 1) * 4,
      (h - 1) * w * 4,
      ((h - 1) * w + (w - 1)) * 4,
    ];
    let bgR = 0, bgG = 0, bgB = 0;
    for (const c of corners) {
      bgR += data[c];
      bgG += data[c + 1];
      bgB += data[c + 2];
    }
    bgR /= 4;
    bgG /= 4;
    bgB /= 4;

    // BFS flood-fill from image border so inner highlights matching bg color stay protected!
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const colorDist = (idx) => {
      const o = idx * 4;
      const dr = data[o] - bgR;
      const dg = data[o + 1] - bgG;
      const db = data[o + 2] - bgB;
      return Math.sqrt(dr * dr + dg * dg + db * db);
    };

    const seed = (x, y) => {
      const idx = y * w + x;
      if (visited[idx]) return;
      if (colorDist(idx) <= tol + soft) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      seed(x, 0);
      seed(x, h - 1);
    }
    for (let y = 1; y < h - 1; y++) {
      seed(0, y);
      seed(w - 1, y);
    }

    let removedPixels = 0;
    while (head < tail) {
      const cur = queue[head++];
      const d = colorDist(cur);
      const o = cur * 4;
      if (d <= tol) {
        data[o + 3] = 0;
        removedPixels++;
      } else {
        const alphaRatio = Math.min(1, Math.max(0, (d - tol) / Math.max(1, soft)));
        data[o + 3] = Math.round(data[o + 3] * alphaRatio);
      }

      const cx = cur % w;
      const cy = (cur / w) | 0;
      const neighbors = [
        cx > 0 ? cur - 1 : -1,
        cx < w - 1 ? cur + 1 : -1,
        cy > 0 ? cur - w : -1,
        cy < h - 1 ? cur + w : -1,
      ];
      for (const n of neighbors) {
        if (n >= 0 && !visited[n] && colorDist(n) <= tol + soft) {
          visited[n] = 1;
          queue[tail++] = n;
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);

    // Optional solid background fill (Shopify #FFFFFF / Passport Light Blue #E0F2FE)
    if (replacementBg !== "transparent") {
      const outCanvas = document.createElement("canvas");
      outCanvas.width = w;
      outCanvas.height = h;
      const octx = outCanvas.getContext("2d");
      octx.fillStyle = replacementBg;
      octx.fillRect(0, 0, w, h);
      octx.drawImage(canvas, 0, 0);
      const blob = await new Promise((r) => outCanvas.toBlob(r, "image/png"));
      results.push({
        blob,
        name: replaceExt(file.name, "bg-swapped.png"),
        originalSize: file.size,
        note: `Replaced ${Math.round((removedPixels / (w * h)) * 100)}% backdrop with ${replacementBg}`,
      });
    } else {
      const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
      results.push({
        blob,
        name: replaceExt(file.name, "nobg.png"),
        originalSize: file.size,
        note: `Transparent PNG · ${Math.round((removedPixels / (w * h)) * 100)}% edge backdrop cleared`,
      });
    }
  }
  return results;
}

/** 3. Bank Statement OFX / QFX / QBO / Messy CSV -> QuickBooks / Xero / Excel Clean CSV */
export async function parseBankStatementToCsv(file, options = {}) {
  const { accountingPreset = "quickbooks" } = options;
  const raw = await file.text();
  const txns = [];

  if (/<STMTTRN>/i.test(raw)) {
    // Parse OFX / QFX / QBO SGML/XML transaction blocks
    const blocks = raw.split(/<STMTTRN>/i).slice(1);
    for (const blk of blocks) {
      const end = blk.split(/<\/STMTTRN>/i)[0];
      const tag = (name) => {
        const m = new RegExp(`<${name}>([^<\\r\\n]+)`, "i").exec(end);
        return m ? m[1].trim() : "";
      };
      const dtRaw = tag("DTPOSTED");
      const isoDate =
        dtRaw.length >= 8 ? `${dtRaw.slice(0, 4)}-${dtRaw.slice(4, 6)}-${dtRaw.slice(6, 8)}` : dtRaw;
      const amount = parseFloat(tag("TRNAMT") || "0") || 0;
      const payee = tag("NAME") || tag("MEMO") || "Bank Transaction";
      const memo = tag("MEMO");
      const type = tag("TRNTYPE") || (amount >= 0 ? "CREDIT" : "DEBIT");
      txns.push({ date: isoDate, description: payee, memo, type, amount });
    }
  } else {
    // Fallback messy bank CSV normalizer
    const lines = raw.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.replace(/^"|"$/g, "").trim());
      if (cols.length < 3) continue;
      const amt = parseFloat(String(cols[cols.length - 1]).replace(/[$,\s]/g, "")) || 0;
      txns.push({
        date: cols[0],
        description: cols[1] || "Transaction",
        memo: cols.length > 3 ? cols[2] : "",
        type: amt >= 0 ? "CREDIT" : "DEBIT",
        amount: amt,
      });
    }
  }

  if (txns.length === 0) {
    throw new Error("Could not find OFX/QBO <STMTTRN> records or valid CSV transaction rows.");
  }

  let inflows = 0;
  let outflows = 0;
  txns.forEach((t) => (t.amount >= 0 ? (inflows += t.amount) : (outflows += Math.abs(t.amount))));

  const escCsv = (v) => {
    const s = String(v ?? "");
    return /[,"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  let csvRows = [];
  if (accountingPreset === "xero") {
    csvRows.push(["Date", "Amount", "Payee", "Description", "Reference"].join(","));
    txns.forEach((t) =>
      csvRows.push([t.date, t.amount.toFixed(2), escCsv(t.description), escCsv(t.memo), t.type].join(","))
    );
  } else if (accountingPreset === "split") {
    csvRows.push(["Date", "Description", "Memo", "Debit", "Credit"].join(","));
    txns.forEach((t) =>
      csvRows.push(
        [
          t.date,
          escCsv(t.description),
          escCsv(t.memo),
          t.amount < 0 ? Math.abs(t.amount).toFixed(2) : "",
          t.amount >= 0 ? t.amount.toFixed(2) : "",
        ].join(",")
      )
    );
  } else {
    // QuickBooks 3-Column Standard (Date, Description, Amount)
    csvRows.push(["Date", "Description", "Amount"].join(","));
    txns.forEach((t) =>
      csvRows.push([t.date, escCsv(t.memo && t.memo !== t.description ? `${t.description} - ${t.memo}` : t.description), t.amount.toFixed(2)].join(","))
    );
  }

  const outCsv = "\uFEFF" + csvRows.join("\r\n") + "\r\n";
  return [
    {
      blob: new Blob([outCsv], { type: "text/csv;charset=utf-8" }),
      name: replaceExt(file.name, `${accountingPreset}-clean.csv`),
      originalSize: file.size,
      note: `${txns.length} txns · In +${inflows.toFixed(2)} / Out -${outflows.toFixed(2)} (${accountingPreset.toUpperCase()})`,
      previewText: outCsv.replace(/^\uFEFF/, "").slice(0, 1400),
    },
  ];
}

/** 4. Visual PDF Contract Comparator (Side-by-Side + Highlighted Red Pixel Diff PNG) */
export async function compareTwoPdfsVisual(files, options = {}) {
  const pdfjsLib = window.pdfjsLib;
  if (!pdfjsLib) throw new Error("PDF renderer (pdf.js) is still loading.");
  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    const tag = document.querySelector("script[data-vf-pdfjs]");
    if (tag?.src) pdfjsLib.GlobalWorkerOptions.workerSrc = tag.src.replace(/pdf\.min\.js.*$/, "pdf.worker.min.js");
  }
  if (!files || files.length < 2) {
    throw new Error("Please select 2 PDF files to compare (Rev A and Rev B), or click ⚡ Try Instant Sample.");
  }

  const pageNum = Math.max(1, Number(options.pageNumber) || 1);
  const [pdfA, pdfB] = await Promise.all([
    pdfjsLib.getDocument({ data: await files[0].arrayBuffer() }).promise,
    pdfjsLib.getDocument({ data: await files[1].arrayBuffer() }).promise,
  ]);

  const renderPage = async (pdf, num) => {
    const p = await pdf.getPage(Math.min(num, pdf.numPages));
    const vp = p.getViewport({ scale: 1.35 });
    const c = document.createElement("canvas");
    c.width = Math.round(vp.width);
    c.height = Math.round(vp.height);
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
    await p.render({ canvasContext: ctx, viewport: vp }).promise;
    return c;
  };

  const [cA, cB] = await Promise.all([renderPage(pdfA, pageNum), renderPage(pdfB, pageNum)]);
  const w = Math.max(cA.width, cB.width);
  const h = Math.max(cA.height, cB.height);

  const imgA = cA.getContext("2d").getImageData(0, 0, cA.width, cA.height).data;
  const imgB = cB.getContext("2d").getImageData(0, 0, cB.width, cB.height).data;

  // Build composite 2-panel report: Left = Diff Highlight Overlay, Right = Rev B clean
  const out = document.createElement("canvas");
  out.width = w * 2 + 24;
  out.height = h + 48;
  const octx = out.getContext("2d");
  octx.fillStyle = "#0f172a";
  octx.fillRect(0, 0, out.width, out.height);

  const diffCanvas = document.createElement("canvas");
  diffCanvas.width = w;
  diffCanvas.height = h;
  const dctx = diffCanvas.getContext("2d");
  const diffImg = dctx.createImageData(w, h);
  const d = diffImg.data;

  let changedPx = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const inA = x < cA.width && y < cA.height;
      const inB = x < cB.width && y < cB.height;
      const aOff = (y * cA.width + x) * 4;
      const bOff = (y * cB.width + x) * 4;
      const rA = inA ? imgA[aOff] : 255;
      const gA = inA ? imgA[aOff + 1] : 255;
      const bA = inA ? imgA[aOff + 2] : 255;
      const rB = inB ? imgB[bOff] : 255;
      const gB = inB ? imgB[bOff + 1] : 255;
      const bB = inB ? imgB[bOff + 2] : 255;

      const delta = Math.abs(rA - rB) + Math.abs(gA - gB) + Math.abs(bA - bB);
      if (delta > 45) {
        changedPx++;
        d[idx] = 239;
        d[idx + 1] = 42;
        d[idx + 2] = 68;
        d[idx + 3] = 255;
      } else {
        // Softened original pixel so red changes pop vividly
        d[idx] = Math.round(rB * 0.72 + 70);
        d[idx + 1] = Math.round(gB * 0.72 + 70);
        d[idx + 2] = Math.round(bB * 0.72 + 70);
        d[idx + 3] = 255;
      }
    }
  }
  dctx.putImageData(diffImg, 0, 0);

  octx.fillStyle = "#34d399";
  octx.font = "700 18px system-ui, sans-serif";
  octx.fillText(`VISUAL DIFF HIGHLIGHTS (RED = CHANGED) · Page ${pageNum}`, 16, 30);
  octx.fillStyle = "#e2e8f0";
  octx.fillText(`REVISED DOCUMENT: ${files[1].name}`, w + 32, 30);
  octx.drawImage(diffCanvas, 8, 42);
  octx.drawImage(cB, w + 16, 42);

  const pct = ((changedPx / (w * h)) * 100).toFixed(2);
  const blob = await new Promise((r) => out.toBlob(r, "image/png"));
  return [
    {
      blob,
      name: `pdf-diff-page-${pageNum}.png`,
      originalSize: files[0].size + files[1].size,
      note: `Page ${pageNum}: ${changedPx.toLocaleString()} changed pixels (${pct}% visual delta)`,
    },
  ];
}

/** 5. Permanent Visual Blackout PDF Redactor & Signature Flattener (Destroys underlying text!) */
export async function redactFlattenPdfVisual(file, options = {}) {
  const PDFLib = window.PDFLib;
  const pdfjsLib = window.pdfjsLib;
  if (!PDFLib || !pdfjsLib) throw new Error("PDF engines are still initializing.");
  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    const tag = document.querySelector("script[data-vf-pdfjs]");
    if (tag?.src) pdfjsLib.GlobalWorkerOptions.workerSrc = tag.src.replace(/pdf\.min\.js.*$/, "pdf.worker.min.js");
  }

  const {
    redactionLabel = "REDACTED (PERMANENT)",
    noteText = "Reviewed & Approved Locally",
    redactionPreset = "top-header",
    customBoxes = [],
  } = options;

  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  const outDoc = await PDFLib.PDFDocument.create();

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const origVp = page.getViewport({ scale: 1.0 });
    const renderVp = page.getViewport({ scale: 1.6 });

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(renderVp.width);
    canvas.height = Math.round(renderVp.height);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: renderVp }).promise;

    // Burn permanent black redaction bars directly into pixels (underlying PDF text is physically gone!)
    ctx.fillStyle = "#000000";
    if (Array.isArray(customBoxes) && customBoxes.length > 0 && p === 1) {
      for (const b of customBoxes) {
        ctx.fillRect(b.x * canvas.width, b.y * canvas.height, b.w * canvas.width, b.h * canvas.height);
      }
    } else if (p === 1 && redactionPreset !== "none") {
      const rx = canvas.width * 0.07;
      const ry = redactionPreset === "top-header" ? canvas.height * 0.16 : canvas.height * 0.42;
      const rw = canvas.width * 0.56;
      const rh = canvas.height * 0.045;
      ctx.fillRect(rx, ry, rw, rh);
      if (redactionLabel) {
        ctx.fillStyle = "#ffffff";
        ctx.font = `700 ${Math.round(rh * 0.48)}px system-ui, sans-serif`;
        ctx.fillText(redactionLabel.slice(0, 32), rx + 10, ry + rh * 0.68);
      }
    }

    if (noteText && noteText.trim() && p === 1) {
      ctx.fillStyle = "#047857";
      ctx.font = "700 20px system-ui, sans-serif";
      ctx.fillText(`✓ ${noteText.trim().slice(0, 64)}`, canvas.width * 0.07, canvas.height * 0.93);
    }

    const jpgBlob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.88));
    const embedded = await outDoc.embedJpg(await jpgBlob.arrayBuffer());
    const outPage = outDoc.addPage([origVp.width, origVp.height]);
    outPage.drawImage(embedded, { x: 0, y: 0, width: origVp.width, height: origVp.height });
  }

  const outBytes = await outDoc.save({ useObjectStreams: true });
  return [
    {
      blob: new Blob([outBytes], { type: "application/pdf" }),
      name: replaceExt(file.name, "permanently-redacted.pdf"),
      originalSize: file.size,
      note: `${pdf.numPages} page(s) flattened — underlying hidden text layers permanently destroyed`,
    },
  ];
}

/** 6. Image -> Brand Color Palette, CSS/Tailwind Variables & WCAG 2.1 Contrast Auditor */
export async function extractBrandColorPalette(file) {
  const img = await decodeImageFile(file);
  const c = document.createElement("canvas");
  c.width = 96;
  c.height = 96;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, 96, 96);
  const data = ctx.getImageData(0, 0, 96, 96).data;

  // Quantize RGB into 5-bit buckets & score by frequency + saturation diversity
  const buckets = new Map();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 180) continue;
    const r = data[i] & 0xf0;
    const g = data[i + 1] & 0xf0;
    const b = data[i + 2] & 0xf0;
    const key = (r << 16) | (g << 8) | b;
    buckets.set(key, (buckets.get(key) || 0) + 1);
  }

  const sorted = [...buckets.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => [(k >> 16) & 255, (k >> 8) & 255, k & 255]);

  // Pick 6 visually distinct dominant swatches
  const palette = [];
  for (const rgb of sorted) {
    if (palette.length >= 6) break;
    const tooClose = palette.some(
      (p) => Math.hypot(p[0] - rgb[0], p[1] - rgb[1], p[2] - rgb[2]) < 48
    );
    if (!tooClose) palette.push(rgb);
  }
  while (palette.length < 6 && sorted[palette.length]) palette.push(sorted[palette.length]);

  const toHex = ([r, g, b]) =>
    `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase()}`;

  const relLum = ([r, g, b]) => {
    const s = [r, g, b].map((v) => {
      const f = v / 255;
      return f <= 0.03928 ? f / 12.92 : Math.pow((f + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2];
  };
  const contrast = (l1, l2) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

  const roles = ["primary", "secondary", "accent", "surface", "muted", "highlight"];
  const entries = palette.map((rgb, idx) => {
    const hex = toHex(rgb);
    const l = relLum(rgb);
    const onWhite = contrast(l, 1.0);
    const onDark = contrast(l, 0.015);
    const wcag = onWhite >= 4.5 ? "AA on Light" : onDark >= 4.5 ? "AA on Dark" : "Large Text Only";
    return { role: roles[idx] || `color-${idx + 1}`, hex, rgb, onWhite, onDark, wcag };
  });

  // Render downloadable Brand Swatch Sheet PNG (1200x520)
  const sheet = document.createElement("canvas");
  sheet.width = 1200;
  sheet.height = 520;
  const sctx = sheet.getContext("2d");
  sctx.fillStyle = "#0f172a";
  sctx.fillRect(0, 0, 1200, 520);
  sctx.fillStyle = "#f8fafc";
  sctx.font = "800 32px system-ui, sans-serif";
  sctx.fillText(`Brand Palette & WCAG Audit — ${file.name}`, 44, 66);

  const cardW = 172;
  entries.forEach((e, i) => {
    const x = 44 + i * 188;
    sctx.fillStyle = e.hex;
    sctx.beginPath();
    sctx.roundRect(x, 110, cardW, 250, 20);
    sctx.fill();
    sctx.fillStyle = "#1e293b";
    sctx.beginPath();
    sctx.roundRect(x, 376, cardW, 102, 14);
    sctx.fill();
    sctx.fillStyle = "#ffffff";
    sctx.font = "800 20px ui-monospace, monospace";
    sctx.fillText(e.hex, x + 16, 412);
    sctx.fillStyle = "#94a3b8";
    sctx.font = "700 13px system-ui, sans-serif";
    sctx.fillText(`--brand-${e.role}`, x + 16, 438);
    sctx.fillStyle = "#34d399";
    sctx.fillText(e.wcag, x + 16, 462);
  });

  const pngBlob = await new Promise((r) => sheet.toBlob(r, "image/png"));
  const cssBlock = `:root {\n${entries.map((e) => `  --brand-${e.role}: ${e.hex}; /* ${e.wcag} */`).join("\n")}\n}\n\n// Tailwind colors\n${JSON.stringify(
    Object.fromEntries(entries.map((e) => [e.role, e.hex])),
    null,
    2
  )}`;

  return [
    {
      blob: pngBlob,
      name: replaceExt(file.name, "brand-palette.png"),
      originalSize: file.size,
      note: `Extracted ${entries.length} WCAG-audited brand swatches + CSS/Tailwind tokens`,
      previewText: cssBlock,
    },
  ];
}

/** 7. SRT <-> VTT <-> Transcript Subtitle Converter & Millisecond Time-Shifter */
export async function convertSubtitlesSrtVtt(file, options = {}) {
  const { targetFormat = "vtt", shiftMs = 0, stripHtmlTags = true } = options;
  const raw = (await file.text()).replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const shift = Number(shiftMs) || 0;

  const toMs = (h, m, s, ms) => ((Number(h) * 60 + Number(m)) * 60 + Number(s)) * 1000 + Number(ms);
  const fmtTime = (totalMs, sep) => {
    const t = Math.max(0, Math.round(totalMs));
    const h = String(Math.floor(t / 3600000)).padStart(2, "0");
    const m = String(Math.floor((t % 3600000) / 60000)).padStart(2, "0");
    const s = String(Math.floor((t % 60000) / 1000)).padStart(2, "0");
    const ms = String(t % 1000).padStart(3, "0");
    return `${h}:${m}:${s}${sep}${ms}`;
  };

  const blocks = raw.split(/\n{2,}/);
  const cues = [];
  const timeRe = /(?:(\d{1,2}):)?(\d{2}):(\d{2})[.,](\d{3})\s*-->\s*(?:(\d{1,2}):)?(\d{2}):(\d{2})[.,](\d{3})/;

  for (const blk of blocks) {
    const lines = blk.trim().split("\n");
    const tIdx = lines.findIndex((l) => timeRe.test(l));
    if (tIdx === -1) continue;
    const m = timeRe.exec(lines[tIdx]);
    const start = toMs(m[1] || 0, m[2], m[3], m[4]) + shift;
    const end = toMs(m[5] || 0, m[6], m[7], m[8]) + shift;
    let text = lines.slice(tIdx + 1).join("\n").trim();
    if (stripHtmlTags) text = text.replace(/<[^>]+>/g, "");
    if (text) cues.push({ start, end, text });
  }

  if (cues.length === 0) throw new Error("No valid SRT or WebVTT subtitle cues found.");

  let output = "";
  let ext = targetFormat;
  if (targetFormat === "vtt") {
    output =
      "WEBVTT\n\n" +
      cues.map((c) => `${fmtTime(c.start, ".")} --> ${fmtTime(c.end, ".")}\n${c.text}`).join("\n\n") +
      "\n";
  } else if (targetFormat === "txt") {
    output = cues.map((c) => c.text.replace(/\n+/g, " ")).join("\n") + "\n";
  } else {
    ext = "srt";
    output =
      cues
        .map((c, i) => `${i + 1}\n${fmtTime(c.start, ",")} --> ${fmtTime(c.end, ",")}\n${c.text}`)
        .join("\n\n") + "\n";
  }

  return [
    {
      blob: new Blob([output], { type: "text/plain;charset=utf-8" }),
      name: replaceExt(file.name, ext),
      originalSize: file.size,
      note: `${cues.length} cues → ${ext.toUpperCase()}${shift !== 0 ? ` (shifted ${shift > 0 ? "+" : ""}${shift} ms)` : ""}`,
      previewText: output.slice(0, 1400),
    },
  ];
}

/** 8. Universal RFC 5545 Calendar Invite (.ICS) Creator */
export async function generateIcsCalendarEvent(options = {}) {
  const {
    eventTitle = "Global Product Kickoff Call",
    startDateTime = "2026-12-30T15:00",
    durationMinutes = 45,
    locationOrUrl = "https://meet.google.com/vaultfile-demo",
    description = "Agenda: Q1 global growth roadmap & launch review.",
  } = options;

  const start = new Date(startDateTime || Date.now() + 86400000);
  const safeStart = Number.isNaN(start.getTime()) ? new Date(Date.now() + 86400000) : start;
  const end = new Date(safeStart.getTime() + Math.max(5, Number(durationMinutes) || 45) * 60000);

  const fmtIcsUtc = (d) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}Z$/, "Z");
  const escIcs = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\r?\n/g, "\\n");

  const uid = `vf-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@ddukkit.com`;
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//VaultFile by ddukkit//Global ICS Generator//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${fmtIcsUtc(new Date())}`,
    `DTSTART:${fmtIcsUtc(safeStart)}`,
    `DTEND:${fmtIcsUtc(end)}`,
    `SUMMARY:${escIcs(eventTitle)}`,
    `LOCATION:${escIcs(locationOrUrl)}`,
    `DESCRIPTION:${escIcs(description)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT15M",
    "ACTION:DISPLAY",
    `DESCRIPTION:Reminder: ${escIcs(eventTitle)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n") + "\r\n";

  const slug = String(eventTitle).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "event-invite";
  return [
    {
      blob: new Blob([ics], { type: "text/calendar;charset=utf-8" }),
      name: `${slug}.ics`,
      originalSize: ics.length,
      note: "RFC 5545 .ICS · Apple Calendar, Google Calendar & Outlook compatible (15m reminder included)",
      previewText: ics,
    },
  ];
}

/** 9. Digital Business Card (.VCF vCard 3.0 + Scannable Contact QR PNG) */
export async function generateVcardContactAndQr(options = {}) {
  const {
    fullName = "Alex Kim",
    organization = "DDUkkit Studio",
    jobTitle = "Product Lead",
    phone = "+1-415-555-0192",
    email = "hello@ddukkit.com",
    website = "https://ddukkit.com/files/",
  } = options;

  const parts = String(fullName || "Alex Kim").trim().split(/\s+/);
  const first = parts[0] || "";
  const last = parts.slice(1).join(" ");

  const vcf = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${last};${first};;;`,
    `FN:${fullName}`,
    organization ? `ORG:${organization}` : "",
    jobTitle ? `TITLE:${jobTitle}` : "",
    phone ? `TEL;TYPE=CELL:${phone}` : "",
    email ? `EMAIL:${email}` : "",
    website ? `URL:${website}` : "",
    "END:VCARD",
  ]
    .filter(Boolean)
    .join("\r\n") + "\r\n";

  // Compact MECARD string keeps QR density super crisp & instantly scannable on iOS/Android camera!
  const mecard = `MECARD:N:${fullName};ORG:${organization};TEL:${phone};EMAIL:${email};URL:${website};;`;
  const [qrFile] = await generateQrCodeFiles({ payload: mecard.slice(0, 148), outputFormat: "png", sizePx: 1024 });

  const slug = String(fullName).toLowerCase().replace(/[^a-z0-9]+/g, "-") || "contact";
  return [
    {
      blob: new Blob([vcf], { type: "text/vcard;charset=utf-8" }),
      name: `${slug}.vcf`,
      originalSize: vcf.length,
      note: "Apple iOS / Android vCard 3.0 Contact File",
      previewText: vcf,
    },
    {
      ...qrFile,
      name: `${slug}-contact-qr.png`,
      note: "Scannable Contact QR Code (Zero Redirects · Never Expires)",
    },
  ];
}

/** 10. Podcast & Voice Memo Dead-Air Silence Trimmer + Speed Resampler */
export async function trimAudioSilenceAndSpeed(file, options = {}) {
  const { silenceDb = -38, speedMultiplier = 1.0 } = options;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) throw new Error("WebAudio API is required.");
  const ctx = new AudioCtx();

  try {
    const audioBuf = await ctx.decodeAudioData(await file.arrayBuffer());
    const sr = audioBuf.sampleRate;
    const chData = audioBuf.getChannelData(0);
    const thresh = Math.pow(10, (Number(silenceDb) || -38) / 20);
    const win = Math.max(256, Math.floor(sr * 0.025)); // 25ms RMS window
    const keepPadWindows = 4; // keep 100ms natural breath padding

    const active = new Uint8Array(Math.ceil(chData.length / win));
    for (let wIdx = 0; wIdx < active.length; wIdx++) {
      const start = wIdx * win;
      const end = Math.min(chData.length, start + win);
      let sumSq = 0;
      for (let i = start; i < end; i++) sumSq += chData[i] * chData[i];
      const rms = Math.sqrt(sumSq / Math.max(1, end - start));
      if (rms >= thresh) {
        for (let k = Math.max(0, wIdx - keepPadWindows); k <= Math.min(active.length - 1, wIdx + keepPadWindows); k++) {
          active[k] = 1;
        }
      }
    }

    const kept = [];
    for (let wIdx = 0; wIdx < active.length; wIdx++) {
      if (active[wIdx]) {
        const start = wIdx * win;
        const end = Math.min(chData.length, start + win);
        for (let i = start; i < end; i++) kept.push(chData[i]);
      }
    }
    const cleanArr = kept.length > sr * 0.1 ? Float32Array.from(kept) : chData;

    // Speed adjustment via linear interpolation resampling
    const speed = Math.max(0.5, Math.min(2.2, Number(speedMultiplier) || 1.0));
    const outLen = Math.max(1, Math.floor(cleanArr.length / speed));
    const resampled = new Float32Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const pos = i * speed;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const a = cleanArr[idx] || 0;
      const b = cleanArr[Math.min(cleanArr.length - 1, idx + 1)] || a;
      resampled[i] = a + (b - a) * frac;
    }

    // Encode 16-bit mono WAV
    const buf = new ArrayBuffer(44 + outLen * 2);
    const v = new DataView(buf);
    const ws = (o, s) => {
      for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
    };
    ws(0, "RIFF");
    v.setUint32(4, 36 + outLen * 2, true);
    ws(8, "WAVE");
    ws(12, "fmt ");
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, sr, true);
    v.setUint32(28, sr * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    ws(36, "data");
    v.setUint32(40, outLen * 2, true);
    for (let i = 0; i < outLen; i++) {
      v.setInt16(44 + i * 2, Math.max(-32767, Math.min(32767, Math.round(resampled[i] * 32000))), true);
    }

    const removedSec = Math.max(0, (chData.length - cleanArr.length) / sr);
    return [
      {
        blob: new Blob([buf], { type: "audio/wav" }),
        name: replaceExt(file.name, "tight-clean.wav"),
        originalSize: file.size,
        note: `Cut ${removedSec.toFixed(2)}s dead air · ${speed}× speed · Final ${(outLen / sr).toFixed(2)}s WAV`,
      },
    ];
  } finally {
    ctx.close().catch(() => {});
  }
}

/** 11. Instant Social OG Image (1200x630) & YouTube Thumbnail (1280x720) PNG Generator */
export async function generateSocialOgCard(options = {}) {
  const {
    badge = "ZERO-UPLOAD GUIDE · 2026",
    headline = "Ship Faster Without Cloud Lock-In",
    subhead = "100% browser-executed developer utilities with sub-second speed and zero tracking.",
    brandFooter = "ddukkit.com/files",
    theme = "obsidian",
    aspect = "og",
  } = options;

  const w = aspect === "youtube" ? 1280 : 1200;
  const h = aspect === "youtube" ? 720 : 630;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  const THEMES = {
    obsidian: { bg1: "#070b14", bg2: "#131c31", accent: "#10b981", accent2: "#6366f1", ink: "#f8fafc", sub: "#cbd5e1" },
    indigo: { bg1: "#1e1b4b", bg2: "#312e81", accent: "#a855f7", accent2: "#38bdf8", ink: "#ffffff", sub: "#e0e7ff" },
    editorial: { bg1: "#fafaf9", bg2: "#f1f5f9", accent: "#059669", accent2: "#4f46e5", ink: "#0f172a", sub: "#475569" },
  };
  const th = THEMES[theme] || THEMES.obsidian;

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, th.bg1);
  g.addColorStop(1, th.bg2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient orbs
  const orb1 = ctx.createRadialGradient(w * 0.85, h * 0.15, 10, w * 0.85, h * 0.15, 360);
  orb1.addColorStop(0, `${th.accent}44`);
  orb1.addColorStop(1, "transparent");
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, w, h);

  // Card border accent
  ctx.strokeStyle = `${th.accent}66`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(36, 36, w - 72, h - 72, 28);
  ctx.stroke();

  // Badge pill
  ctx.fillStyle = th.accent;
  ctx.beginPath();
  ctx.roundRect(84, 92, Math.min(w - 180, badge.length * 14 + 48), 44, 22);
  ctx.fill();
  ctx.fillStyle = "#041b13";
  ctx.font = "800 18px ui-monospace, monospace";
  ctx.fillText(String(badge).toUpperCase().slice(0, 42), 108, 121);

  // Wrapped Headline
  ctx.fillStyle = th.ink;
  ctx.font = "850 64px system-ui, -apple-system, sans-serif";
  wrapText(ctx, String(headline), 84, 226, w - 168, 76, 3);

  // Subhead
  ctx.fillStyle = th.sub;
  ctx.font = "500 28px system-ui, -apple-system, sans-serif";
  wrapText(ctx, String(subhead), 84, 444, w - 180, 38, 2);

  // Footer
  ctx.fillStyle = th.accent;
  ctx.font = "800 24px ui-monospace, monospace";
  ctx.fillText(`🛡️ ${brandFooter}`, 84, h - 76);

  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  return [
    {
      blob,
      name: `${aspect === "youtube" ? "youtube-thumb-1280x720" : "og-card-1200x630"}.png`,
      originalSize: blob.size,
      note: `${w}×${h}px Print/Social Ready PNG · Zero Watermark`,
    },
  ];
}

function wrapText(ctx, text, x, y, maxW, lineH, maxLines) {
  const words = text.split(/\s+/);
  let line = "";
  let drawn = 0;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y + drawn * lineH);
      drawn++;
      line = w;
      if (drawn >= maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line && drawn < maxLines) ctx.fillText(line, x, y + drawn * lineH);
}

/** 12. Bulk File Renamer, Regex Pattern Cleaner & Auto-ZIP Packager */
export async function bulkRenameAndZipFiles(files, options = {}) {
  if (!window.fflate) throw new Error("Archive engine (fflate) still loading.");
  const {
    pattern = "project-{date}-{n}-{name}",
    findText = "",
    replaceText = "",
    slugify = true,
  } = options;

  const dateStr = new Date().toISOString().slice(0, 10);
  const zipEntries = {};
  const mappingLog = [];
  let totalBytes = 0;

  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    totalBytes += f.size;
    const extMatch = /\.([^.]+)$/.exec(f.name);
    const ext = extMatch ? `.${extMatch[1].toLowerCase()}` : "";
    let stem = extMatch ? f.name.slice(0, -ext.length) : f.name;

    if (findText) {
      stem = stem.split(findText).join(replaceText || "");
    }
    let nextStem = (pattern || "{name}")
      .replace(/\{name\}/gi, stem)
      .replace(/\{n\}/gi, String(i + 1).padStart(3, "0"))
      .replace(/\{date\}/gi, dateStr);

    if (slugify) {
      nextStem = nextStem
        .toLowerCase()
        .replace(/[^a-z0-9._-]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");
    }
    const finalName = `${nextStem || `file-${i + 1}`}${ext}`;
    zipEntries[finalName] = new Uint8Array(await f.arrayBuffer());
    mappingLog.push(`${f.name}  →  ${finalName}`);
  }

  const zipped = window.fflate.zipSync(zipEntries, { level: 6 });
  return [
    {
      blob: new Blob([zipped], { type: "application/zip" }),
      name: `renamed-${files.length}-files.zip`,
      originalSize: totalBytes,
      note: `Renamed & bundled ${files.length} file(s) locally`,
      previewText: mappingLog.join("\n"),
    },
  ];
}
