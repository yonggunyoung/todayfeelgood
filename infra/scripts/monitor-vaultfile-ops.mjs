#!/usr/bin/env node
/**
 * VaultFile Live Production, SEO, AdSense & Uptime Operations Monitor
 * Verifies live https://ddukkit.com + /files/ endpoints, TTFB, AdSense meta/ads.txt,
 * robots.txt dual-sitemap declaration, llms.txt, and records timestamped metrics.
 */

import { appendFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..", "..");
const logPath = resolve(repoRoot, ".agents", "reports", "live-ops-log.jsonl");

const CHECKS = [
  { url: "https://ddukkit.com/", mustContain: "파일금고" },
  { url: "https://ddukkit.com/en", mustContain: "VaultFile" },
  { url: "https://ddukkit.com/ads.txt", mustContain: "pub-9828999554814217" },
  { url: "https://ddukkit.com/robots.txt", mustContain: "/files/sitemap.xml" },
  { url: "https://ddukkit.com/sitemap.xml", mustContain: "/files/pii-text-redactor/" },
  { url: "https://ddukkit.com/files/", mustContain: "ca-pub-9828999554814217" },
  { url: "https://ddukkit.com/files/ko/", mustContain: "48종" },
  { url: "https://ddukkit.com/files/pii-text-redactor/", mustContain: "API Keys" },
  { url: "https://ddukkit.com/files/bank-statement-csv-cleaner/", mustContain: "QuickBooks" },
  { url: "https://ddukkit.com/files/guides/", mustContain: "compress-pdf-under-100kb" },
  { url: "https://ddukkit.com/files/mcp/", mustContain: "vaultfile-mcp" },
  { url: "https://ddukkit.com/files/sitemap.xml", mustContain: "/files/de/" },
  { url: "https://ddukkit.com/files/llms.txt", mustContain: "VaultFile by ddukkit" },
  { url: "https://ddukkit.com/files/d4f8e2a91c6b40739e5a12c8b0f74e31.txt", mustContain: "d4f8e2a91c6b40739e5a12c8b0f74e31" },
];

async function run() {
  const results = [];
  let passed = 0;

  for (const c of CHECKS) {
    const t0 = Date.now();
    try {
      const res = await fetch(c.url, { headers: { "User-Agent": "VaultFile-Ops-Monitor/1.0" } });
      const body = await res.text();
      const ms = Date.now() - t0;
      const ok = res.status === 200 && body.includes(c.mustContain);
      if (ok) passed++;
      results.push({ url: c.url, status: res.status, ms, matched: body.includes(c.mustContain), ok });
      console.log(`${ok ? "✅" : "❌"} [${res.status}] ${String(ms).padStart(4)}ms  ${c.url}`);
    } catch (err) {
      results.push({ url: c.url, status: 0, ms: Date.now() - t0, ok: false, error: err.message });
      console.log(`❌ [ERR] ${c.url} — ${err.message}`);
    }
  }

  const record = {
    ts: new Date().toISOString(),
    passed,
    total: CHECKS.length,
    allGreen: passed === CHECKS.length,
    avgMs: Math.round(results.reduce((a, r) => a + r.ms, 0) / Math.max(1, results.length)),
    failures: results.filter((r) => !r.ok),
  };

  mkdirSync(dirname(logPath), { recursive: true });
  appendFileSync(logPath, JSON.stringify(record) + "\n", "utf8");
  console.log(`\n[Ops Monitor] ${passed}/${CHECKS.length} LIVE checks passed (avg ${record.avgMs} ms). Log saved to ${logPath}`);
  if (!record.allGreen) process.exitCode = 1;
}

run();
