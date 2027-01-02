/**
 * VaultFile Wave 4 — High-CPC Global Niche Client-Side Engines (100% Browser RAM · 0 Bytes Uploaded)
 *
 *  1. batesStampPdfFiles            — Multi-PDF Sequential Legal Bates Numbering + Confidential Legend + Bates Index CSV
 *  2. anonymizeCsvPiiSpreadsheet    — RFC 4180 GDPR/HIPAA Column-Aware CSV Anonymizer (Token / Salted SHA-256 / Partial / Mock / Drop)
 *  3. sanitizeHarAndEnvSecrets      — Chrome/Datadog HAR 1.2 & .env Secret/Cookie/Authorization/JWT Sanitizer
 *  4. formatEcommerceProductPhotos  — Amazon 2000×2000 / Shopify 2048 WebP / Etsy / eBay / SmartStore Pure-White Product Studio
 */

import { decodeImageFile, replaceExt, resolveMime } from "./image-exif.js?v=20270102v7";

function isWinAnsiSafe(str) {
  return /^[\x09\x0A\x0D\x20-\x7E\xA0-\xFF]*$/.test(String(str || ""));
}

async function renderTextStampPng(text, fontSizePx = 22, color = "#0f172a", bgColor = "rgba(255,255,255,0.88)") {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d");
  const font = `700 ${fontSizePx}px system-ui, -apple-system, "Segoe UI", "Malgun Gothic", sans-serif`;
  ctx.font = font;
  const tw = Math.ceil(ctx.measureText(text).width);
  const padX = Math.round(fontSizePx * 0.45);
  const padY = Math.round(fontSizePx * 0.3);
  c.width = Math.max(40, tw + padX * 2);
  c.height = Math.max(24, Math.ceil(fontSizePx * 1.35) + padY * 2);
  if (bgColor) {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, c.width, c.height);
  }
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";
  ctx.fillText(text, padX, c.height / 2);
  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  const w = c.width;
  const h = c.height;
  c.width = 0;
  c.height = 0;
  return { bytes: await blob.arrayBuffer(), width: w, height: h };
}

function escapeCsvCell(val) {
  const s = String(val ?? "");
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/** 1. Multi-PDF Sequential Legal Bates Numbering & Exhibit Index CSV */
export async function batesStampPdfFiles(files, options = {}) {
  const PDFLib = window.PDFLib;
  if (!PDFLib) throw new Error("PDF engine (pdf-lib) is still loading.");
  if (!files || files.length === 0) throw new Error("Please select at least one PDF file to Bates stamp.");

  const {
    prefix = "CONF-",
    startNumber = 1,
    digits = 6,
    suffix = "",
    position = "bottom-right",
    confidentialText = "CONFIDENTIAL — SUBJECT TO PROTECTIVE ORDER",
    fontSize = 10,
  } = options;

  let counter = Math.max(0, Math.floor(Number(startNumber) || 1));
  const padDigits = Math.min(10, Math.max(3, Math.floor(Number(digits) || 6)));
  const ptSize = Math.min(18, Math.max(7, Number(fontSize) || 10));
  const cleanPrefix = String(prefix ?? "");
  const cleanSuffix = String(suffix ?? "");
  const cleanLegend = String(confidentialText ?? "").trim();

  const out = [];
  const indexRows = [["Source_File", "Page_Count", "Start_Bates", "End_Bates", "Confidential_Legend"]];
  const totalStartNum = counter;

  for (const file of files) {
    let doc;
    try {
      doc = await PDFLib.PDFDocument.load(await file.arrayBuffer());
      if (doc.isEncrypted) {
        throw new Error(`"${file.name}" is password-protected. Please unlock it before Bates stamping.`);
      }
    } catch (err) {
      const msg = String(err?.message || err || "");
      if (/encrypt|password/i.test(msg)) {
        throw new Error(`"${file.name}" is password-protected. Please unlock it before Bates stamping.`);
      }
      throw err;
    }

    const font = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    const pages = doc.getPages();
    const firstBates = `${cleanPrefix}${String(counter).padStart(padDigits, "0")}${cleanSuffix}`;
    let lastBates = firstBates;

    for (const page of pages) {
      const { width, height } = page.getSize();
      const batesStr = `${cleanPrefix}${String(counter).padStart(padDigits, "0")}${cleanSuffix}`;
      lastBates = batesStr;
      counter++;

      const marginX = 28;
      const marginY = 18;

      if (isWinAnsiSafe(batesStr)) {
        const textW = font.widthOfTextAtSize(batesStr, ptSize);
        const x = position.includes("left") ? marginX : Math.max(marginX, width - textW - marginX);
        const y = position.includes("top") ? height - marginY - ptSize : marginY;
        page.drawRectangle({
          x: x - 4,
          y: y - 3,
          width: textW + 8,
          height: ptSize + 6,
          color: PDFLib.rgb(1, 1, 1),
          opacity: 0.9,
        });
        page.drawText(batesStr, {
          x,
          y,
          size: ptSize,
          font,
          color: PDFLib.rgb(0.06, 0.09, 0.16),
        });
      } else {
        const stamp = await renderTextStampPng(batesStr, Math.round(ptSize * 2.2));
        const img = await doc.embedPng(stamp.bytes);
        const drawW = stamp.width / 2.2;
        const drawH = stamp.height / 2.2;
        const x = position.includes("left") ? marginX : Math.max(marginX, width - drawW - marginX);
        const y = position.includes("top") ? height - marginY - drawH : marginY - 2;
        page.drawImage(img, { x, y, width: drawW, height: drawH });
      }

      if (cleanLegend) {
        const legSize = Math.max(7.5, ptSize - 1.5);
        if (isWinAnsiSafe(cleanLegend)) {
          const legW = font.widthOfTextAtSize(cleanLegend, legSize);
          const lx = position.includes("left") ? Math.max(marginX, width - legW - marginX) : marginX;
          const ly = position.includes("top") ? height - marginY - legSize : marginY;
          page.drawRectangle({
            x: lx - 3,
            y: ly - 2,
            width: legW + 6,
            height: legSize + 5,
            color: PDFLib.rgb(1, 1, 1),
            opacity: 0.85,
          });
          page.drawText(cleanLegend, {
            x: lx,
            y: ly,
            size: legSize,
            font,
            color: PDFLib.rgb(0.65, 0.1, 0.1),
          });
        } else {
          const stamp = await renderTextStampPng(cleanLegend, Math.round(legSize * 2.2), "#991b1b");
          const img = await doc.embedPng(stamp.bytes);
          const drawW = stamp.width / 2.2;
          const drawH = stamp.height / 2.2;
          const lx = position.includes("left") ? Math.max(marginX, width - drawW - marginX) : marginX;
          const ly = position.includes("top") ? height - marginY - drawH : marginY - 2;
          page.drawImage(img, { x: lx, y: ly, width: drawW, height: drawH });
        }
      }
    }

    const bytes = await doc.save({ useObjectStreams: true });
    const outName = replaceExt(file.name, `${firstBates.replace(/[^A-Za-z0-9_-]/g, "")}.pdf`);
    out.push({
      blob: new Blob([bytes], { type: "application/pdf" }),
      name: outName,
      originalSize: file.size,
      note: `Stamped ${pages.length} page(s): ${firstBates} → ${lastBates}`,
    });
    indexRows.push([file.name, String(pages.length), firstBates, lastBates, cleanLegend || "None"]);
  }

  const totalPages = counter - totalStartNum;
  const csvBody = indexRows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n") + "\r\n";
  const csvWithBom = new Blob(["\uFEFF" + csvBody], { type: "text/csv;charset=utf-8" });
  out.push({
    blob: csvWithBom,
    name: "bates-discovery-index.csv",
    note: `Discovery Index Log · ${files.length} PDF(s) · ${totalPages} total Bates-numbered page(s)`,
    previewText: csvBody.trim(),
  });

  return out;
}

/** RFC 4180 CSV parser supporting quoted fields, escaped quotes, and comma/semicolon/tab delimiters */
function parseCsvRfc4180(rawText) {
  const clean = String(rawText || "").replace(/^\uFEFF/, "");
  const firstLine = clean.split(/\r?\n/)[0] || "";
  const commas = (firstLine.match(/,/g) || []).length;
  const semis = (firstLine.match(/;/g) || []).length;
  const tabs = (firstLine.match(/\t/g) || []).length;
  const delim = tabs > commas && tabs > semis ? "\t" : semis > commas ? ";" : ",";

  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(cell);
      cell = "";
    } else if (ch === "\r") {
      if (clean[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return { delim, rows: rows.filter((r) => r.some((c) => c.trim() !== "")) };
}

const PII_HEADER_PATTERNS = [
  { kind: "EMAIL", re: /e[-_ ]?mail|mail_addr/i },
  { kind: "PHONE", re: /phone|mobile|cell|tel|fax|연락처|전화/i },
  { kind: "NAME", re: /^(full_?)?name$|first_?name|last_?name|^(customer|client|patient|employee|user)(_?name)?$|성명|이름|氏名/i },
  { kind: "SSN", re: /ssn|social|resident|rrn|tax_?id|tin|national_?id|주민/i },
  { kind: "IBAN", re: /iban|bank_?acct|account_?num|routing|계좌/i },
  { kind: "CARD", re: /card|cc_?num|pan|credit/i },
  { kind: "IP", re: /^ip(_?addr(ess)?)?$/i },
  { kind: "ADDRESS", re: /address|street|home_?addr|zip|postal|주소/i },
  { kind: "DOB", re: /dob|birth|생년월일/i },
];

const MOCK_FIRST = ["Alex", "Jordan", "Taylor", "Morgan", "Casey", "Riley", "Avery", "Quinn", "Devon", "Harper", "Rowan", "Sage"];
const MOCK_LAST = ["Mercer", "Vance", "Lin", "Patel", "Sato", "Weber", "Moreau", "Kim", "Silva", "Nowak", "Rossi", "Brooks"];

async function sha256ShortHex(text) {
  const bytes = new TextEncoder().encode(text);
  const cryptoApi = globalThis.crypto?.subtle;
  if (cryptoApi) {
    const hash = await cryptoApi.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(hash))
      .slice(0, 6)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let h = 0x811c9dc5;
  for (const b of bytes) {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

function partialMaskCell(val, kind) {
  const s = String(val || "").trim();
  if (!s) return "";
  if (kind === "EMAIL" || s.includes("@")) {
    const [u, d = ""] = s.split("@");
    const uMask = u.length <= 2 ? `${u[0] || "*"}*` : `${u.slice(0, 2)}${"*".repeat(Math.min(5, u.length - 2))}`;
    const dParts = d.split(".");
    const dMask = dParts[0] ? `${dParts[0][0]}***${dParts.length > 1 ? "." + dParts.slice(1).join(".") : ""}` : "***";
    return `${uMask}@${dMask}`;
  }
  if (s.length <= 4) return "****";
  return `${"*".repeat(Math.min(8, s.length - 4))}${s.slice(-4)}`;
}

/** 2. GDPR / HIPAA Column-Aware CSV & Spreadsheet PII Anonymizer */
export async function anonymizeCsvPiiSpreadsheet(files, options = {}) {
  const {
    rawCsv = "",
    maskMode = "token",
    targetColumns = "auto",
    saltKey = "vf-gdpr-2027",
    includeKeyMap = true,
  } = options;

  let sourceName = "spreadsheet.csv";
  let text = "";
  let origSize = 0;

  if (files && files.length > 0 && files[0].size > 0) {
    sourceName = files[0].name;
    text = await files[0].text();
    origSize = files[0].size;
  } else {
    text = String(rawCsv || "");
    origSize = new Blob([text]).size;
  }

  const { rows } = parseCsvRfc4180(text);
  if (rows.length < 2) {
    throw new Error("CSV must include a header row and at least one data row.");
  }

  const headers = rows[0].map((h) => h.trim());
  const dataRows = rows.slice(1);

  // Determine which columns to anonymize
  const colKinds = new Map();
  const customSpec = String(targetColumns || "auto").trim();
  if (!customSpec || /^auto$/i.test(customSpec)) {
    headers.forEach((h, idx) => {
      const match = PII_HEADER_PATTERNS.find((p) => p.re.test(h));
      if (match) colKinds.set(idx, match.kind);
      else {
        // Content sniff first 5 non-empty rows for email/IBAN/SSN patterns
        const sample = dataRows.slice(0, 5).map((r) => String(r[idx] || ""));
        if (sample.some((v) => /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(v))) colKinds.set(idx, "EMAIL");
        else if (sample.some((v) => /\b\d{3}-\d{2}-\d{4}\b/.test(v))) colKinds.set(idx, "SSN");
        else if (sample.some((v) => /\b[A-Z]{2}\d{2}[A-Z0-9]{10,26}\b/.test(v.replace(/\s+/g, "")))) colKinds.set(idx, "IBAN");
      }
    });
  } else {
    const wanted = customSpec
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    headers.forEach((h, idx) => {
      if (wanted.includes(h.toLowerCase())) {
        const match = PII_HEADER_PATTERNS.find((p) => p.re.test(h));
        colKinds.set(idx, match ? match.kind : "PII");
      }
    });
  }

  if (colKinds.size === 0) {
    throw new Error("No PII columns matched. Specify column names in 'Target Columns' (e.g. email, phone, name) or use 'auto'.");
  }

  const outHeaders = maskMode === "drop" ? headers.filter((_, idx) => !colKinds.has(idx)) : headers.slice();
  const valueMap = new Map(); // key: `${kind}:${raw}` -> masked
  const kindSeq = new Map();
  let cellsMasked = 0;
  const outRows = [outHeaders];

  for (const row of dataRows) {
    const nextRow = [];
    for (let idx = 0; idx < headers.length; idx++) {
      const rawVal = row[idx] ?? "";
      const kind = colKinds.get(idx);
      if (!kind) {
        nextRow.push(rawVal);
        continue;
      }
      if (maskMode === "drop") {
        cellsMasked++;
        continue;
      }
      const trimmed = String(rawVal).trim();
      if (!trimmed) {
        nextRow.push("");
        continue;
      }
      cellsMasked++;
      const mapKey = `${kind}:${trimmed}`;
      if (valueMap.has(mapKey)) {
        nextRow.push(valueMap.get(mapKey));
        continue;
      }

      const seq = (kindSeq.get(kind) || 0) + 1;
      kindSeq.set(kind, seq);
      let masked;
      if (maskMode === "sha256") {
        const hex = await sha256ShortHex(`${saltKey}:${kind}:${trimmed}`);
        masked = `${kind.toLowerCase()}_${hex}`;
      } else if (maskMode === "partial") {
        masked = partialMaskCell(trimmed, kind);
      } else if (maskMode === "synthetic") {
        const fn = MOCK_FIRST[(seq - 1) % MOCK_FIRST.length];
        const ln = MOCK_LAST[(seq * 3 - 1) % MOCK_LAST.length];
        if (kind === "EMAIL") masked = `${fn.toLowerCase()}.${ln.toLowerCase()}${seq}@example.test`;
        else if (kind === "PHONE") masked = `+1-555-01${String(seq % 100).padStart(2, "0")}`;
        else if (kind === "NAME") masked = `${fn} ${ln}`;
        else if (kind === "IBAN") masked = `DE00TEST0000000000${String(seq).padStart(4, "0")}`;
        else if (kind === "SSN") masked = `000-00-${String(1000 + seq).slice(-4)}`;
        else if (kind === "IP") masked = `192.0.2.${(seq % 250) + 1}`;
        else masked = `MOCK_${kind}_${seq}`;
      } else {
        masked = `[${kind}_${seq}]`;
      }
      valueMap.set(mapKey, masked);
      nextRow.push(masked);
    }
    outRows.push(nextRow);
  }

  const csvOut = outRows.map((r) => r.map(escapeCsvCell).join(",")).join("\r\n") + "\r\n";
  const maskedColNames = [...colKinds.entries()].map(([i, k]) => `${headers[i]} (${k})`);
  const previewLines = outRows
    .slice(0, 8)
    .map((r) => r.join(", "))
    .join("\n");

  const results = [
    {
      blob: new Blob(["\uFEFF" + csvOut], { type: "text/csv;charset=utf-8" }),
      name: replaceExt(sourceName, "anonymized.csv"),
      originalSize: origSize,
      note: `${dataRows.length} rows preserved · ${colKinds.size} PII column(s) [${maskedColNames.join(", ")}] · ${cellsMasked} cells anonymized (${maskMode})`,
      previewText: `# Anonymized Columns (${colKinds.size}): ${maskedColNames.join(", ")}\n# Rows: ${dataRows.length} · Cells Masked: ${cellsMasked} · Mode: ${maskMode}\n\n${previewLines}`,
    },
  ];

  if (includeKeyMap && maskMode !== "drop" && valueMap.size > 0) {
    const mapObj = {
      warning: "KEEP THIS FILE STRICTLY LOCAL — NEVER UPLOAD TO EXTERNAL AI OR VENDORS",
      mode: maskMode,
      columns: maskedColNames,
      mapping: Object.fromEntries([...valueMap.entries()].map(([k, v]) => [v, k.slice(k.indexOf(":") + 1)])),
    };
    results.push({
      blob: new Blob([JSON.stringify(mapObj, null, 2)], { type: "application/json;charset=utf-8" }),
      name: replaceExt(sourceName, "reid-key-map.local.json"),
      note: `Local-only re-identification key map (${valueMap.size} unique tokens)`,
    });
  }

  return results;
}

const SENSITIVE_HEADER_RE = /^(authorization|proxy-authorization|cookie|set-cookie|x-api-key|api-key|x-auth-token|x-csrf-token|x-xsrf-token|x-session-token|x-access-token|x-amz-security-token|x-amz-credential|x-stripe-auth|x-supabase-auth|cf-access-jwt-assertion|private-token)$/i;
const SENSITIVE_PARAM_RE = /^(access_token|id_token|refresh_token|token|api_?key|key|secret|client_secret|password|passwd|pwd|code|auth|sig|signature|session(_id)?|jwt|bearer|x-amz-signature|x-amz-credential)$/i;
const JWT_TOKEN_RE = /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g;

function scrubSecretTextPayload(str, stats) {
  let out = String(str || "");
  const countReplace = (re, rep) => {
    out = out.replace(re, () => {
      stats.tokensRedacted++;
      return rep;
    });
  };
  countReplace(JWT_TOKEN_RE, "[REDACTED_JWT]");
  countReplace(/\bBearer\s+[A-Za-z0-9._~+/-]+=*/gi, "Bearer [REDACTED_TOKEN]");
  countReplace(/\bsk(?:_live|_test|-proj|-ant)?-[A-Za-z0-9_-]{12,}\b/g, "[REDACTED_API_KEY]");
  countReplace(/\bsk_(?:live|test)_[A-Za-z0-9]{12,}\b/g, "[REDACTED_STRIPE_KEY]");
  countReplace(/\b(?:ghp|gho|ghu|ghs)_[A-Za-z0-9]{16,}\b/g, "[REDACTED_GITHUB_TOKEN]");
  countReplace(/\bgithub_pat_[A-Za-z0-9_]{16,}\b/g, "[REDACTED_GITHUB_PAT]");
  countReplace(/\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g, "[REDACTED_AWS_KEY]");
  countReplace(/"(password|passwd|pwd|secret|client_secret|access_token|refresh_token|api_key|apiKey|private_key)"\s*:\s*"[^"]*"/gi, (m, k) => {
    stats.tokensRedacted++;
    return `"${k}":"[REDACTED]"`;
  });
  return out;
}

function scrubHarUrl(rawUrl, stats) {
  try {
    const u = new URL(rawUrl);
    let changed = false;
    for (const [k] of [...u.searchParams.entries()]) {
      if (SENSITIVE_PARAM_RE.test(k)) {
        u.searchParams.set(k, "[REDACTED]");
        stats.queryParamsScrubbed++;
        changed = true;
      }
    }
    return changed ? u.toString() : rawUrl;
  } catch {
    return rawUrl;
  }
}

/** 3. Chrome / Datadog HAR Network Trace & .env Secret Sanitizer */
export async function sanitizeHarAndEnvSecrets(files, options = {}) {
  const {
    rawInput = "",
    scrubPostData = true,
    scrubResponseBodies = false,
  } = options;

  let sourceName = "trace.har";
  let text = "";
  let origSize = 0;

  if (files && files.length > 0 && files[0].size > 0) {
    sourceName = files[0].name;
    text = await files[0].text();
    origSize = files[0].size;
  } else {
    text = String(rawInput || "");
    origSize = new Blob([text]).size;
  }

  if (!text.trim()) {
    throw new Error("Drop a .HAR network capture or .env file, or paste text into the box.");
  }

  const stats = {
    entries: 0,
    headersScrubbed: 0,
    cookiesCleared: 0,
    queryParamsScrubbed: 0,
    tokensRedacted: 0,
    envKeysRedacted: 0,
  };

  // Detect HAR 1.2 JSON structure
  let parsed = null;
  if (text.trim().startsWith("{")) {
    try {
      const obj = JSON.parse(text);
      if (obj && obj.log && Array.isArray(obj.log.entries)) {
        parsed = obj;
      }
    } catch { /* fall through to .env / log sanitizer */ }
  }

  if (parsed) {
    stats.entries = parsed.log.entries.length;
    for (const entry of parsed.log.entries) {
      if (entry.request) {
        if (entry.request.url) entry.request.url = scrubHarUrl(entry.request.url, stats);
        if (Array.isArray(entry.request.headers)) {
          for (const h of entry.request.headers) {
            if (SENSITIVE_HEADER_RE.test(h.name || "")) {
              h.value = "[REDACTED]";
              stats.headersScrubbed++;
            } else if (typeof h.value === "string") {
              h.value = scrubSecretTextPayload(h.value, stats);
            }
          }
        }
        if (Array.isArray(entry.request.cookies) && entry.request.cookies.length > 0) {
          stats.cookiesCleared += entry.request.cookies.length;
          entry.request.cookies = [];
        }
        if (Array.isArray(entry.request.queryString)) {
          for (const q of entry.request.queryString) {
            if (SENSITIVE_PARAM_RE.test(q.name || "")) {
              q.value = "[REDACTED]";
              stats.queryParamsScrubbed++;
            }
          }
        }
        if (scrubPostData && entry.request.postData) {
          if (typeof entry.request.postData.text === "string") {
            entry.request.postData.text = scrubSecretTextPayload(entry.request.postData.text, stats);
          }
          if (Array.isArray(entry.request.postData.params)) {
            for (const p of entry.request.postData.params) {
              if (SENSITIVE_PARAM_RE.test(p.name || "")) {
                p.value = "[REDACTED]";
                stats.tokensRedacted++;
              }
            }
          }
        }
      }

      if (entry.response) {
        if (Array.isArray(entry.response.headers)) {
          for (const h of entry.response.headers) {
            if (SENSITIVE_HEADER_RE.test(h.name || "")) {
              h.value = "[REDACTED]";
              stats.headersScrubbed++;
            }
          }
        }
        if (Array.isArray(entry.response.cookies) && entry.response.cookies.length > 0) {
          stats.cookiesCleared += entry.response.cookies.length;
          entry.response.cookies = [];
        }
        if (entry.response.content && typeof entry.response.content.text === "string") {
          if (scrubResponseBodies) {
            entry.response.content.text = "[RESPONSE_BODY_STRIPPED_BY_VAULTFILE]";
            stats.tokensRedacted++;
          } else {
            entry.response.content.text = scrubSecretTextPayload(entry.response.content.text, stats);
          }
        }
      }
    }

    const sanitizedJson = JSON.stringify(parsed, null, 2);
    const summary = [
      `✅ HAR 1.2 Sanitization Audit (0 Bytes Uploaded)`,
      `• HTTP Entries Preserved: ${stats.entries}`,
      `• Auth / Cookie / API Headers Scrubbed: ${stats.headersScrubbed}`,
      `• Cookie Objects Stripped: ${stats.cookiesCleared}`,
      `• Sensitive URL Query Params Redacted: ${stats.queryParamsScrubbed}`,
      `• Body / JWT / Secret Tokens Redacted: ${stats.tokensRedacted}`,
      ``,
      `Safe to share with Cloudflare, AWS, Datadog, Okta, Stripe, or Zendesk Support.`,
    ].join("\n");

    return [
      {
        blob: new Blob([sanitizedJson], { type: "application/json;charset=utf-8" }),
        name: replaceExt(sourceName, "sanitized.har"),
        originalSize: origSize,
        note: `HAR 1.2 clean · ${stats.headersScrubbed} headers · ${stats.cookiesCleared} cookies · ${stats.queryParamsScrubbed} params · ${stats.tokensRedacted} tokens scrubbed`,
        previewText: summary,
      },
    ];
  }

  // .env / YAML / config sanitizer mode
  const KEEP_ENV_KEY_RE = /^(NODE_ENV|PORT|HOST|REGION|AWS_REGION|TZ|LOG_LEVEL|APP_ENV|PUBLIC_|NEXT_PUBLIC_SITE|VERCEL_ENV)$/i;
  const SECRET_ENV_KEY_RE = /(SECRET|TOKEN|KEY|PASS|PWD|AUTH|DSN|DATABASE_URL|REDIS_URL|MONGO|POSTGRES|COOKIE|PRIVATE|CERT|CREDENTIAL|WEBHOOK|SIGNING)/i;

  const lines = text.split(/\r?\n/);
  const outLines = lines.map((line) => {
    const m = /^(\s*(?:export\s+)?)([A-Za-z_][A-Za-z0-9_]*)(\s*[:=]\s*)(.+)$/.exec(line);
    if (!m) return scrubSecretTextPayload(line, stats);
    const [, lead, key, sep, val] = m;
    if (KEEP_ENV_KEY_RE.test(key)) return line;
    if (SECRET_ENV_KEY_RE.test(key) && val.trim() && !/^["']?<REDACTED/.test(val.trim())) {
      stats.envKeysRedacted++;
      const cleanTag = key.toUpperCase().replace(/[^A-Z0-9_]/g, "");
      return `${lead}${key}${sep}<REDACTED_${cleanTag}>`;
    }
    return `${lead}${key}${sep}${scrubSecretTextPayload(val, stats)}`;
  });

  const outText = outLines.join("\n");
  const outName = sourceName.toLowerCase().includes(".env")
    ? `${sourceName}.example`
    : replaceExt(sourceName === "trace.har" ? "config.env" : sourceName, "sanitized.env");

  return [
    {
      blob: new Blob([outText], { type: "text/plain;charset=utf-8" }),
      name: outName,
      originalSize: origSize,
      note: `${stats.envKeysRedacted} secret env keys & ${stats.tokensRedacted} inline tokens redacted`,
      previewText: outText.slice(0, 2000),
    },
  ];
}

const MARKETPLACE_PRESETS = {
  amazon: { w: 2000, h: 2000, bg: "#ffffff", fill: 0.85, format: "jpg", quality: 0.92, label: "Amazon 2000×2000 #FFFFFF (85%)" },
  shopify: { w: 2048, h: 2048, bg: "#ffffff", fill: 0.84, format: "webp", quality: 0.9, label: "Shopify 2048×2048 WebP" },
  etsy: { w: 2000, h: 1500, bg: "#fffdf9", fill: 0.82, format: "jpg", quality: 0.92, label: "Etsy 2000×1500 (4:3)" },
  ebay: { w: 1600, h: 1600, bg: "#ffffff", fill: 0.85, format: "jpg", quality: 0.9, label: "eBay 1600×1600 #FFFFFF" },
  smartstore: { w: 1000, h: 1000, bg: "#ffffff", fill: 0.86, format: "jpg", quality: 0.92, label: "SmartStore 1000×1000 #FFFFFF" },
};

/** 4. Amazon / Etsy / Shopify / eBay / SmartStore Pure-White Product Photo Compliance Studio */
export async function formatEcommerceProductPhotos(files, options = {}) {
  if (!files || files.length === 0) throw new Error("Please select one or more product photos.");
  const {
    marketplace = "amazon",
    autoWhitenBg = true,
    bgTolerance = 34,
    addShadow = true,
    skuPrefix = "sku",
  } = options;

  const spec = MARKETPLACE_PRESETS[marketplace] || MARKETPLACE_PRESETS.amazon;
  const tol = Math.min(90, Math.max(8, Number(bgTolerance) || 34));
  const { mime, ext } = resolveMime(spec.format);
  const out = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const img = await decodeImageFile(file);
    const sw = img.naturalWidth || img.width || 800;
    const sh = img.naturalHeight || img.height || 800;

    // 1. Decode to working canvas + optional border flood-fill whitening to knock out off-white tabletops
    const work = document.createElement("canvas");
    work.width = sw;
    work.height = sh;
    const wctx = work.getContext("2d", { willReadFrequently: true });
    wctx.drawImage(img, 0, 0, sw, sh);

    const imgData = wctx.getImageData(0, 0, sw, sh);
    const d = imgData.data;

    if (autoWhitenBg) {
      const pts = [0, (sw - 1) * 4, (sh - 1) * sw * 4, ((sh - 1) * sw + sw - 1) * 4];
      const avg = (ch) => Math.round(pts.reduce((a, p) => a + d[p + ch], 0) / pts.length);
      const bgR = avg(0);
      const bgG = avg(1);
      const bgB = avg(2);

      const visited = new Uint8Array(sw * sh);
      const q = new Int32Array(sw * sh);
      let head = 0;
      let tail = 0;
      const dist = (idx) => {
        const o = idx * 4;
        return Math.hypot(d[o] - bgR, d[o + 1] - bgG, d[o + 2] - bgB);
      };
      const seed = (x, y) => {
        const idx = y * sw + x;
        if (!visited[idx] && dist(idx) <= tol + 10) {
          visited[idx] = 1;
          q[tail++] = idx;
        }
      };
      for (let x = 0; x < sw; x++) {
        seed(x, 0);
        seed(x, sh - 1);
      }
      for (let y = 1; y < sh - 1; y++) {
        seed(0, y);
        seed(sw - 1, y);
      }
      while (head < tail) {
        const cur = q[head++];
        const dd = dist(cur);
        const o = cur * 4;
        if (dd <= tol) {
          d[o + 3] = 0;
        } else {
          d[o + 3] = Math.round(d[o + 3] * Math.min(1, (dd - tol) / 10));
          continue;
        }
        const cx = cur % sw;
        const cy = (cur / sw) | 0;
        if (cx > 0 && !visited[cur - 1] && dist(cur - 1) <= tol + 10) {
          visited[cur - 1] = 1;
          q[tail++] = cur - 1;
        }
        if (cx < sw - 1 && !visited[cur + 1] && dist(cur + 1) <= tol + 10) {
          visited[cur + 1] = 1;
          q[tail++] = cur + 1;
        }
        if (cy > 0 && !visited[cur - sw] && dist(cur - sw) <= tol + 10) {
          visited[cur - sw] = 1;
          q[tail++] = cur - sw;
        }
        if (cy < sh - 1 && !visited[cur + sw] && dist(cur + sw) <= tol + 10) {
          visited[cur + sw] = 1;
          q[tail++] = cur + sw;
        }
      }
      wctx.putImageData(imgData, 0, 0);
    }

    // 2. Auto-detect tight non-transparent product bounding box for exact 85% marketplace fill!
    let minX = sw;
    let minY = sh;
    let maxX = 0;
    let maxY = 0;
    let foundOpaque = false;
    const step = Math.max(1, Math.floor(Math.max(sw, sh) / 600));
    for (let y = 0; y < sh; y += step) {
      for (let x = 0; x < sw; x += step) {
        const a = d[(y * sw + x) * 4 + 3];
        if (a > 24) {
          foundOpaque = true;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    const cropX = foundOpaque ? Math.max(0, minX - step) : 0;
    const cropY = foundOpaque ? Math.max(0, minY - step) : 0;
    const cropW = foundOpaque ? Math.max(1, Math.min(sw - cropX, maxX - cropX + step * 2)) : sw;
    const cropH = foundOpaque ? Math.max(1, Math.min(sh - cropY, maxY - cropY + step * 2)) : sh;

    // 3. Compose studio output canvas at exact marketplace dimensions
    const outC = document.createElement("canvas");
    outC.width = spec.w;
    outC.height = spec.h;
    const octx = outC.getContext("2d");
    octx.fillStyle = spec.bg;
    octx.fillRect(0, 0, spec.w, spec.h);

    const maxDrawW = spec.w * spec.fill;
    const maxDrawH = spec.h * spec.fill;
    const scale = Math.min(maxDrawW / cropW, maxDrawH / cropH);
    const drawW = Math.round(cropW * scale);
    const drawH = Math.round(cropH * scale);
    const dx = Math.round((spec.w - drawW) / 2);
    const dy = Math.round((spec.h - drawH) / 2);

    if (addShadow) {
      octx.save();
      const shadowY = Math.min(spec.h - 20, dy + drawH - Math.round(drawH * 0.03));
      const grad = octx.createRadialGradient(
        spec.w / 2,
        shadowY,
        drawW * 0.05,
        spec.w / 2,
        shadowY,
        drawW * 0.44
      );
      grad.addColorStop(0, "rgba(15, 23, 42, 0.20)");
      grad.addColorStop(0.55, "rgba(15, 23, 42, 0.08)");
      grad.addColorStop(1, "rgba(15, 23, 42, 0)");
      octx.fillStyle = grad;
      octx.beginPath();
      octx.ellipse(spec.w / 2, shadowY, drawW * 0.44, Math.max(16, drawH * 0.055), 0, 0, Math.PI * 2);
      octx.fill();
      octx.restore();
    }

    octx.drawImage(work, cropX, cropY, cropW, cropH, dx, dy, drawW, drawH);
    const blob = await new Promise((r) => outC.toBlob(r, mime, spec.quality));
    work.width = work.height = outC.width = outC.height = 0;

    const cleanPrefix = String(skuPrefix || "sku")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-") || "sku";
    const outName = `${cleanPrefix}-${marketplace}-${String(i + 1).padStart(2, "0")}.${ext}`;

    out.push({
      blob,
      name: outName,
      originalSize: file.size,
      note: `${spec.label} · EXIF Stripped · Centered ${Math.round(spec.fill * 100)}% fill`,
    });
  }

  return out;
}
