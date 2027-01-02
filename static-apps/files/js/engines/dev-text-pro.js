/**
 * VaultFile by ddukkit — Wave 3 High-CPC Local Dev, Text, Diff & Security Engines
 * 100% Client-Side Browser Execution (Zero Dependencies, WebCrypto CSPRNG, 0 Bytes Uploaded)
 *
 * Exports:
 *  - formatJsonYamlJwt(opts)       : JSON pretty/minify, JSON->YAML, Zero-Upload JWT Header/Payload Decoder
 *  - diffTwoTexts(opts)            : LCS line-level diff + downloadable visual HTML diff report & .diff patch
 *  - analyzeWordByteTokens(opts)   : Char/No-Space/UTF-8 Byte/EUC-KR Byte/Word/Reading/LLM Token & SEO Density
 *  - generateSecretsAndKeys(opts)  : WebCrypto CSPRNG Password, Passphrase, 256-bit .env Secrets, UUID v4 & v7
 */

function toYaml(value, indent = 0) {
  const pad = "  ".repeat(indent);
  if (value === null) return "null";
  if (typeof value === "boolean" || typeof value === "number") return String(value);
  if (typeof value === "string") {
    if (
      value === "" ||
      /^(?:true|false|yes|no|on|off|null|~)$/i.test(value) ||
      /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value) ||
      /^['"]|[:#\-\n\r{}\[\],&*?|>!%@`]|^\s|\s$/.test(value)
    ) {
      return JSON.stringify(value);
    }
    return value;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    return value
      .map((item) => {
        if (item !== null && typeof item === "object") {
          const nested = toYaml(item, indent + 1);
          return `${pad}- ${nested.trimStart()}`;
        }
        return `${pad}- ${toYaml(item, indent + 1)}`;
      })
      .join("\n");
  }
  const keys = Object.keys(value);
  if (keys.length === 0) return "{}";
  return keys
    .map((k) => {
      const v = value[k];
      const safeKey = /[:#\s]/.test(k) ? JSON.stringify(k) : k;
      if (v !== null && typeof v === "object" && (!Array.isArray(v) || v.length > 0) && (Array.isArray(v) || Object.keys(v).length > 0)) {
        return `${pad}${safeKey}:\n${toYaml(v, indent + 1)}`;
      }
      return `${pad}${safeKey}: ${toYaml(v, indent + 1)}`;
    })
    .join("\n");
}

function decodeBase64Url(segment) {
  const b64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export async function formatJsonYamlJwt(opts = {}) {
  const mode = opts.mode || "format-json";
  const raw = String(opts.rawInput || "").trim();
  if (!raw) throw new Error("Please paste JSON or a JWT token to inspect locally.");

  if (mode === "decode-jwt") {
    const clean = raw.replace(/^Bearer\s+/i, "").trim();
    const parts = clean.split(".");
    if (parts.length < 2) {
      throw new Error("Invalid JWT format — expected header.payload.signature (3 dot-separated Base64URL parts).");
    }
    const header = JSON.parse(decodeBase64Url(parts[0]));
    const payload = JSON.parse(decodeBase64Url(parts[1]));
    const nowSec = Math.floor(Date.now() / 1000);
    const timing = {};
    for (const k of ["iat", "nbf", "exp"]) {
      if (typeof payload[k] === "number") {
        timing[k] = new Date(payload[k] * 1000).toISOString();
      }
    }
    const expired = typeof payload.exp === "number" ? payload.exp < nowSec : null;
    const report = {
      securityNotice: "Decoded 100% locally in browser RAM (0 bytes sent to any server).",
      algorithm: header.alg || "unknown",
      expired,
      timestampsUtc: timing,
      header,
      payload,
      signaturePresent: Boolean(parts[2] && parts[2].length > 0),
    };
    const out = JSON.stringify(report, null, 2);
    return [
      {
        blob: new Blob([out], { type: "application/json;charset=utf-8" }),
        name: "decoded-jwt-local.json",
        originalSize: raw.length,
        note: `JWT alg=${report.algorithm}${expired === true ? " · EXPIRED" : expired === false ? " · VALID WINDOW" : ""}`,
        previewText: out,
      },
    ];
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`JSON Syntax Error: ${err.message}`);
  }

  if (mode === "minify-json") {
    const min = JSON.stringify(parsed);
    return [
      {
        blob: new Blob([min], { type: "application/json;charset=utf-8" }),
        name: "minified.json",
        originalSize: new TextEncoder().encode(raw).length,
        note: "Valid JSON minified locally",
        previewText: min.slice(0, 4000),
      },
    ];
  }

  if (mode === "json-to-yaml") {
    const yaml = toYaml(parsed) + "\n";
    return [
      {
        blob: new Blob([yaml], { type: "text/yaml;charset=utf-8" }),
        name: "converted.yaml",
        originalSize: new TextEncoder().encode(raw).length,
        note: "Converted JSON → clean YAML locally",
        previewText: yaml.slice(0, 4000),
      },
    ];
  }

  const spaces = Number(opts.indentSpaces) === 4 ? 4 : 2;
  const pretty = JSON.stringify(parsed, null, spaces) + "\n";
  return [
    {
      blob: new Blob([pretty], { type: "application/json;charset=utf-8" }),
      name: "formatted.json",
      originalSize: new TextEncoder().encode(raw).length,
      note: `Valid JSON formatted (${spaces}-space indent)`,
      previewText: pretty.slice(0, 4000),
    },
  ];
}

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function diffTwoTexts(opts = {}) {
  const ignoreCase = Boolean(opts.ignoreCase);
  const trimWs = Boolean(opts.trimWhitespace);
  const norm = (line) => {
    let s = trimWs ? line.trim() : line;
    if (ignoreCase) s = s.toLowerCase();
    return s;
  };

  const a = String(opts.textA || "").replace(/\r\n/g, "\n").split("\n");
  const b = String(opts.textB || "").replace(/\r\n/g, "\n").split("\n");

  // Trim identical prefix & suffix lines first so edits anywhere in 10,000-line files diff accurately!
  let prefix = 0;
  while (prefix < a.length && prefix < b.length && norm(a[prefix]) === norm(b[prefix])) prefix++;
  let suffix = 0;
  while (
    suffix < a.length - prefix &&
    suffix < b.length - prefix &&
    norm(a[a.length - 1 - suffix]) === norm(b[b.length - 1 - suffix])
  ) {
    suffix++;
  }

  const midA = a.slice(prefix, a.length - suffix);
  const midB = b.slice(prefix, b.length - suffix);
  const MAX_LCS = 1200;
  const truncated = midA.length > MAX_LCS || midB.length > MAX_LCS;
  const m = Math.min(midA.length, MAX_LCS);
  const n = Math.min(midB.length, MAX_LCS);

  // LCS DP table on changed middle region
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (norm(midA[i]) === norm(midB[j])) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const ops = [];
  let added = 0;
  let removed = 0;
  let same = 0;

  for (let k = 0; k < prefix; k++) {
    ops.push({ type: "same", lineA: k + 1, lineB: k + 1, text: b[k] });
    same++;
  }

  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (norm(midA[i]) === norm(midB[j])) {
      ops.push({ type: "same", lineA: prefix + i + 1, lineB: prefix + j + 1, text: midB[j] });
      same++;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ type: "del", lineA: prefix + i + 1, lineB: "", text: midA[i] });
      removed++;
      i++;
    } else {
      ops.push({ type: "add", lineA: "", lineB: prefix + j + 1, text: midB[j] });
      added++;
      j++;
    }
  }
  while (i < m) {
    ops.push({ type: "del", lineA: prefix + i + 1, lineB: "", text: midA[i++] });
    removed++;
  }
  while (j < n) {
    ops.push({ type: "add", lineA: "", lineB: prefix + j + 1, text: midB[j++] });
    added++;
  }
  if (truncated) {
    for (let k = m; k < midA.length; k++) {
      ops.push({ type: "del", lineA: prefix + k + 1, lineB: "", text: midA[k] });
      removed++;
    }
    for (let k = n; k < midB.length; k++) {
      ops.push({ type: "add", lineA: "", lineB: prefix + k + 1, text: midB[k] });
      added++;
    }
  }
  for (let k = 0; k < suffix; k++) {
    const idxA = a.length - suffix + k;
    const idxB = b.length - suffix + k;
    ops.push({ type: "same", lineA: idxA + 1, lineB: idxB + 1, text: b[idxB] });
    same++;
  }

  const unified = [
    `--- Original (v1: ${a.length} lines)`,
    `+++ Revised  (v2: ${b.length} lines)`,
    `@@ Summary: +${added} added, -${removed} removed, =${same} unchanged${truncated ? " (large diff tail linearized)" : ""} @@`,
    ...ops.map((o) => `${o.type === "add" ? "+ " : o.type === "del" ? "- " : "  "}${o.text}`),
  ].join("\n");

  const htmlReport = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>VaultFile Local Diff Report</title>
<style>body{font-family:ui-monospace,Consolas,monospace;background:#0f172a;color:#e2e8f0;padding:24px;margin:0}
h1{font-family:system-ui,sans-serif;font-size:18px;margin:0 0 8px}
.meta{font-family:system-ui,sans-serif;font-size:13px;color:#94a3b8;margin-bottom:16px}
table{width:100%;border-collapse:collapse;font-size:13px}td{padding:3px 8px;white-space:pre-wrap;vertical-align:top}
.ln{width:42px;color:#64748b;text-align:right;user-select:none;border-right:1px solid #1e293b}
.add{background:rgba(16,185,129,.18);color:#a7f3d0}.del{background:rgba(239,68,68,.2);color:#fecaca}</style></head>
<body><h1>VaultFile Zero-Upload Diff Report</h1>
<div class="meta">+${added} added · -${removed} removed · =${same} unchanged · Generated 100% locally via https://ddukkit.com/files/text-code-diff-checker/</div>
<table>${ops
    .map(
      (o) =>
        `<tr class="${o.type}"><td class="ln">${o.lineA}</td><td class="ln">${o.lineB}</td><td>${o.type === "add" ? "+ " : o.type === "del" ? "- " : "  "}${escapeHtml(o.text)}</td></tr>`
    )
    .join("")}</table></body></html>`;

  return [
    {
      blob: new Blob([unified + "\n"], { type: "text/plain;charset=utf-8" }),
      name: "comparison.diff",
      note: `+${added} added · -${removed} removed · =${same} unchanged`,
      previewText: unified.slice(0, 4500),
    },
    {
      blob: new Blob([htmlReport], { type: "text/html;charset=utf-8" }),
      name: "visual-diff-report.html",
      note: "Standalone color-coded visual HTML diff report",
    },
  ];
}

export async function analyzeWordByteTokens(opts = {}) {
  const text = String(opts.rawText || "");
  if (!text.trim()) throw new Error("Please enter or paste text to count characters, bytes & LLM tokens.");

  const charsWithSpaces = [...text].length;
  const charsNoSpaces = [...text.replace(/\s/g, "")].length;
  const utf8Bytes = new TextEncoder().encode(text).length;

  // Classic EUC-KR / Shift-JIS 2-byte estimate (essential for Korean resume & Japanese ES portals)
  let cjk2Byte = 0;
  let cjkChars = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (cp > 0x7f) {
      cjk2Byte += 2;
      if ((cp >= 0xac00 && cp <= 0xd7af) || (cp >= 0x3040 && cp <= 0x9fff)) cjkChars++;
    } else {
      cjk2Byte += 1;
    }
  }

  // Separate non-CJK space-delimited words from CJK characters so reading time never double-counts Korean
  // and space-less Japanese/Chinese text reports accurate word/unit counts.
  const nonCjkText = text.replace(/[\uAC00-\uD7AF\u3040-\u9FFF]/g, " ");
  const nonCjkWords = nonCjkText.trim().split(/\s+/).filter(Boolean).length;
  const wordCount = nonCjkWords + Math.round(cjkChars / 2);
  const lines = text.replace(/\r\n/g, "\n").split("\n").length;
  const paragraphs = text.trim().split(/\n\s*\n/).filter(Boolean).length;
  const sentences = text.split(/[.!?。！？]+/).map((s) => s.trim()).filter(Boolean).length;

  // Estimated LLM tokens (GPT-4o / Claude / Gemini heuristic: ~1.4 CJK chars/tok, ~4 Latin chars/tok)
  const latinChars = Math.max(0, charsWithSpaces - cjkChars);
  const estTokens = Math.max(1, Math.round(latinChars / 4 + cjkChars / 1.4));
  const readSec = Math.max(1, Math.round((nonCjkWords / 220 + cjkChars / 500) * 60));

  // Top 8 keyword density (tokens >= 2 chars)
  const freq = new Map();
  for (const w of text.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) || []) {
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  const topKeywords = [...freq.entries()]
    .sort((x, y) => y[1] - x[1])
    .slice(0, 8)
    .map(([word, count]) => `${word} (${count})`);

  const summary = [
    `═══ VaultFile Local Text, Byte & LLM Token Report ═══`,
    `Characters (with spaces)    : ${charsWithSpaces.toLocaleString()}`,
    `Characters (no spaces)      : ${charsNoSpaces.toLocaleString()}`,
    `UTF-8 Exact Bytes           : ${utf8Bytes.toLocaleString()} B`,
    `Resume/Portal 2-Byte (KR/JP): ${cjk2Byte.toLocaleString()} B`,
    `Words                       : ${wordCount.toLocaleString()}`,
    `Sentences / Paragraphs      : ${sentences} sentences · ${paragraphs} paragraphs · ${lines} lines`,
    `Estimated Reading Time      : ${readSec < 60 ? `${readSec} sec` : `${Math.floor(readSec / 60)}m ${readSec % 60}s`}`,
    `Estimated LLM Tokens        : ~${estTokens.toLocaleString()} tokens (GPT-4o / Claude / Gemini)`,
    `Top Keywords                : ${topKeywords.join(", ") || "—"}`,
  ].join("\n");

  const jsonPayload = JSON.stringify(
    {
      charsWithSpaces,
      charsNoSpaces,
      utf8Bytes,
      portal2Byte: cjk2Byte,
      wordCount,
      sentences,
      paragraphs,
      lines,
      readingSeconds: readSec,
      estimatedLlmTokens: estTokens,
      topKeywords,
    },
    null,
    2
  );

  return [
    {
      blob: new Blob([summary + "\n"], { type: "text/plain;charset=utf-8" }),
      name: "text-token-report.txt",
      note: `${charsWithSpaces.toLocaleString()} chars · ${utf8Bytes.toLocaleString()} B · ~${estTokens.toLocaleString()} LLM tokens`,
      previewText: summary,
    },
    {
      blob: new Blob([jsonPayload + "\n"], { type: "application/json;charset=utf-8" }),
      name: "text-metrics.json",
      note: "Structured JSON metrics export",
    },
  ];
}

// 256 distinct easy-to-type words (8.0 bits/word): 6 words + 2-digit number = ~54.5 bits total CSPRNG entropy
const DICE_WORDS = [
  "acorn", "agate", "alder", "amber", "anchor", "anise", "anvil", "apex", "apricot", "arbor", "arrow", "aspen", "aster", "atlas", "atoll", "aurora",
  "badge", "balsa", "bamboo", "basalt", "basil", "beacon", "beech", "berry", "bison", "birch", "blade", "bloom", "bluff", "boulder", "branch", "breeze",
  "briar", "brook", "cairn", "canyon", "caper", "carob", "cedar", "chalk", "chime", "cider", "cinder", "cipher", "citron", "cliff", "clover", "cobalt",
  "comet", "condor", "copper", "coral", "crane", "creek", "crest", "crisp", "crocus", "crown", "cypress", "dahlia", "dawn", "delta", "dewdrop", "drift",
  "dune", "eagle", "echo", "eddy", "elder", "elm", "ember", "emerald", "ermine", "estuary", "fable", "falcon", "fennel", "fern", "field", "finch",
  "fjord", "flame", "flint", "flora", "flute", "foothill", "forest", "forge", "fossil", "foxglove", "frost", "gable", "garnet", "geyser", "ginger", "glacier",
  "glade", "gleam", "glen", "granite", "grove", "gull", "harbor", "harvest", "haven", "hazel", "heath", "hemlock", "heron", "hickory", "hollow", "horizon",
  "ibis", "icicle", "indigo", "inlet", "iris", "island", "ivory", "jade", "jasper", "juniper", "kayak", "kelp", "kestrel", "kettle", "lagoon", "lantern",
  "larch", "lark", "laurel", "lava", "leaf", "lichen", "lilac", "linden", "linnet", "lotus", "lupine", "lynx", "magpie", "mallow", "maple", "marble",
  "marsh", "meadow", "merlin", "mesa", "mica", "millet", "mint", "mist", "monarch", "moss", "mulberry", "myrtle", "narwhal", "nebula", "nectar", "nettle",
  "nickel", "nimbus", "north", "nutmeg", "oak", "oasis", "obsidian", "ochre", "olive", "onyx", "opal", "orbit", "orchid", "oriole", "osprey", "otter",
  "owl", "oyster", "paddle", "palm", "papaya", "parrot", "pebble", "pecan", "pelican", "peony", "pepper", "perch", "petal", "pewter", "photon", "pine",
  "pipit", "plover", "plum", "poplar", "poppy", "prairie", "prism", "puffin", "pulse", "pumice", "quail", "quartz", "quince", "quiver", "radish", "rain",
  "rapids", "raven", "redwood", "reed", "reef", "ridge", "ripple", "river", "robin", "rowan", "ruby", "russet", "sable", "saffron", "sage", "salmon",
  "sandal", "sapphire", "savanna", "scarlet", "sequoia", "serval", "shale", "shell", "shimmer", "signal", "silver", "siskin", "slate", "snow", "solar", "sorrel",
  "sparrow", "spruce", "starling", "summit", "sundial", "swallow", "sycamore", "tamarind", "thistle", "thrush", "thyme", "timber", "topaz", "tulip", "velvet", "zephyr",
];

function randInt(max) {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let v;
  do {
    crypto.getRandomValues(buf);
    v = buf[0];
  } while (v >= limit);
  return v % max;
}

function makeUuidV4() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

let _lastUuidV7Ms = 0n;
let _uuidV7Seq = 0;

function makeUuidV7() {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  let ts = BigInt(Date.now());
  if (ts === _lastUuidV7Ms) {
    _uuidV7Seq = (_uuidV7Seq + 1) & 0x0fff;
    if (_uuidV7Seq === 0) ts = _lastUuidV7Ms + 1n;
  } else {
    _lastUuidV7Ms = ts;
    _uuidV7Seq = ((b[6] & 0x0f) << 8) | b[7];
  }
  b[0] = Number((ts >> 40n) & 0xffn);
  b[1] = Number((ts >> 32n) & 0xffn);
  b[2] = Number((ts >> 24n) & 0xffn);
  b[3] = Number((ts >> 16n) & 0xffn);
  b[4] = Number((ts >> 8n) & 0xffn);
  b[5] = Number(ts & 0xffn);
  b[6] = 0x70 | ((_uuidV7Seq >> 8) & 0x0f);
  b[7] = _uuidV7Seq & 0xff;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export async function generateSecretsAndKeys(opts = {}) {
  const mode = opts.mode || "password";
  const count = Math.min(100, Math.max(1, Number(opts.count) || 10));
  const length = Math.min(64, Math.max(12, Number(opts.length) || 24));
  const useSymbols = opts.includeSymbols !== false;

  const lines = [];
  let note = "";
  let filename = "vaultfile-secrets.txt";

  if (mode === "api-hex256") {
    filename = "vaultfile-secrets.env";
    for (let i = 0; i < count; i++) {
      const bytes = new Uint8Array(32);
      crypto.getRandomValues(bytes);
      const hex = [...bytes].map((x) => x.toString(16).padStart(2, "0")).join("");
      const b64u = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      lines.push(`SECRET_HEX_${i + 1}=${hex}`);
      lines.push(`SECRET_B64_${i + 1}=${b64u}`);
    }
    note = `${count} × 256-bit WebCrypto CSPRNG .env secret pairs (256 bits entropy)`;
  } else if (mode === "passphrase") {
    const bitsTotal = (6 * Math.log2(DICE_WORDS.length) + Math.log2(90)).toFixed(1);
    for (let i = 0; i < count; i++) {
      const words = [0, 1, 2, 3, 4, 5].map(() => DICE_WORDS[randInt(DICE_WORDS.length)]);
      const num = 10 + randInt(90);
      lines.push(`${words.join("-")}-${num}`);
    }
    note = `${count} Diceware passphrases (~${bitsTotal} bits total CSPRNG)`;
  } else if (mode === "uuid-v4") {
    filename = "uuids-v4.txt";
    for (let i = 0; i < count; i++) lines.push(makeUuidV4());
    note = `${count} RFC 4122 UUID v4 identifiers`;
  } else if (mode === "uuid-v7") {
    filename = "uuids-v7.txt";
    for (let i = 0; i < count; i++) lines.push(makeUuidV7());
    note = `${count} time-ordered RFC 9562 UUID v7 identifiers`;
  } else {
    const alphabet =
      "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789" +
      (useSymbols ? "!@#$%^&*-_=+?" : "");
    const entropyBits = Math.round(length * Math.log2(alphabet.length));
    for (let i = 0; i < count; i++) {
      let pw = "";
      for (let k = 0; k < length; k++) pw += alphabet[randInt(alphabet.length)];
      lines.push(pw);
    }
    note = `${count} CSPRNG passwords (${length} chars · ~${entropyBits} bits entropy)`;
  }

  const out = lines.join("\n") + "\n";
  return [
    {
      blob: new Blob([out], { type: "text/plain;charset=utf-8" }),
      name: filename,
      note: `${note} · Generated 100% offline via WebCrypto`,
      previewText: out,
    },
  ];
}
