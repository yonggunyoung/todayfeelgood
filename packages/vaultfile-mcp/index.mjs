#!/usr/bin/env node
/**
 * vaultfile-mcp v1.2.0 — Zero-Dependency Local File & Privacy MCP Server (JSON-RPC 2.0 over stdio)
 * Companion AI Agent server for VaultFile (https://ddukkit.com/files/)
 *
 * Exposes 7 high-demand 100% local tools to Claude Code, Cursor, Antigravity & Windsurf:
 *  1. redact_pii          — Scrub emails, SSNs, Luhn credit cards, IBANs, API keys & phones locally
 *  2. anonymize_csv_pii   — GDPR/HIPAA column-aware CSV anonymizer (tokens, salted SHA-256, partial, mock, drop)
 *  3. sanitize_har_env    — Chrome/Datadog .HAR 1.2 & .env secret/cookie/Authorization/JWT scrubber
 *  4. hash_file_checksum  — Compute SHA-256, SHA-512 & MD5 integrity hashes on local files
 *  5. parse_ofx_to_csv    — Convert QuickBooks/Bank OFX/QFX/QBO statements to clean CSV locally
 *  6. shift_subtitles     — Convert SRT <-> VTT and shift timestamps by +/- milliseconds
 *  7. create_ics_invite   — Generate RFC 5545 .ics calendar invite content
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import readline from "node:readline";

const SERVER_VERSION = "1.2.0";

const TOOLS = [
  {
    name: "redact_pii",
    description:
      "Locally scrub sensitive PII & secrets (emails, US SSNs, Luhn-valid credit cards, ISO 13616 Mod-97 EU IBANs, phone numbers, AWS/OpenAI/Stripe/GitHub API keys) from raw text OR directly from a local filePath on disk (read-only: returns redactedText without modifying the source file) before sharing with external services. Zero network calls. Web UI: https://ddukkit.com/files/pii-text-redactor/",
    inputSchema: {
      type: "object",
      properties: {
        text: { type: "string", description: "Raw text to sanitize locally (optional if filePath is provided)" },
        filePath: { type: "string", description: "Optional local file path to read and redact on disk (read-only; returns redactedText without modifying the original file)" },
        style: { type: "string", enum: ["placeholder", "solid"], default: "placeholder" },
      },
    },
  },
  {
    name: "anonymize_csv_pii",
    description:
      "GDPR/HIPAA column-aware CSV PII anonymizer & pseudonymizer. Auto-detects email, name, phone, SSN, IBAN, card, IP, address, and DOB columns (preserving numeric IDs like customer_id) and applies consistent AI tokens, deterministic salted SHA-256 join keys, partial masks, synthetic QA mocks, or irreversible column drops. Strictly local & read-only. Web UI: https://ddukkit.com/files/csv-pii-anonymizer/",
    inputSchema: {
      type: "object",
      properties: {
        csvContent: { type: "string", description: "Raw CSV/TSV text (optional if filePath is provided)" },
        filePath: { type: "string", description: "Optional local CSV file path to read (read-only; never mutates source file)" },
        mode: { type: "string", enum: ["token", "sha256", "partial", "synthetic", "drop"], default: "token" },
        targetColumns: { type: "string", default: "auto", description: "'auto' or comma-separated column headers" },
        saltKey: { type: "string", default: "vf-gdpr-2027", description: "Private project salt used in sha256 mode" },
        includeKeyMap: { type: "boolean", default: true, description: "Include local-only re-identification map in response" },
      },
    },
  },
  {
    name: "sanitize_har_env",
    description:
      "Structurally sanitize Chrome/Firefox/Datadog .HAR 1.2 network captures OR .env configuration files locally before sending to AWS, Cloudflare, Datadog, or Zendesk Support. Strips Authorization, Cookie, Set-Cookie, OAuth query params, JWTs, API keys, and passwords while preserving HTTP status codes and timings (or non-secret .env vars like NODE_ENV/PORT). Strictly local & read-only. Web UI: https://ddukkit.com/files/har-secret-sanitizer/",
    inputSchema: {
      type: "object",
      properties: {
        content: { type: "string", description: "Raw .HAR JSON or .env text (optional if filePath is provided)" },
        filePath: { type: "string", description: "Optional local .har or .env file path to read (read-only)" },
        scrubPostData: { type: "boolean", default: true },
        scrubResponseBodies: { type: "boolean", default: false },
      },
    },
  },
  {
    name: "hash_file_checksum",
    description:
      "Compute cryptographic SHA-256, SHA-512, and MD5 checksums for a local file path without uploading anything. Web UI: https://ddukkit.com/files/file-hash-checksum/",
    inputSchema: {
      type: "object",
      properties: {
        filePath: { type: "string", description: "Absolute or relative path to the local file" },
        expectedHash: { type: "string", description: "Optional expected hash to verify against" },
      },
      required: ["filePath"],
    },
  },
  {
    name: "parse_ofx_to_csv",
    description:
      "Parse OFX / QFX / QBO bank statement text locally into QuickBooks or Xero clean CSV format. Web UI: https://ddukkit.com/files/bank-statement-csv-cleaner/",
    inputSchema: {
      type: "object",
      properties: {
        ofxContent: { type: "string", description: "Raw OFX/QFX/QBO bank statement content" },
        preset: { type: "string", enum: ["quickbooks", "xero"], default: "quickbooks" },
      },
      required: ["ofxContent"],
    },
  },
  {
    name: "shift_subtitles",
    description:
      "Convert SRT <-> VTT subtitles and shift timestamps by positive or negative milliseconds locally. Web UI: https://ddukkit.com/files/subtitle-srt-vtt-converter/",
    inputSchema: {
      type: "object",
      properties: {
        subtitleText: { type: "string", description: "Raw SRT or WebVTT text" },
        targetFormat: { type: "string", enum: ["srt", "vtt", "txt"], default: "vtt" },
        shiftMs: { type: "number", default: 0 },
      },
      required: ["subtitleText"],
    },
  },
  {
    name: "create_ics_invite",
    description:
      "Generate an RFC 5545 .ics calendar invite string compatible with Apple Calendar, Google Calendar, and Outlook. Web UI: https://ddukkit.com/files/ics-calendar-generator/",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string" },
        startIso: { type: "string", description: "ISO 8601 date-time (e.g. 2027-01-15T15:00:00Z)" },
        durationMinutes: { type: "number", default: 45 },
        location: { type: "string", default: "" },
        description: { type: "string", default: "" },
      },
      required: ["title", "startIso"],
    },
  },
];

function luhnOk(d) {
  let s = 0, a = false;
  for (let i = d.length - 1; i >= 0; i--) {
    let n = d.charCodeAt(i) - 48;
    if (a && (n *= 2) > 9) n -= 9;
    s += n;
    a = !a;
  }
  return s % 10 === 0;
}

function ibanOk(raw) {
  const clean = raw.replace(/\s+/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(clean)) return false;
  const rearranged = clean.slice(4) + clean.slice(0, 4);
  let rem = 0;
  for (let i = 0; i < rearranged.length; i++) {
    const code = rearranged.charCodeAt(i);
    const digits = code >= 65 ? String(code - 55) : rearranged[i];
    for (let j = 0; j < digits.length; j++) {
      rem = (rem * 10 + (digits.charCodeAt(j) - 48)) % 97;
    }
  }
  return rem === 1;
}

const XML_NAMED_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decodeXmlEntities(s) {
  return String(s || "").replace(/&(amp|lt|gt|quot|apos|#x[0-9a-fA-F]+|#\d+);/gi, (full, body) => {
    const lower = body.toLowerCase();
    if (lower in XML_NAMED_ENTITIES) return XML_NAMED_ENTITIES[lower];
    const cp = lower.startsWith("#x") ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
    return Number.isFinite(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
  });
}

function escapeIcsText(s) {
  return String(s || "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");
}

function escapeCsvCell(val) {
  const s = String(val ?? "");
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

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
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

const PII_CSV_HEADERS = [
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

const MOCK_FIRST = ["Alex", "Jordan", "Taylor", "Morgan", "Casey", "Riley", "Avery", "Quinn"];
const MOCK_LAST = ["Mercer", "Vance", "Lin", "Patel", "Sato", "Weber", "Moreau", "Kim"];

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
  return s.length <= 4 ? "****" : `${"*".repeat(Math.min(8, s.length - 4))}${s.slice(-4)}`;
}

const SENSITIVE_HAR_HEADER_RE = /^(authorization|proxy-authorization|cookie|set-cookie|x-api-key|api-key|x-auth-token|x-csrf-token|x-xsrf-token|x-session-token|x-access-token|x-amz-security-token|x-amz-credential|x-stripe-auth|x-supabase-auth|cf-access-jwt-assertion|private-token)$/i;
const SENSITIVE_HAR_PARAM_RE = /^(access_token|id_token|refresh_token|token|api_?key|key|secret|client_secret|password|passwd|pwd|code|auth|sig|signature|session(_id)?|jwt|bearer|x-amz-signature|x-amz-credential)$/i;
const JWT_RE = /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g;

function scrubSecretPayload(str, stats) {
  let out = String(str || "");
  const rep = (re, v) => {
    out = out.replace(re, () => {
      stats.tokensRedacted++;
      return v;
    });
  };
  rep(JWT_RE, "[REDACTED_JWT]");
  rep(/\bBearer\s+[A-Za-z0-9._~+/-]+=*/gi, "Bearer [REDACTED_TOKEN]");
  rep(/\bsk(?:_live|_test|-proj|-ant)?-[A-Za-z0-9_-]{12,}\b/g, "[REDACTED_API_KEY]");
  rep(/\bsk_(?:live|test)_[A-Za-z0-9]{12,}\b/g, "[REDACTED_STRIPE_KEY]");
  rep(/\b(?:ghp|gho|ghu|ghs)_[A-Za-z0-9]{16,}\b/g, "[REDACTED_GITHUB_TOKEN]");
  rep(/\bgithub_pat_[A-Za-z0-9_]{16,}\b/g, "[REDACTED_GITHUB_PAT]");
  rep(/\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g, "[REDACTED_AWS_KEY]");
  out = out.replace(/"(password|passwd|pwd|secret|client_secret|access_token|refresh_token|api_key|apiKey|private_key)"\s*:\s*"[^"]*"/gi, (_m, k) => {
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
      if (SENSITIVE_HAR_PARAM_RE.test(k)) {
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

function runTool(name, args = {}) {
  if (name === "redact_pii") {
    const counts = {};
    const solid = args.style === "solid";
    const rep = (t, m) => {
      counts[t] = (counts[t] || 0) + 1;
      return solid ? "█".repeat(Math.min(12, Math.max(6, m.length))) : `[${t}_${counts[t]}]`;
    };
    const sourceText = args.filePath ? readFileSync(String(args.filePath), "utf8") : String(args.text || "");
    let out = sourceText;
    out = out.replace(
      /\b((?:sk|rk|pk)_(?:live|test)_[A-Za-z0-9]{16,}|sk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{20,}|(?:AKIA|ASIA)[0-9A-Z]{16}|(?:ghp|gho|ghs)_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{22,})\b/g,
      (m) => rep("API_KEY", m)
    );
    out = out.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, (m) => rep("EMAIL", m));
    out = out.replace(/\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){2,7}(?:[ ]?[A-Z0-9]{1,4})?\b/g, (m) => {
      if (ibanOk(m)) return rep("IBAN", m);
      const parts = m.split(" ");
      for (let len = parts.length - 1; len >= 1; len--) {
        const candidate = parts.slice(0, len).join(" ");
        if (ibanOk(candidate)) {
          return `${rep("IBAN", candidate)} ${parts.slice(len).join(" ")}`;
        }
      }
      return m;
    });
    out = out.replace(/\b(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}\b/g, (m) => rep("SSN", m));
    out = out.replace(/\b(?:\d[ -]*?){13,19}\b/g, (m) => {
      const d = m.replace(/\D/g, "");
      return d.length >= 13 && d.length <= 19 && luhnOk(d) ? rep("CREDIT_CARD", m) : m;
    });
    out = out.replace(/(?:\+\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\b0\d{1,2}|\b[2-9]\d{2})[\s.-]\d{3,4}[\s.-]\d{4}\b/g, (m) =>
      rep("PHONE", m)
    );
    return JSON.stringify({ redactedText: out, counts, webUi: "https://ddukkit.com/files/pii-text-redactor/" }, null, 2);
  }

  if (name === "anonymize_csv_pii") {
    const mode = args.mode || "token";
    const targetColumns = String(args.targetColumns || "auto").trim();
    const saltKey = String(args.saltKey || "vf-gdpr-2027");
    const includeKeyMap = args.includeKeyMap !== false;
    const rawCsv = args.filePath ? readFileSync(String(args.filePath), "utf8") : String(args.csvContent || "");
    const rows = parseCsvRfc4180(rawCsv);
    if (rows.length < 2) throw new Error("CSV must include a header row and at least one data row.");

    const headers = rows[0].map((h) => h.trim());
    const dataRows = rows.slice(1);
    const colKinds = new Map();
    if (!targetColumns || /^auto$/i.test(targetColumns)) {
      headers.forEach((h, idx) => {
        const match = PII_CSV_HEADERS.find((p) => p.re.test(h));
        if (match) colKinds.set(idx, match.kind);
        else {
          const sample = dataRows.slice(0, 5).map((r) => String(r[idx] || ""));
          if (sample.some((v) => /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(v))) colKinds.set(idx, "EMAIL");
          else if (sample.some((v) => /\b\d{3}-\d{2}-\d{4}\b/.test(v))) colKinds.set(idx, "SSN");
          else if (sample.some((v) => /\b[A-Z]{2}\d{2}[A-Z0-9]{10,26}\b/.test(v.replace(/\s+/g, "")))) colKinds.set(idx, "IBAN");
        }
      });
    } else {
      const wanted = targetColumns.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
      headers.forEach((h, idx) => {
        if (wanted.includes(h.toLowerCase())) {
          const match = PII_CSV_HEADERS.find((p) => p.re.test(h));
          colKinds.set(idx, match ? match.kind : "PII");
        }
      });
    }
    if (colKinds.size === 0) throw new Error("No PII columns detected. Specify targetColumns explicitly or check headers.");

    const outHeaders = mode === "drop" ? headers.filter((_, i) => !colKinds.has(i)) : headers.slice();
    const valueMap = new Map();
    const kindSeq = new Map();
    let cellsMasked = 0;
    const outRows = [outHeaders];

    for (const row of dataRows) {
      const next = [];
      for (let idx = 0; idx < headers.length; idx++) {
        const rawVal = row[idx] ?? "";
        const kind = colKinds.get(idx);
        if (!kind) {
          next.push(rawVal);
          continue;
        }
        if (mode === "drop") {
          cellsMasked++;
          continue;
        }
        const trimmed = String(rawVal).trim();
        if (!trimmed) {
          next.push("");
          continue;
        }
        cellsMasked++;
        const mk = `${kind}:${trimmed}`;
        if (valueMap.has(mk)) {
          next.push(valueMap.get(mk));
          continue;
        }
        const seq = (kindSeq.get(kind) || 0) + 1;
        kindSeq.set(kind, seq);
        let masked;
        if (mode === "sha256") {
          const hex = createHash("sha256").update(`${saltKey}:${kind}:${trimmed}`).digest("hex").slice(0, 12);
          masked = `${kind.toLowerCase()}_${hex}`;
        } else if (mode === "partial") {
          masked = partialMaskCell(trimmed, kind);
        } else if (mode === "synthetic") {
          const fn = MOCK_FIRST[(seq - 1) % MOCK_FIRST.length];
          const ln = MOCK_LAST[(seq * 3 - 1) % MOCK_LAST.length];
          if (kind === "EMAIL") masked = `${fn.toLowerCase()}.${ln.toLowerCase()}${seq}@example.test`;
          else if (kind === "PHONE") masked = `+1-555-01${String(seq % 100).padStart(2, "0")}`;
          else if (kind === "NAME") masked = `${fn} ${ln}`;
          else if (kind === "IBAN") masked = `DE00TEST0000000000${String(seq).padStart(4, "0")}`;
          else if (kind === "SSN") masked = `000-00-${String(1000 + seq).slice(-4)}`;
          else masked = `MOCK_${kind}_${seq}`;
        } else {
          masked = `[${kind}_${seq}]`;
        }
        valueMap.set(mk, masked);
        next.push(masked);
      }
      outRows.push(next);
    }

    const csvOut = outRows.map((r) => r.map(escapeCsvCell).join(",")).join("\n");
    const maskedColumns = [...colKinds.entries()].map(([i, k]) => `${headers[i]} (${k})`);
    const payload = {
      mode,
      rows: dataRows.length,
      cellsMasked,
      maskedColumns,
      anonymizedCsv: csvOut,
      webUi: "https://ddukkit.com/files/csv-pii-anonymizer/",
    };
    if (includeKeyMap && mode !== "drop" && valueMap.size > 0) {
      payload.reidKeyMapLocalOnly = Object.fromEntries([...valueMap.entries()].map(([k, v]) => [v, k.slice(k.indexOf(":") + 1)]));
    }
    return JSON.stringify(payload, null, 2);
  }

  if (name === "sanitize_har_env") {
    const scrubPostData = args.scrubPostData !== false;
    const scrubResponseBodies = Boolean(args.scrubResponseBodies);
    const raw = args.filePath ? readFileSync(String(args.filePath), "utf8") : String(args.content || "");
    if (!raw.trim()) throw new Error("Provide content or filePath for a .HAR or .env file.");

    const stats = { entries: 0, headersScrubbed: 0, cookiesCleared: 0, queryParamsScrubbed: 0, tokensRedacted: 0, envKeysRedacted: 0 };
    let parsed = null;
    if (raw.trim().startsWith("{")) {
      try {
        const obj = JSON.parse(raw);
        if (obj?.log && Array.isArray(obj.log.entries)) parsed = obj;
      } catch { /* fall through to .env sanitizer */ }
    }

    if (parsed) {
      stats.entries = parsed.log.entries.length;
      for (const entry of parsed.log.entries) {
        if (entry.request) {
          if (entry.request.url) entry.request.url = scrubHarUrl(entry.request.url, stats);
          if (Array.isArray(entry.request.headers)) {
            for (const h of entry.request.headers) {
              if (SENSITIVE_HAR_HEADER_RE.test(h.name || "")) {
                h.value = "[REDACTED]";
                stats.headersScrubbed++;
              } else if (typeof h.value === "string") {
                h.value = scrubSecretPayload(h.value, stats);
              }
            }
          }
          if (Array.isArray(entry.request.cookies) && entry.request.cookies.length > 0) {
            stats.cookiesCleared += entry.request.cookies.length;
            entry.request.cookies = [];
          }
          if (Array.isArray(entry.request.queryString)) {
            for (const q of entry.request.queryString) {
              if (SENSITIVE_HAR_PARAM_RE.test(q.name || "")) {
                q.value = "[REDACTED]";
                stats.queryParamsScrubbed++;
              }
            }
          }
          if (scrubPostData && entry.request.postData) {
            if (typeof entry.request.postData.text === "string") {
              entry.request.postData.text = scrubSecretPayload(entry.request.postData.text, stats);
            }
            if (Array.isArray(entry.request.postData.params)) {
              for (const p of entry.request.postData.params) {
                if (SENSITIVE_HAR_PARAM_RE.test(p.name || "")) {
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
              if (SENSITIVE_HAR_HEADER_RE.test(h.name || "")) {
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
              entry.response.content.text = scrubSecretPayload(entry.response.content.text, stats);
            }
          }
        }
      }
      return JSON.stringify(
        { format: "har-1.2", stats, sanitizedHar: JSON.stringify(parsed, null, 2), webUi: "https://ddukkit.com/files/har-secret-sanitizer/" },
        null,
        2
      );
    }

    const KEEP_ENV_RE = /^(NODE_ENV|PORT|HOST|REGION|AWS_REGION|TZ|LOG_LEVEL|APP_ENV|PUBLIC_|NEXT_PUBLIC_SITE|VERCEL_ENV)$/i;
    const SECRET_ENV_RE = /(SECRET|TOKEN|KEY|PASS|PWD|AUTH|DSN|DATABASE_URL|REDIS_URL|MONGO|POSTGRES|COOKIE|PRIVATE|CERT|CREDENTIAL|WEBHOOK|SIGNING)/i;
    const outLines = raw.split(/\r?\n/).map((line) => {
      const m = /^(\s*(?:export\s+)?)([A-Za-z_][A-Za-z0-9_]*)(\s*[:=]\s*)(.+)$/.exec(line);
      if (!m) return scrubSecretPayload(line, stats);
      const [, lead, key, sep, val] = m;
      if (KEEP_ENV_RE.test(key)) return line;
      if (SECRET_ENV_RE.test(key) && val.trim() && !/^["']?<REDACTED/.test(val.trim())) {
        stats.envKeysRedacted++;
        return `${lead}${key}${sep}<REDACTED_${key.toUpperCase().replace(/[^A-Z0-9_]/g, "")}>`;
      }
      return `${lead}${key}${sep}${scrubSecretPayload(val, stats)}`;
    });
    return JSON.stringify(
      { format: "env", stats, sanitizedEnv: outLines.join("\n"), webUi: "https://ddukkit.com/files/har-secret-sanitizer/" },
      null,
      2
    );
  }

  if (name === "hash_file_checksum") {
    const buf = readFileSync(String(args.filePath));
    const sha256 = createHash("sha256").update(buf).digest("hex");
    const sha512 = createHash("sha512").update(buf).digest("hex");
    const md5 = createHash("md5").update(buf).digest("hex");
    const exp = String(args.expectedHash || "").trim().toLowerCase();
    const verified = exp ? [sha256, sha512, md5].includes(exp) : null;
    return JSON.stringify({ filePath: args.filePath, bytes: buf.length, sha256, sha512, md5, verified }, null, 2);
  }

  if (name === "parse_ofx_to_csv") {
    const raw = String(args.ofxContent || "");
    const blocks = raw.split(/<STMTTRN>/i).slice(1);
    const rows = ["Date,Description,Amount"];
    for (const b of blocks) {
      const seg = b.split(/<\/STMTTRN>/i)[0];
      const tag = (k) => (new RegExp(`<${k}>([^<\\r\\n]+)`, "i").exec(seg)?.[1] || "").trim();
      const dt = tag("DTPOSTED");
      const date = dt.length >= 8 ? `${dt.slice(0, 4)}-${dt.slice(4, 6)}-${dt.slice(6, 8)}` : dt;
      const desc = decodeXmlEntities(tag("NAME") || tag("MEMO") || "Transaction").replace(/"/g, '""');
      const amt = (parseFloat(tag("TRNAMT") || "0") || 0).toFixed(2);
      rows.push(`${date},"${desc}",${amt}`);
    }
    return rows.join("\n");
  }

  if (name === "shift_subtitles") {
    const raw = String(args.subtitleText || "").replace(/\r\n/g, "\n");
    const shift = Number(args.shiftMs) || 0;
    const fmt = args.targetFormat || "vtt";
    const re = /(?:(\d{1,2}):)?(\d{2}):(\d{2})[.,](\d{3})\s*-->\s*(?:(\d{1,2}):)?(\d{2}):(\d{2})[.,](\d{3})/;
    const toMs = (h, m, s, ms) => ((Number(h) * 60 + Number(m)) * 60 + Number(s)) * 1000 + Number(ms);
    const fT = (ms, sep) => {
      const t = Math.max(0, Math.round(ms));
      return `${String(Math.floor(t / 3600000)).padStart(2, "0")}:${String(Math.floor((t % 3600000) / 60000)).padStart(2, "0")}:${String(Math.floor((t % 60000) / 1000)).padStart(2, "0")}${sep}${String(t % 1000).padStart(3, "0")}`;
    };
    const cues = [];
    for (const blk of raw.split(/\n{2,}/)) {
      const lines = blk.trim().split("\n");
      const ti = lines.findIndex((l) => re.test(l));
      if (ti === -1) continue;
      const m = re.exec(lines[ti]);
      cues.push({ s: toMs(m[1] || 0, m[2], m[3], m[4]) + shift, e: toMs(m[5] || 0, m[6], m[7], m[8]) + shift, text: lines.slice(ti + 1).join("\n") });
    }
    if (fmt === "txt") return cues.map((c) => c.text).join("\n");
    if (fmt === "srt") return cues.map((c, i) => `${i + 1}\n${fT(c.s, ",")} --> ${fT(c.e, ",")}\n${c.text}`).join("\n\n");
    return "WEBVTT\n\n" + cues.map((c) => `${fT(c.s, ".")} --> ${fT(c.e, ".")}\n${c.text}`).join("\n\n");
  }

  if (name === "create_ics_invite") {
    const s = new Date(args.startIso);
    const e = new Date(s.getTime() + (Number(args.durationMinutes) || 45) * 60000);
    const f = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//VaultFile MCP//ddukkit.com//EN\r\nBEGIN:VEVENT\r\nUID:vf-${Date.now()}@ddukkit.com\r\nDTSTAMP:${f(new Date())}\r\nDTSTART:${f(s)}\r\nDTEND:${f(e)}\r\nSUMMARY:${escapeIcsText(args.title)}\r\nLOCATION:${escapeIcsText(args.location || "")}\r\nDESCRIPTION:${escapeIcsText(args.description || "")}\r\nEND:VEVENT\r\nEND:VCALENDAR`;
  }

  throw new Error(`Unknown tool: ${name}`);
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on("line", (line) => {
  if (!line.trim()) return;
  let req;
  try {
    req = JSON.parse(line);
  } catch {
    return;
  }
  const send = (result) => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: req.id, result }) + "\n");
  const sendErr = (code, message) =>
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: req.id, error: { code, message } }) + "\n");

  if (req.method === "initialize") {
    send({
      protocolVersion: "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: "vaultfile-mcp", version: SERVER_VERSION },
    });
  } else if (req.method === "tools/list") {
    send({ tools: TOOLS });
  } else if (req.method === "tools/call") {
    try {
      const text = runTool(req.params?.name, req.params?.arguments);
      send({ content: [{ type: "text", text }] });
    } catch (err) {
      sendErr(-32000, err.message);
    }
  } else if (req.id !== undefined) {
    send({});
  }
});
