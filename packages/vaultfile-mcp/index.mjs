#!/usr/bin/env node
/**
 * vaultfile-mcp — Zero-Dependency Local File & Privacy MCP Server (JSON-RPC 2.0 over stdio)
 * Companion AI Agent server for VaultFile (https://ddukkit.com/files/)
 *
 * Exposes 5 high-demand 100% local tools to Claude Code, Cursor, Antigravity & Windsurf:
 *  1. redact_pii          — Scrub emails, SSNs, Luhn credit cards, IBANs, API keys & phones locally
 *  2. hash_file_checksum  — Compute SHA-256, SHA-512 & MD5 integrity hashes on local files
 *  3. parse_ofx_to_csv    — Convert QuickBooks/Bank OFX/QFX/QBO statements to clean CSV locally
 *  4. shift_subtitles     — Convert SRT <-> VTT and shift timestamps by +/- milliseconds
 *  5. create_ics_invite   — Generate RFC 5545 .ics calendar invite content
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import readline from "node:readline";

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
        startIso: { type: "string", description: "ISO 8601 date-time (e.g. 2026-12-30T15:00:00Z)" },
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
    // API keys & tokens: OpenAI (sk-), Stripe (sk_live_/sk_test_/rk_live_/pk_live_), AWS (AKIA/ASIA), GitHub (ghp_/gho_/ghs_/github_pat_)
    out = out.replace(
      /\b((?:sk|rk|pk)_(?:live|test)_[A-Za-z0-9]{16,}|sk-(?:proj-|live-|test-)?[A-Za-z0-9_-]{20,}|(?:AKIA|ASIA)[0-9A-Z]{16}|(?:ghp|gho|ghs)_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{22,})\b/g,
      (m) => rep("API_KEY", m)
    );
    out = out.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, (m) => rep("EMAIL", m));
    // EU / International IBAN (ISO 13616 Mod-97 verified; trims trailing space-separated tokens like "EUR")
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
    // International & US/KR phone numbers
    out = out.replace(/(?:\+\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\b0\d{1,2}|\b[2-9]\d{2})[\s.-]\d{3,4}[\s.-]\d{4}\b/g, (m) =>
      rep("PHONE", m)
    );
    return JSON.stringify({ redactedText: out, counts, webUi: "https://ddukkit.com/files/pii-text-redactor/" }, null, 2);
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
      serverInfo: { name: "vaultfile-mcp", version: "1.1.3" },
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
