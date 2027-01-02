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
  { url: "https://ddukkit.com/", mustContain: "56종" },
  { url: "https://ddukkit.com/en", mustContain: "56 Zero-Upload" },
  { url: "https://ddukkit.com/k/insta-font", mustContain: "인스타 폰트 변환기" },
  { url: "https://ddukkit.com/k/fancy-text-en", mustContain: "VaultFile — 56 Zero-Upload" },
  { url: "https://ddukkit.com/k/kaomoji", mustContain: "귀여운 카오모지" },
  { url: "https://ddukkit.com/k/blank-text", mustContain: "U+3164" },
  { url: "https://ddukkit.com/k/handwriting-font", mustContain: "손글씨 폰트" },
  { url: "https://ddukkit.com/about", mustContain: "SummonPet Studio" },
  { url: "https://ddukkit.com/faq", mustContain: "FAQPage" },
  { url: "https://ddukkit.com/stories", mustContain: "insta-font-kaomoji-guide" },
  { url: "https://ddukkit.com/geulkkumi/", mustContain: "ca-pub-9828999554814217" },
  { url: "https://ddukkit.com/gwangclick/", mustContain: "ca-pub-9828999554814217" },
  { url: "https://ddukkit.com/fridge/", mustContain: "ca-pub-9828999554814217" },
  { url: "https://ddukkit.com/ads.txt", mustContain: "pub-9828999554814217" },
  { url: "https://ddukkit.com/robots.txt", mustContain: "/files/sitemap.xml" },
  { url: "https://ddukkit.com/sitemap.xml", mustContain: "/files/vs/ilovepdf/" },
  { url: "https://ddukkit.com/files/", mustContain: "ca-pub-9828999554814217" },
  { url: "https://ddukkit.com/files/ko/", mustContain: "/k/insta-font" },
  { url: "https://ddukkit.com/files/ko/guides/", mustContain: "실전 가이드" },
  { url: "https://ddukkit.com/files/ja/", mustContain: "56" },
  { url: "https://ddukkit.com/files/it/", mustContain: "Zero-Upload" },
  { url: "https://ddukkit.com/files/fr/", mustContain: "RGPD" },
  { url: "https://ddukkit.com/files/de/", mustContain: "DSGVO" },
  { url: "https://ddukkit.com/files/zh-tw/", mustContain: "免上傳" },
  { url: "https://ddukkit.com/files/pl/", mustContain: "RODO" },
  { url: "https://ddukkit.com/files/vs/ilovepdf/", mustContain: "iLovePDF" },
  { url: "https://ddukkit.com/files/ko/vs/smallpdf/", mustContain: "Smallpdf" },
  { url: "https://ddukkit.com/files/ja/vs/ilovepdf/", mustContain: "0バイト" },
  { url: "https://ddukkit.com/files/de/vs/ilovepdf/", mustContain: "DSGVO" },
  { url: "https://ddukkit.com/files/vs/sejda/", mustContain: "Sejda" },
  { url: "https://ddukkit.com/files/vs/remove-bg/", mustContain: "Remove.bg" },
  { url: "https://ddukkit.com/files/vs/photoroom/", mustContain: "Photoroom" },
  { url: "https://ddukkit.com/files/vs/jwt-io/", mustContain: "jwt.io" },
  { url: "https://ddukkit.com/files/json-jwt-formatter/", mustContain: "JWT" },
  { url: "https://ddukkit.com/files/ko/word-byte-token-counter/", mustContain: "글자수" },
  { url: "https://ddukkit.com/files/text-code-diff-checker/", mustContain: "Diff" },
  { url: "https://ddukkit.com/files/secret-password-key-generator/", mustContain: "UUID" },
  { url: "https://ddukkit.com/files/bates-stamp-pdf/", mustContain: "pdf-lib.min.js" },
  { url: "https://ddukkit.com/files/csv-pii-anonymizer/", mustContain: "GDPR" },
  { url: "https://ddukkit.com/files/har-secret-sanitizer/", mustContain: "HAR" },
  { url: "https://ddukkit.com/files/ecommerce-product-photo-studio/", mustContain: "Amazon" },
  { url: "https://ddukkit.com/files/guides/bates-numbering-pdf-offline-legal-discovery/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/guides/anonymize-csv-excel-pii-gdpr-hipaa-offline/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/guides/sanitize-har-file-strip-cookies-tokens-offline/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/guides/amazon-etsy-shopify-white-background-product-photos-batch/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/ko/guides/bates-numbering-pdf-offline-legal-discovery/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/de/guides/anonymize-csv-excel-pii-gdpr-hipaa-offline/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/ja/guides/amazon-etsy-shopify-white-background-product-photos-batch/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/fr/guides/anonymize-csv-excel-pii-gdpr-hipaa-offline/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/ja/guides/", mustContain: "ゼロアップロード" },
  { url: "https://ddukkit.com/files/zh-tw/guides/", mustContain: "實戰指南" },
  { url: "https://ddukkit.com/files/de/guides/", mustContain: "DSGVO" },
  { url: "https://ddukkit.com/files/global-hub/", mustContain: "Reviewer Press Kit" },
  { url: "https://ddukkit.com/files/pro/", mustContain: "vf-roi-seats" },
  { url: "https://ddukkit.com/files/ko/pro/", mustContain: "요금제" },
  { url: "https://ddukkit.com/files/ja/guides/scrub-pii-ssn-api-keys-before-chatgpt/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/de/guides/convert-qbo-ofx-bank-statements-to-csv/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/fr/guides/compress-pdf-under-100kb-without-uploading/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/fr/guides/scrub-pii-ssn-api-keys-before-chatgpt/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/zh-tw/guides/compress-pdf-under-100kb-without-uploading/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/zh-tw/guides/scrub-pii-ssn-api-keys-before-chatgpt/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/ko/guides/strip-iphone-gps-exif-metadata-photos/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/ko/guides/permanent-pdf-redaction-flatten-security/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/ko/guides/visual-compare-two-pdf-contracts-free/", mustContain: "vf-guide-h2" },
  { url: "https://ddukkit.com/files/feeds/ja.xml", mustContain: "pubsubhubbub.appspot.com" },
  { url: "https://ddukkit.com/files/pii-text-redactor/", mustContain: "API Keys" },
  { url: "https://ddukkit.com/files/bank-statement-csv-cleaner/", mustContain: "QuickBooks" },
  { url: "https://ddukkit.com/files/guides/", mustContain: "compress-pdf-under-100kb" },
  { url: "https://ddukkit.com/files/mcp/", mustContain: "v1.2.0" },
  { url: "https://ddukkit.com/files/sitemap.xml", mustContain: "/files/de/" },
  { url: "https://ddukkit.com/files/llms.txt", mustContain: "VaultFile by ddukkit" },
  { url: "https://ddukkit.com/files/d4f8e2a91c6b40739e5a12c8b0f74e31.txt", mustContain: "d4f8e2a91c6b40739e5a12c8b0f74e31" },
  { url: "https://ddukkit.com/api/vaultfile/verify-license", mustContain: "vaultfile-gumroad-license-verifier" },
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
