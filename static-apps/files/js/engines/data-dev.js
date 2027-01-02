/**
 * VaultFile — Developer, Data, Archive, Checksum, Markdown & ISO-18004 QR Studio
 * 100% browser-executed:
 * - ZIP Extractor & Multi-File ZIP Maker (fflate)
 * - JSON <-> CSV / TSV / SQL / Markdown Table Converter
 * - Garbled CSV Charset Auto-Detector & Excel UTF-8 BOM Cleaner
 * - SHA-256 / SHA-512 (WebCrypto) + Pure-JS MD5 Integrity Verifier
 * - Scannable ISO/IEC 18004 Reed-Solomon QR Code Matrix SVG & High-DPI PNG Generator
 * - File <-> Base64 / Data URI Studio
 * - Markdown -> Styled HTML & Clean PDF Exporter
 */

import { replaceExt } from "./image-exif.js?v=20270102v7";

const EXT_MIME = {
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", svg: "image/svg+xml",
  pdf: "application/pdf", txt: "text/plain;charset=utf-8", md: "text/markdown;charset=utf-8", csv: "text/csv;charset=utf-8",
  json: "application/json;charset=utf-8", html: "text/html;charset=utf-8", xml: "application/xml", wav: "audio/wav", mp3: "audio/mpeg",
};

/** 1. Instant ZIP Extractor & Multi-File ZIP Creator */
export async function processZipArchive(files, options = {}) {
  if (!window.fflate) throw new Error("Archive engine (fflate) is initializing.");
  const { mode = "auto" } = options;
  const isSingleZip = files.length === 1 && /\.zip$/i.test(files[0].name) && mode !== "create";

  if (isSingleZip) {
    const raw = new Uint8Array(await files[0].arrayBuffer());
    const unzipped = window.fflate.unzipSync(raw);
    const out = [];
    for (const [path, bytes] of Object.entries(unzipped)) {
      if (path.endsWith("/") || /(^|\/)__MACOSX\//.test(path) || /(^|\/)\.DS_Store$/.test(path)) continue;
      const cleanName = path.split("/").pop() || path;
      const ext = (cleanName.split(".").pop() || "").toLowerCase();
      out.push({
        blob: new Blob([bytes], { type: EXT_MIME[ext] || "application/octet-stream" }),
        name: cleanName,
        originalSize: bytes.byteLength,
        note: `Extracted from ${path}`,
      });
    }
    if (out.length === 0) throw new Error("The ZIP archive appears to contain no files.");
    return out;
  }

  // Pack multiple files into a single compressed .zip with collision protection
  const entries = Object.create(null);
  let totalOriginal = 0;
  for (const f of files) {
    totalOriginal += f.size;
    let name = f.name;
    let dup = 2;
    while (Object.hasOwn(entries, name)) name = f.name.replace(/(\.[^.]+)?$/, ` (${dup++})$1`);
    entries[name] = new Uint8Array(await f.arrayBuffer());
  }
  const zipped = window.fflate.zipSync(entries, { level: 7 });
  return [
    {
      blob: new Blob([zipped], { type: "application/zip" }),
      name: files.length === 1 ? replaceExt(files[0].name, "zip") : `vaultfile-archive-${files.length}-files.zip`,
      originalSize: totalOriginal,
      note: `Packed ${files.length} file(s) with DEFLATE level 7`,
    },
  ];
}

/** 2. JSON <-> CSV / TSV / SQL INSERT / Markdown Table Converter */
export async function convertStructuredData(file, options = {}) {
  const { targetFormat = "csv", tableName = "exported_records" } = options;
  const text = await file.text();
  const isJsonInput = /\.json$/i.test(file.name) || text.trim().startsWith("[") || text.trim().startsWith("{");

  let rows = [];
  if (isJsonInput) {
    const parsed = JSON.parse(text);
    const arr = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed.data)
        ? parsed.data
        : Array.isArray(parsed.items)
          ? parsed.items
          : [parsed];
    rows = arr.map((item) => flattenObject(item));
  } else {
    rows = parseCsvToObjects(text);
  }

  if (rows.length === 0) throw new Error("No structured records found in input file.");
  const headers = [...new Set(rows.flatMap((r) => Object.keys(r)))];

  let outText = "";
  let ext = targetFormat.toLowerCase();
  let mime = "text/plain;charset=utf-8";

  if (ext === "json") {
    outText = JSON.stringify(rows, null, 2);
    mime = "application/json;charset=utf-8";
  } else if (ext === "sql") {
    const safeTbl = (tableName || "exported_records").replace(/[^a-zA-Z0-9_]/g, "_");
    const cols = headers.map((h) => `"${h.replace(/"/g, '""')}"`).join(", ");
    const lines = rows.map((r) => {
      const vals = headers
        .map((h) => {
          const v = r[h];
          if (v === null || v === undefined || v === "") return "NULL";
          if (typeof v === "number" || typeof v === "boolean") return String(v);
          return `'${String(v).replace(/'/g, "''")}'`;
        })
        .join(", ");
      return `INSERT INTO ${safeTbl} (${cols}) VALUES (${vals});`;
    });
    outText = lines.join("\n") + "\n";
  } else if (ext === "md") {
    const head = `| ${headers.join(" | ")} |`;
    const sep = `| ${headers.map(() => "---").join(" | ")} |`;
    const body = rows.map(
      (r) => `| ${headers.map((h) => String(r[h] ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ")).join(" | ")} |`
    );
    outText = [head, sep, ...body].join("\n") + "\n";
    mime = "text/markdown;charset=utf-8";
  } else {
    const delim = ext === "tsv" ? "\t" : ",";
    // Prepend UTF-8 BOM (\uFEFF) so Microsoft Excel opens international characters cleanly!
    outText = "\uFEFF" + serializeDelimited(headers, rows, delim);
    mime = ext === "tsv" ? "text/tab-separated-values;charset=utf-8" : "text/csv;charset=utf-8";
    if (ext !== "tsv") ext = "csv";
  }

  const blob = new Blob([outText], { type: mime });
  return [
    {
      blob,
      name: replaceExt(file.name, ext),
      originalSize: file.size,
      note: `${rows.length} rows × ${headers.length} columns → ${ext.toUpperCase()}`,
      previewText: outText.replace(/^\uFEFF/, "").slice(0, 1400),
    },
  ];
}

function flattenObject(obj, prefix = "", res = {}) {
  if (obj === null || typeof obj !== "object") {
    res[prefix || "value"] = obj;
    return res;
  }
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      flattenObject(v, key, res);
    } else if (Array.isArray(v)) {
      res[key] = v.map((x) => (typeof x === "object" ? JSON.stringify(x) : x)).join("; ");
    } else {
      res[key] = v;
    }
  }
  return res;
}

function parseCsvToObjects(text) {
  const clean = text.replace(/^\uFEFF/, "");
  const firstLine = clean.split(/\r?\n/)[0] || "";
  const tabs = firstLine.split("\t").length;
  const commas = firstLine.split(",").length;
  const semis = firstLine.split(";").length;
  const delim = tabs > commas && tabs >= semis ? "\t" : semis > commas ? ";" : ",";
  const matrix = [];
  let row = [];
  let cur = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(cur);
      cur = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && clean[i + 1] === "\n") i++;
      row.push(cur);
      if (row.some((cell) => cell.trim() !== "")) matrix.push(row);
      row = [];
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur.length > 0 || row.length > 0) {
    row.push(cur);
    if (row.some((cell) => cell.trim() !== "")) matrix.push(row);
  }
  if (matrix.length < 2) return [];
  const usedHeaders = new Map();
  const headers = matrix[0].map((h, i) => {
    const base = h.trim() || `col_${i + 1}`;
    const count = (usedHeaders.get(base) || 0) + 1;
    usedHeaders.set(base, count);
    return count === 1 ? base : `${base}_${count}`;
  });
  return matrix.slice(1).map((cells) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cells[idx] ?? "";
    });
    return obj;
  });
}

function serializeDelimited(headers, rows, delim = ",") {
  const esc = (val) => {
    const s = String(val ?? "");
    return s.includes(delim) || s.includes('"') || s.includes("\n") || s.includes("\r") ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.map(esc).join(delim)];
  for (const r of rows) {
    lines.push(headers.map((h) => esc(r[h])).join(delim));
  }
  return lines.join("\r\n") + "\r\n";
}

function scoreLegacyDecoding(str, enc) {
  const bad = (str.match(/\uFFFD/g) || []).length;
  let score = -bad * 50;
  if (enc === "euc-kr") {
    const hangul = (str.match(/[\uAC00-\uD7AF]/g) || []).length;
    const hanja = (str.match(/[\u4E00-\u9FFF]/g) || []).length;
    score += hangul * 4 - hanja * 3;
  } else if (enc === "shift-jis") {
    const kana = (str.match(/[\u3040-\u30FF]/g) || []).length;
    const halfKana = (str.match(/[\uFF61-\uFF9F]/g) || []).length;
    const hanja = (str.match(/[\u4E00-\u9FFF]/g) || []).length;
    score += kana * 5 + hanja * 1 - halfKana * 2;
  } else if (enc === "windows-1252") {
    const latinAccent = (str.match(/[\u00C0-\u00FF\u20AC]/g) || []).length;
    const ctrlGarbage = (str.match(/[\u0080-\u009F]/g) || []).length;
    score += latinAccent * 3 - ctrlGarbage * 6;
  }
  return score;
}

/** 3. Garbled CSV Charset Auto-Detector, Trimmer & Deduplicator (UTF-8 / UTF-16 / EUC-KR / Shift-JIS / Windows-1252) */
export async function fixGarbledCsv(file, options = {}) {
  const { sourceEncoding = "auto", trimCells = true, deduplicate = true } = options;
  const buf = await file.arrayBuffer();
  const u8 = new Uint8Array(buf);

  let detected = sourceEncoding;
  let decoded = "";

  if (sourceEncoding === "auto") {
    // 1) Check BOMs (UTF-16LE / UTF-16BE / UTF-8) first
    if (u8.length >= 2 && u8[0] === 0xff && u8[1] === 0xfe) {
      decoded = new TextDecoder("utf-16le").decode(u8.subarray(2));
      detected = "UTF-16LE";
    } else if (u8.length >= 2 && u8[0] === 0xfe && u8[1] === 0xff) {
      decoded = new TextDecoder("utf-16be").decode(u8.subarray(2));
      detected = "UTF-16BE";
    } else {
      try {
        decoded = new TextDecoder("utf-8", { fatal: true }).decode(u8);
        detected = "UTF-8";
      } catch {
        // Script-plausibility scoring prevents EU Windows-1252 ("créé") from being misread as EUC-KR Hanja!
        const candidates = ["windows-1252", "euc-kr", "shift-jis"];
        let bestScore = -Infinity;
        for (const enc of candidates) {
          try {
            const str = new TextDecoder(enc, { fatal: false }).decode(u8);
            const sc = scoreLegacyDecoding(str, enc);
            if (sc > bestScore) {
              bestScore = sc;
              decoded = str;
              detected = enc.toUpperCase();
            }
          } catch {
            /* skip unsupported charset */
          }
        }
      }
    }
  } else {
    decoded = new TextDecoder(sourceEncoding, { fatal: false }).decode(u8);
    detected = sourceEncoding.toUpperCase();
  }

  let rows = parseCsvToObjects(decoded);
  const beforeCount = rows.length;

  if (trimCells && rows.length > 0) {
    rows = rows.map((r) => {
      const next = {};
      for (const [k, v] of Object.entries(r)) next[k.trim()] = typeof v === "string" ? v.trim() : v;
      return next;
    });
  }

  if (deduplicate && rows.length > 0) {
    const seen = new Set();
    rows = rows.filter((r) => {
      const sig = JSON.stringify(r);
      if (seen.has(sig)) return false;
      seen.add(sig);
      return true;
    });
  }

  const headers = rows.length > 0 ? Object.keys(rows[0]) : ["column_1"];
  const cleanCsv = "\uFEFF" + (rows.length > 0 ? serializeDelimited(headers, rows, ",") : decoded.replace(/^\uFEFF/, ""));
  const removedDups = beforeCount - rows.length;

  return [
    {
      blob: new Blob([cleanCsv], { type: "text/csv;charset=utf-8" }),
      name: replaceExt(file.name, "utf8-excel-ready.csv"),
      originalSize: file.size,
      note: `Detected ${detected} → UTF-8 BOM${removedDups > 0 ? ` · Removed ${removedDups} duplicate row(s)` : ""}`,
      previewText: cleanCsv.replace(/^\uFEFF/, "").slice(0, 1200),
    },
  ];
}

/** 4. Hardware-Accelerated File Checksum Verifier (SHA-256, SHA-512, SHA-1 & MD5) */
export async function computeFileChecksums(file, options = {}) {
  if (typeof crypto === "undefined" || !crypto.subtle) {
    throw new Error("WebCrypto SubtleCrypto requires a secure HTTPS (or localhost) context.");
  }
  const expected = (options.expectedHash || "").trim().toLowerCase();
  const buf = await file.arrayBuffer();

  const toHex = (ab) =>
    Array.from(new Uint8Array(ab))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

  const [sha256, sha512, sha1] = await Promise.all([
    crypto.subtle.digest("SHA-256", buf).then(toHex),
    crypto.subtle.digest("SHA-512", buf).then(toHex),
    crypto.subtle.digest("SHA-1", buf).then(toHex),
  ]);
  const md5 = md5Hex(new Uint8Array(buf));

  const matchStatus = expected
    ? [sha256, sha512, sha1, md5].includes(expected)
      ? "VERIFIED MATCH ✅"
      : "MISMATCH WARNING ❌"
    : "Computed Locally (0 B Uploaded)";

  const report = [
    `VaultFile Cryptographic Integrity Report`,
    `========================================`,
    `File Name : ${file.name}`,
    `File Size : ${file.size.toLocaleString()} bytes`,
    `Status    : ${matchStatus}`,
    ``,
    `SHA-256   : ${sha256}`,
    `SHA-512   : ${sha512}`,
    `SHA-1     : ${sha1}`,
    `MD5       : ${md5}`,
  ].join("\n");

  return [
    {
      blob: new Blob([report + "\n"], { type: "text/plain;charset=utf-8" }),
      name: `${file.name}.checksums.txt`,
      originalSize: file.size,
      note: `${matchStatus} · SHA-256: ${sha256.slice(0, 16)}…`,
      previewText: report,
    },
  ];
}

/** Pure-JS RFC 1321 MD5 implementation for legacy software ISO checksum verification */
function md5Hex(bytes) {
  const K = new Uint32Array(64);
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
  const S = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const bitLen = bytes.length * 8;
  const padLen = ((56 - ((bytes.length + 1) % 64) + 64) % 64) + 1;
  const buf = new Uint8Array(bytes.length + padLen + 8);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(buf.length - 8, bitLen >>> 0, true);
  dv.setUint32(buf.length - 4, Math.floor(bitLen / 0x100000000) >>> 0, true);

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  for (let off = 0; off < buf.length; off += 64) {
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      const M = dv.getUint32(off + g * 4, true);
      const sum = (A + F + K[i] + M) >>> 0;
      A = D;
      D = C;
      C = B;
      B = (B + ((sum << S[i]) | (sum >>> (32 - S[i])))) >>> 0;
    }
    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  const out = new ArrayBuffer(16);
  const odv = new DataView(out);
  [a0, b0, c0, d0].forEach((v, i) => odv.setUint32(i * 4, v, true));
  return Array.from(new Uint8Array(out)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const MIME_TO_EXT = {
  "image/svg+xml": "svg",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "application/pdf": "pdf",
  "application/json": "json",
  "application/zip": "zip",
  "application/octet-stream": "bin",
  "text/plain": "txt",
  "text/html": "html",
  "text/csv": "csv",
  "text/css": "css",
  "text/javascript": "js",
  "audio/wav": "wav",
  "audio/mpeg": "mp3",
};

/** 5. Base64 & CSS/HTML Data URI Encoder / Decoder */
export async function processBase64File(file, options = {}) {
  const { direction = "encode" } = options;
  if (direction === "decode") {
    const rawText = (await file.text()).trim();
    const m = /^data:([^;,]+)(?:;[^,]*)?;base64,(.+)$/s.exec(rawText);
    const mime = m ? m[1].trim().toLowerCase() : "application/octet-stream";
    let b64 = (m ? m[2] : rawText).replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
    if (b64.length % 4) b64 += "=".repeat(4 - (b64.length % 4));
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const ext = MIME_TO_EXT[mime] || mime.split("/")[1]?.split("+")[0]?.replace(/[^a-z0-9]/gi, "") || "bin";
    return [
      {
        blob: new Blob([bytes], { type: mime }),
        name: replaceExt(file.name, ext),
        originalSize: file.size,
        note: `Decoded Base64 → ${bytes.byteLength.toLocaleString()} bytes (${mime})`,
      },
    ];
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  const b64 = btoa(binary);
  const mime = file.type || "application/octet-stream";
  const dataUri = `data:${mime};base64,${b64}`;

  return [
    {
      blob: new Blob([dataUri], { type: "text/plain;charset=utf-8" }),
      name: `${file.name}.data-uri.txt`,
      originalSize: file.size,
      note: `Data URI (${dataUri.length.toLocaleString()} chars)`,
      previewText: dataUri.slice(0, 1000),
    },
  ];
}

/** 6. Markdown to Styled Clean HTML & Executive PDF */
export async function convertMarkdownDocument(file, options = {}) {
  const { outputFormat = "pdf" } = options;
  const md = await file.text();

  if (outputFormat === "html") {
    const bodyHtml = renderSimpleMarkdownToHtml(md);
    const docHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>${escapeHtml(file.name.replace(/\.md$/i, ""))}</title>
<style>
  body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:760px;margin:48px auto;padding:0 24px;line-height:1.7;color:#0f172a;}
  h1,h2,h3{letter-spacing:-0.02em;color:#020617;}
  h1{border-bottom:2px solid #e2e8f0;padding-bottom:12px;}
  blockquote{margin:16px 0;padding:12px 18px;border-left:4px solid #10b981;background:#f0fdf4;border-radius:0 8px 8px 0;}
  code{background:#f1f5f9;padding:2px 6px;border-radius:5px;font-size:0.92em;}
  pre{background:#0f172a;color:#f8fafc;padding:16px;border-radius:10px;overflow-x:auto;}
  pre code{background:none;color:inherit;padding:0;}
</style>
</head>
<body>${bodyHtml}</body>
</html>`;
    return [
      {
        blob: new Blob([docHtml], { type: "text/html;charset=utf-8" }),
        name: replaceExt(file.name, "html"),
        originalSize: file.size,
        note: "Standalone styled HTML5 document",
        previewText: docHtml.slice(0, 1200),
      },
    ];
  }

  // Export clean executive PDF via pdf-lib (with full Unicode Canvas page fallback for KR/JP/ZH/EU scripts!)
  const PDFLib = window.PDFLib;
  if (!PDFLib) throw new Error("PDF engine initializing.");
  const pdfDoc = await PDFLib.PDFDocument.create();

  if (!/^[\x09\x0A\x0D\x20-\x7E\xA0-\xFF]*$/.test(md) && typeof document !== "undefined") {
    const lines = md.split(/\r?\n/);
    const pageW = 1190;
    const pageH = 1684;
    const fontSans = 'system-ui, -apple-system, "Noto Sans KR", "Noto Sans JP", sans-serif';
    let c = document.createElement("canvas");
    c.width = pageW;
    c.height = pageH;
    let ctx = c.getContext("2d");
    const initCanvas = () => {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, pageW, pageH);
      return 110;
    };
    const flushPage = async () => {
      const pngBlob = await new Promise((r) => c.toBlob(r, "image/png"));
      const img = await pdfDoc.embedPng(await pngBlob.arrayBuffer());
      const p = pdfDoc.addPage([595.28, 841.89]);
      p.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
    };
    let cy = initCanvas();
    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) {
        cy += 22;
        continue;
      }
      if (cy > pageH - 120) {
        await flushPage();
        cy = initCanvas();
      }
      if (trimmed.startsWith("# ")) {
        ctx.fillStyle = "#0f172a";
        ctx.font = `800 40px ${fontSans}`;
        ctx.fillText(trimmed.slice(2), 96, cy, pageW - 192);
        cy += 58;
      } else if (trimmed.startsWith("## ")) {
        ctx.fillStyle = "#059669";
        ctx.font = `700 30px ${fontSans}`;
        ctx.fillText(trimmed.slice(3), 96, cy, pageW - 192);
        cy += 44;
      } else if (trimmed.startsWith("> ")) {
        ctx.fillStyle = "#10b981";
        ctx.fillRect(96, cy - 24, 6, 30);
        ctx.fillStyle = "#334155";
        ctx.font = `600 22px ${fontSans}`;
        ctx.fillText(trimmed.slice(2).replace(/\*\*/g, ""), 116, cy, pageW - 212);
        cy += 36;
      } else {
        const clean = trimmed.replace(/\*\*(.*?)\*\*/g, "$1").replace(/`(.*?)`/g, "$1");
        ctx.fillStyle = "#1e293b";
        ctx.font = `400 22px ${fontSans}`;
        let cur = "";
        for (const ch of [...clean]) {
          if (cur && ctx.measureText(cur + ch).width > pageW - 192) {
            ctx.fillText(cur, 96, cy);
            cy += 34;
            if (cy > pageH - 120) {
              await flushPage();
              cy = initCanvas();
              ctx.fillStyle = "#1e293b";
              ctx.font = `400 22px ${fontSans}`;
            }
            cur = ch;
          } else {
            cur += ch;
          }
        }
        if (cur) {
          ctx.fillText(cur, 96, cy);
          cy += 34;
        }
      }
    }
    await flushPage();
    c.width = 0;
    c.height = 0;
    const outBytes = await pdfDoc.save();
    return [
      {
        blob: new Blob([outBytes], { type: "application/pdf" }),
        name: replaceExt(file.name, "pdf"),
        originalSize: file.size,
        note: `${pdfDoc.getPageCount()} page(s) · Full Unicode Styled PDF`,
      },
    ];
  }

  const fontBold = await pdfDoc.embedFont(PDFLib.StandardFonts.HelveticaBold);
  const fontReg = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);

  let page = pdfDoc.addPage([595.28, 841.89]);
  let y = 788;
  const ensureSpace = (need) => {
    if (y - need < 54) {
      page = pdfDoc.addPage([595.28, 841.89]);
      y = 788;
    }
  };

  for (const rawLine of md.split(/\r?\n/)) {
    const line = rawLine.replace(/[^\x09\x20-\x7E\xA0-\xFF]/g, "");
    if (!line.trim()) {
      y -= 10;
      continue;
    }
    if (line.startsWith("# ")) {
      ensureSpace(34);
      page.drawText(line.slice(2).trim().slice(0, 62), { x: 48, y, size: 20, font: fontBold, color: PDFLib.rgb(0.05, 0.08, 0.14) });
      y -= 28;
    } else if (line.startsWith("## ")) {
      ensureSpace(26);
      page.drawText(line.slice(3).trim().slice(0, 72), { x: 48, y, size: 14.5, font: fontBold, color: PDFLib.rgb(0.06, 0.45, 0.34) });
      y -= 22;
    } else if (line.startsWith("> ")) {
      ensureSpace(22);
      page.drawRectangle({ x: 48, y: y - 4, width: 3, height: 15, color: PDFLib.rgb(0.06, 0.72, 0.5) });
      page.drawText(line.slice(2).replace(/\*\*/g, "").slice(0, 84), { x: 58, y, size: 10.5, font: fontBold, color: PDFLib.rgb(0.2, 0.28, 0.36) });
      y -= 18;
    } else {
      const clean = line.replace(/\*\*(.*?)\*\*/g, "$1").replace(/`(.*?)`/g, "$1");
      for (let pos = 0; pos < clean.length; pos += 88) {
        ensureSpace(16);
        page.drawText(clean.slice(pos, pos + 88), { x: 48, y, size: 10.5, font: fontReg, color: PDFLib.rgb(0.16, 0.2, 0.26) });
        y -= 15;
      }
    }
  }

  const outBytes = await pdfDoc.save();
  return [
    {
      blob: new Blob([outBytes], { type: "application/pdf" }),
      name: replaceExt(file.name, "pdf"),
      originalSize: file.size,
      note: `${pdfDoc.getPageCount()} page(s) · Styled PDF`,
    },
  ];
}

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function formatInlineMd(s) {
  return escapeHtml(s)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" rel="noopener">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

function renderSimpleMarkdownToHtml(md) {
  const lines = String(md || "").split(/\r?\n/);
  const out = [];
  let inCode = false;
  let codeBuf = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) { out.push("</ul>"); inUl = false; }
    if (inOl) { out.push("</ol>"); inOl = false; }
  };

  for (const line of lines) {
    if (/^```/.test(line.trim())) {
      closeLists();
      if (!inCode) {
        inCode = true;
        codeBuf = [];
      } else {
        out.push(`<pre><code>${escapeHtml(codeBuf.join("\n"))}</code></pre>`);
        inCode = false;
      }
      continue;
    }
    if (inCode) {
      codeBuf.push(line);
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      if (inOl) { out.push("</ol>"); inOl = false; }
      if (!inUl) { out.push("<ul>"); inUl = true; }
      out.push(`<li>${formatInlineMd(line.replace(/^[-*]\s+/, ""))}</li>`);
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      if (inUl) { out.push("</ul>"); inUl = false; }
      if (!inOl) { out.push("<ol>"); inOl = true; }
      out.push(`<li>${formatInlineMd(line.replace(/^\d+\.\s+/, ""))}</li>`);
      continue;
    }
    closeLists();
    if (line.startsWith("### ")) out.push(`<h3>${formatInlineMd(line.slice(4))}</h3>`);
    else if (line.startsWith("## ")) out.push(`<h2>${formatInlineMd(line.slice(3))}</h2>`);
    else if (line.startsWith("# ")) out.push(`<h1>${formatInlineMd(line.slice(2))}</h1>`);
    else if (line.startsWith("> ")) out.push(`<blockquote>${formatInlineMd(line.slice(2))}</blockquote>`);
    else if (line.trim()) out.push(`<p>${formatInlineMd(line)}</p>`);
  }
  if (inCode) out.push(`<pre><code>${escapeHtml(codeBuf.join("\n"))}</code></pre>`);
  closeLists();
  return out.join("\n");
}

function safeHexColor(val, fallback) {
  const s = String(val || "").trim();
  return /^#[0-9a-f]{3,8}$/i.test(s) ? s : fallback;
}

/**
 * 7. Pure-JS Scannable ISO/IEC 18004 QR Code Generator (Byte Mode, ECC Level L, Versions 1–9 up to 230 UTF-8 bytes)
 * Outputs crisp vector SVG or print-ready 1024px PNG — zero external tracking or expiring redirect links!
 */
export async function generateQrCodeFiles(options = {}) {
  const {
    payload = "https://ddukkit.com/files/",
    fgColor = "#0f172a",
    bgColor = "#ffffff",
    outputFormat = "png",
    sizePx = 1024,
  } = options;

  const safeFg = safeHexColor(fgColor, "#0f172a");
  const safeBg = safeHexColor(bgColor, "#ffffff");
  const safePx = Math.max(256, Math.min(2048, Number(sizePx) || 1024));

  const textBytes = new TextEncoder().encode(String(payload || "https://ddukkit.com/files/"));
  if (textBytes.length > 230) {
    throw new Error("QR payload exceeds 230 UTF-8 bytes; please shorten the URL or text.");
  }

  const matrix = encodeQrMatrixLevelL(textBytes);
  const modules = matrix.length;
  const quiet = 4;
  const total = modules + quiet * 2;

  let rects = "";
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      if (matrix[r][c]) {
        rects += `<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1" rx="0.16"/>`;
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${safePx}" height="${safePx}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${safeBg}"/><g fill="${safeFg}">${rects}</g></svg>`;

  if (outputFormat === "svg") {
    return [
      {
        blob: new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
        name: "vaultfile-qrcode.svg",
        originalSize: textBytes.length,
        note: `Vector SVG (${modules}×${modules} ISO QR Matrix · Zero Expiration)`,
      },
    ];
  }

  const canvas = document.createElement("canvas");
  canvas.width = safePx;
  canvas.height = safePx;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = safeBg;
  ctx.fillRect(0, 0, safePx, safePx);
  const cell = safePx / total;
  ctx.fillStyle = safeFg;
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      if (matrix[r][c]) {
        ctx.fillRect(Math.floor((c + quiet) * cell), Math.floor((r + quiet) * cell), Math.ceil(cell), Math.ceil(cell));
      }
    }
  }
  const pngBlob = await new Promise((res) => canvas.toBlob(res, "image/png"));
  return [
    {
      blob: pngBlob,
      name: "vaultfile-qrcode.png",
      originalSize: textBytes.length,
      note: `${safePx}×${safePx}px Print-Ready PNG · Direct Offline Payload`,
    },
  ];
}

// ISO/IEC 18004 Level-L Version Table (V1..V9: up to 230 UTF-8 bytes)
const QR_V_TABLE = [
  null,
  { totalCw: 26, dataCw: 19, ecCw: 7, align: [] },
  { totalCw: 44, dataCw: 34, ecCw: 10, align: [6, 18] },
  { totalCw: 70, dataCw: 55, ecCw: 15, align: [6, 22] },
  { totalCw: 100, dataCw: 80, ecCw: 20, align: [6, 26] },
  { totalCw: 134, dataCw: 108, ecCw: 26, align: [6, 30] },
  { totalCw: 172, dataCw: 136, ecCw: 18, blocks: 2, align: [6, 34] },
  { totalCw: 196, dataCw: 156, ecCw: 20, blocks: 2, align: [6, 22, 38], vInfo: 0x07c94 },
  { totalCw: 242, dataCw: 194, ecCw: 24, blocks: 2, align: [6, 24, 42], vInfo: 0x085bc },
  { totalCw: 292, dataCw: 232, ecCw: 30, blocks: 2, align: [6, 26, 46], vInfo: 0x09a99 },
];

function encodeQrMatrixLevelL(bytes) {
  let ver = 1;
  while (ver <= 9 && QR_V_TABLE[ver].dataCw < bytes.length + 2) ver++;
  const spec = QR_V_TABLE[ver];
  const blocks = spec.blocks || 1;
  const dataPerBlock = spec.dataCw / blocks;

  // Bitstream: Byte mode (0100) + 8-bit char count + payload + terminator + pad 0xEC/0x11
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);
  pushBits(0, Math.min(4, spec.dataCw * 8 - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);

  const dataWords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let w = 0;
    for (let j = 0; j < 8; j++) w = (w << 1) | bits[i + j];
    dataWords.push(w);
  }
  let padToggle = 0;
  while (dataWords.length < spec.dataCw) {
    dataWords.push(padToggle % 2 === 0 ? 0xec : 0x11);
    padToggle++;
  }

  // Reed-Solomon GF(256) with primitive polynomial 0x11D
  const dataBlocks = [];
  const ecBlocks = [];
  for (let b = 0; b < blocks; b++) {
    const slice = dataWords.slice(b * dataPerBlock, (b + 1) * dataPerBlock);
    dataBlocks.push(slice);
    ecBlocks.push(rsComputeRemainder(slice, spec.ecCw));
  }

  const finalCw = [];
  for (let i = 0; i < dataPerBlock; i++) {
    for (let b = 0; b < blocks; b++) finalCw.push(dataBlocks[b][i]);
  }
  for (let i = 0; i < spec.ecCw; i++) {
    for (let b = 0; b < blocks; b++) finalCw.push(ecBlocks[b][i]);
  }

  const size = ver * 4 + 17;
  const grid = Array.from({ length: size }, () => new Uint8Array(size));
  const reserved = Array.from({ length: size }, () => new Uint8Array(size));

  const setMod = (r, c, dark) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      grid[r][c] = dark ? 1 : 0;
      reserved[r][c] = 1;
    }
  };

  const placeFinder = (row, col) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const inside =
          dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setMod(row + dr, col + dc, inside);
      }
    }
  };
  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Alignment patterns
  for (const ar of spec.align) {
    for (const ac of spec.align) {
      if (reserved[ar][ac]) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          setMod(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
    }
  }

  // Timing lines
  for (let i = 8; i < size - 8; i++) {
    if (!reserved[6][i]) setMod(6, i, i % 2 === 0);
    if (!reserved[i][6]) setMod(i, 6, i % 2 === 0);
  }
  setMod(size - 8, 8, true); // Dark module

  // Reserve format info slots
  for (let i = 0; i < 9; i++) {
    if (!reserved[8][i]) reserved[8][i] = 1;
    if (!reserved[i][8]) reserved[i][8] = 1;
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][size - 1 - i] = 1;
    reserved[size - 1 - i][8] = 1;
  }
  if (ver >= 7) {
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 3; j++) {
        reserved[i][size - 11 + j] = 1;
        reserved[size - 11 + j][i] = 1;
      }
    }
  }

  // Zigzag placement + Mask 0 ((r + c) % 2 === 0)
  let bitIdx = 0;
  const totalBits = finalCw.length * 8;
  let upward = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!reserved[r][c]) {
          let bit = 0;
          if (bitIdx < totalBits) {
            bit = (finalCw[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
          if ((r + c) % 2 === 0) bit ^= 1; // Mask pattern 000
          grid[r][c] = bit;
        }
      }
    }
    upward = !upward;
  }

  // Precomputed BCH Format bits for ECC Level L (01) + Mask 000 => 0x77C4
  const fmt = 0x77c4;
  const fmtBit = (i) => (fmt >>> i) & 1;
  for (let i = 0; i <= 5; i++) grid[8][i] = fmtBit(14 - i);
  grid[8][7] = fmtBit(8);
  grid[8][8] = fmtBit(7);
  grid[7][8] = fmtBit(6);
  for (let i = 0; i < 6; i++) grid[5 - i][8] = fmtBit(5 - i);
  for (let i = 0; i < 8; i++) grid[8][size - 1 - i] = fmtBit(i);
  for (let i = 0; i < 7; i++) grid[size - 1 - i][8] = fmtBit(14 - i);

  if (spec.vInfo) {
    const vInfo = spec.vInfo;
    for (let i = 0; i < 18; i++) {
      const b = (vInfo >>> i) & 1;
      const a = Math.floor(i / 3);
      const m = (i % 3) + size - 11;
      grid[a][m] = b;
      grid[m][a] = b;
    }
  }
  return grid;
}

function rsComputeRemainder(data, degree) {
  const exp = new Uint8Array(512);
  const log = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    exp[i] = x;
    log[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) exp[i] = exp[i - 255];
  const mul = (a, b) => (a === 0 || b === 0 ? 0 : exp[log[a] + log[b]]);

  let gen = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(gen.length + 1).fill(0);
    const root = exp[i];
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= mul(gen[j], root);
    }
    gen = next;
  }

  const rem = new Uint8Array(degree);
  for (const byte of data) {
    const factor = byte ^ rem[0];
    rem.copyWithin(0, 1);
    rem[degree - 1] = 0;
    for (let j = 0; j < degree; j++) {
      rem[j] ^= mul(gen[j + 1], factor);
    }
  }
  return Array.from(rem);
}
