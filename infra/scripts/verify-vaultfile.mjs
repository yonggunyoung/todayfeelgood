#!/usr/bin/env node
/**
 * VaultFile Automated Contract, Boundary (4-Class), & SEO Parity Verification Suite
 * Following CLAUDE.md Rule 8.1 (Normal / Mapped / None / Tampered boundary verification)
 */

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { LOCALES, TOOLS } from "../../static-apps/files/js/catalog.js";
import { getToolLocalized } from "../../static-apps/files/js/catalog-i18n.js";
import { localizeControlLabel, PRO_MODAL_TIERS_I18N } from "../../static-apps/files/js/controls-i18n.js";
import { COMPETITORS } from "../../static-apps/files/js/comparisons-data.js";
import { EDITORIAL_GUIDES } from "../../static-apps/files/js/guides-data.js";
import { getLocalizedPartner, isGumroadLicenseFormat, MONETIZE_CONFIG, verifyLicenseChecksum } from "../../static-apps/files/js/monetize-config.js";
import { parsePageRanges } from "../../static-apps/files/js/engines/pdf-studio.js";
import {
  analyzeWordByteTokens,
  diffTwoTexts,
  formatJsonYamlJwt,
  generateSecretsAndKeys,
} from "../../static-apps/files/js/engines/dev-text-pro.js";
import { parseBankStatementToCsv, redactPiiText } from "../../static-apps/files/js/engines/global-pro.js";
import { anonymizeCsvPiiSpreadsheet, sanitizeHarAndEnvSecrets } from "../../static-apps/files/js/engines/niche-pro.js";
import {
  convertMarkdownDocument,
  fixGarbledCsv,
  generateQrCodeFiles,
  processBase64File,
} from "../../static-apps/files/js/engines/data-dev.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..", "..");
const filesRoot = resolve(repoRoot, "static-apps", "files");

function generateValidProKey(p1 = "2026", p2 = "PRO1") {
  const payload = `${p1}:${p2}:DDUKKIT_VF_2026`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  const chk = (hash & 0xffff).toString(16).toUpperCase().padStart(4, "0");
  return `VFPRO-${p1}-${p2}-${chk}`;
}

// 1. 4-Class Boundary Test: Offline Pro License Checksum
const validKey = generateValidProKey("2026", "GLBL");
assert.equal(verifyLicenseChecksum(validKey), true, "Normal valid Pro key should verify");
assert.equal(verifyLicenseChecksum(`  ${validKey.toLowerCase()}  `), true, "Lowercase/whitespace mapped key should verify");
assert.equal(verifyLicenseChecksum(""), false, "Empty/None key must fail");
assert.equal(verifyLicenseChecksum(null), false, "Null key must fail");
assert.equal(verifyLicenseChecksum(validKey.slice(0, -1) + (validKey.endsWith("0") ? "1" : "0")), false, "Tampered checksum must fail");

// 1b. Gumroad Live Checkout & UUID License Key Format Boundary Tests
assert.equal(MONETIZE_CONFIG.pricing.checkoutUrlLifetime, "https://yonggun6.gumroad.com/l/vaultfile-pro", "Gumroad lifetime checkout URL must be configured");
assert.equal(MONETIZE_CONFIG.pricing.gumroadProductId, "cjqbrldkfcUFN-iiZJRaXA==", "Gumroad product ID must match");
assert.equal(isGumroadLicenseFormat("A1B2C3D4-E5F60718-9A0B1C2D-3E4F5A6B"), true, "Gumroad 8-8-8-8 hex license key must pass format check");
assert.equal(isGumroadLicenseFormat("550e8400-e29b-41d4-a716-446655440000"), true, "Standard RFC 4122 UUID license key must pass format check");
assert.equal(isGumroadLicenseFormat("VFPRO-2026-GLBL-C3D0"), false, "Legacy VFPRO key is not a Gumroad UUID");
assert.equal(isGumroadLicenseFormat(""), false, "Empty key fails Gumroad format check");

// 1c. 10-Language High-Intent Partner, Controls Localization & Pro Modal Tier Alignment
const jaImagePartner = getLocalizedPartner("image", "ja");
assert.equal(jaImagePartner.href, "#pro-upgrade", "Image vertical post-conversion card must funnel to VaultFile Pro");
assert.ok(jaImagePartner.cta.includes("$29") && !jaImagePartner.cta.includes("Unlock"), "JA post-conversion card must be localized in Japanese");
const dePdfPartner = getLocalizedPartner("pdf", "de");
assert.ok(dePdfPartner.title.includes("500") && dePdfPartner.desc.includes("DSGVO"), "DE post-conversion card must be localized in German");
for (const v of ["legal", "compliance", "devops", "ecom"]) {
  assert.equal(getLocalizedPartner(v, "en").href, "#pro-upgrade", `Wave 4 vertical ${v} (en) must funnel to Pro Pass`);
  assert.equal(getLocalizedPartner(v, "ja").href, "#pro-upgrade", `Wave 4 vertical ${v} (ja) must funnel to Pro Pass`);
  assert.ok(!getLocalizedPartner(v, "ja").cta.includes("Unlock"), `Wave 4 vertical ${v} (ja) must not leak English CTA`);
}
assert.equal(localizeControlLabel("targetKB", "Target Max Size (KB)", "목표 최대 용량 (KB)", "ja"), "目標最大サイズ (KB)", "JA control label must localize");
assert.equal(localizeControlLabel("accountingPreset", "Accounting CSV Format", "회계 CSV 포맷", "de"), "Buchhaltungs-CSV-Format", "DE control label must localize");
for (const lc of Object.keys(LOCALES)) {
  assert.ok(PRO_MODAL_TIERS_I18N[lc]?.comparePlans, `PRO_MODAL_TIERS_I18N missing locale ${lc}`);
}

// 2. 4-Class Boundary Test: PDF Page Range Parser
assert.deepEqual(parsePageRanges("1-3, 5", 6), [0, 1, 2, 4], "Normal range mapping");
assert.deepEqual(parsePageRanges("4-2", 6), [1, 2, 3], "Reversed range clamped/mapped safely");
assert.deepEqual(parsePageRanges("", 4), [0, 1, 2, 3], "None/empty range defaults to all pages");
assert.deepEqual(parsePageRanges("999, -5, abc", 3), [0, 1, 2], "Tampered/out-of-bounds input falls back safely");
assert.notDeepEqual(parsePageRanges("99-105", 5), [4], "Out-of-range 99-105 must never silently extract only page 5");

// 3. SSG SEO Parity Audit across all 863 HTML pages (56 tools x 10 + 10 hubs + 10 pro pricing + 110 vs + 170 guides + mcp + licenses + global-hub)
assert.equal(TOOLS.length, 56, "Expected exactly 56 tools in catalog");
assert.equal(COMPETITORS.length, 10, "Expected 10 BOFU competitor comparisons across 10 locales");
assert.equal(EDITORIAL_GUIDES.length, 16, "Expected 16 editorial SEO guides across 10 locales");
const localeKeys = Object.keys(LOCALES);
assert.equal(localeKeys.length, 10, "Expected 10 global locales (en, ko, ja, es, de, pt, it, fr, zh-tw, pl)");

let checkedPages = 0;
for (const lc of localeKeys) {
  const prefix = LOCALES[lc].prefix.replace(/^\//, "");
  const hubFile = prefix ? resolve(filesRoot, prefix, "index.html") : resolve(filesRoot, "index.html");
  assert.equal(existsSync(hubFile), true, `Missing hub HTML: ${hubFile}`);
  const hubHtml = readFileSync(hubFile, "utf8");
  assert.ok(hubHtml.includes('google-adsense-account" content="ca-pub-9828999554814217"'), `Hub ${lc} missing AdSense meta`);

  // Verify 11 hreflang links (10 locales + x-default)
  const hreflangMatches = hubHtml.match(/rel="alternate" hreflang="/g) || [];
  assert.equal(hreflangMatches.length, 11, `Hub ${lc} must have 11 hreflang alternates`);

  // Verify crawlable 10-language footer <a hreflang> links + Featured Practical Guides cards + Atom feed + SearchAction on hub
  const footerLangMatch = /<nav class="vf-lang-links"[\s\S]*?<\/nav>/.exec(hubHtml);
  assert.ok(footerLangMatch, `Hub ${lc} missing crawlable .vf-lang-links footer nav`);
  assert.equal((footerLangMatch[0].match(/hreflang="/g) || []).length, 10, `Hub ${lc} footer must link all 10 locales`);
  assert.ok(hubHtml.includes('aria-label="Featured Practical Guides"'), `Hub ${lc} missing Featured Practical Guides section`);
  assert.ok(hubHtml.includes('type="application/atom+xml"'), `Hub ${lc} missing localized Atom RSS autodiscovery`);
  assert.ok(hubHtml.includes('"@type":"SearchAction"'), `Hub ${lc} missing WebSite SearchAction JSON-LD`);

  // Verify JSON-LD validity & exact ItemList parity (fixing ezpzfile's 52-vs-60 bug)
  const ldMatch = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(hubHtml);
  assert.ok(ldMatch, `Hub ${lc} missing JSON-LD`);
  const parsedLd = JSON.parse(ldMatch[1]);
  assert.equal(parsedLd[1].numberOfItems, TOOLS.length, "JSON-LD ItemList count must equal rendered tool count");
  checkedPages++;

  for (const t of TOOLS) {
    const toolFile = prefix
      ? resolve(filesRoot, prefix, t.slug, "index.html")
      : resolve(filesRoot, t.slug, "index.html");
    assert.equal(existsSync(toolFile), true, `Missing tool HTML: ${toolFile}`);
    const html = readFileSync(toolFile, "utf8");
    const toolLd = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html);
    assert.ok(toolLd, `Tool ${t.slug} (${lc}) missing JSON-LD`);
    const blocks = JSON.parse(toolLd[1]);
    assert.equal(blocks.length, 4, `Tool ${t.slug} must have 4 JSON-LD schemas (WebApplication, HowTo, FAQPage, BreadcrumbList)`);
    assert.ok(html.includes('aria-label="Guide and Comparison"'), `Tool ${t.slug} (${lc}) missing contextual Guide & Comparison strip`);
    assert.ok(html.includes('aria-label="Technical Specifications"'), `Tool ${t.slug} (${lc}) missing unique Technical Specifications section`);
    assert.ok(html.includes('yonggun6.gumroad.com/l/vaultfile-pro'), `Tool ${t.slug} (${lc}) missing Gumroad Pro Pass CTA`);
    if (t.slug === "bates-stamp-pdf") {
      assert.ok(html.includes("pdf-lib.min.js"), `Tool ${t.slug} (${lc}) must load pdf-lib.min.js`);
    }
    if (lc !== "en") {
      const locPair = getToolLocalized(t, lc);
      assert.notEqual(locPair.name, t.nameEn, `Tool ${t.slug} (${lc}) fell back to English name`);
      assert.notEqual(locPair.desc, t.descEn, `Tool ${t.slug} (${lc}) fell back to English desc`);
      assert.ok(html.includes(`<h1>${locPair.name.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</h1>`), `Tool ${t.slug} (${lc}) H1 must use localized name`);
    }
    checkedPages++;
  }

  // Verify localized /files/{locale}/pro/ Pricing & ROI Calculator page (10 total)
  const proFile = prefix ? resolve(filesRoot, prefix, "pro", "index.html") : resolve(filesRoot, "pro", "index.html");
  assert.equal(existsSync(proFile), true, `Missing pro pricing HTML: ${proFile}`);
  const proHtml = readFileSync(proFile, "utf8");
  assert.ok(proHtml.includes('id="vf-roi-seats"') && proHtml.includes('id="vf-roi-output"'), `Pro pricing ${lc} missing ROI calculator`);
  assert.ok(proHtml.includes('id="vf-telemetry-btn"'), `Pro pricing ${lc} missing interactive telemetry proof button`);
  assert.ok(proHtml.includes("yonggun6.gumroad.com/l/vaultfile-pro"), `Pro pricing ${lc} missing Gumroad checkout CTA`);
  const proVisible = proHtml.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>/g, "");
  assert.ok(!/`[^`]+`/.test(proVisible), `Pro pricing ${lc} contains raw Markdown backticks in visible HTML`);
  if (lc === "fr") {
    assert.ok(proHtml.includes("1 utilisateur") && !proHtml.includes("All 56 local browser tools"), "FR /files/fr/pro/ must be 100% localized in French");
  }
  if (lc === "zh-tw") {
    assert.ok(proHtml.includes("1 人（個人") && !proHtml.includes("All 56 local browser tools"), "ZH-TW /files/zh-tw/pro/ must be 100% localized in Traditional Chinese");
  }
  assert.equal((proHtml.match(/rel="alternate" hreflang="/g) || []).length, 11, `Pro pricing ${lc} must have 11 hreflang alternates`);
  const proLd = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(proHtml);
  assert.ok(proLd && JSON.parse(proLd[1]).length === 3, `Pro pricing ${lc} must have 3 JSON-LD blocks (SoftwareApplication, FAQPage, BreadcrumbList)`);
  checkedPages++;

  // Verify 7 Competitor Comparison ("VS") pages per locale (1 index + 6 competitors = 70 total)
  const vsIndexFile = prefix ? resolve(filesRoot, prefix, "vs", "index.html") : resolve(filesRoot, "vs", "index.html");
  assert.equal(existsSync(vsIndexFile), true, `Missing vs index HTML: ${vsIndexFile}`);
  const vsIndexHtml = readFileSync(vsIndexFile, "utf8");
  assert.equal((vsIndexHtml.match(/rel="alternate" hreflang="/g) || []).length, 11, `VS index ${lc} must have 11 hreflang alternates`);
  checkedPages++;

  for (const comp of COMPETITORS) {
    const vsFile = prefix
      ? resolve(filesRoot, prefix, "vs", comp.slug, "index.html")
      : resolve(filesRoot, "vs", comp.slug, "index.html");
    assert.equal(existsSync(vsFile), true, `Missing vs page HTML: ${vsFile}`);
    const vsHtml = readFileSync(vsFile, "utf8");
    assert.ok(vsHtml.includes('google-adsense-account" content="ca-pub-9828999554814217"'), `VS ${comp.slug} (${lc}) missing AdSense meta`);
    assert.ok(vsHtml.includes('<section class="vf-vs-banner" aria-label="Switch to Lifetime Pass"') && vsHtml.includes("yonggun6.gumroad.com/l/vaultfile-pro"), `VS ${comp.slug} (${lc}) missing semantic <section> BOFU Switch to Lifetime Pass banner`);
    const vsLd = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(vsHtml);
    assert.ok(vsLd, `VS ${comp.slug} (${lc}) missing JSON-LD`);
    assert.equal(JSON.parse(vsLd[1]).length, 3, `VS ${comp.slug} (${lc}) must have 3 JSON-LD blocks (WebPage, FAQPage, BreadcrumbList)`);
    checkedPages++;
  }

  // Verify 13 localized Editorial Guide pages per locale (1 index + 12 guides = 130 total)
  const gIdxFile = prefix ? resolve(filesRoot, prefix, "guides", "index.html") : resolve(filesRoot, "guides", "index.html");
  assert.equal(existsSync(gIdxFile), true, `Missing guides index HTML: ${gIdxFile}`);
  checkedPages++;
  for (const g of EDITORIAL_GUIDES) {
    const gf = prefix
      ? resolve(filesRoot, prefix, "guides", g.slug, "index.html")
      : resolve(filesRoot, "guides", g.slug, "index.html");
    assert.equal(existsSync(gf), true, `Missing localized guide HTML: ${gf}`);
    const gHtml = readFileSync(gf, "utf8");
    assert.equal((gHtml.match(/rel="alternate" hreflang="/g) || []).length, 11, `Guide ${g.slug} (${lc}) must have 11 hreflang alternates`);
    checkedPages++;
  }
}

// 3b. Verify all 40 Flagship Longform Pillar Guides (16 EN + 8 KO + 5 DE + 5 JA + 3 FR + 3 ZH-TW) render deep content + HowTo + FAQPage JSON-LD + zero raw backticks
const REQUIRED_LONGFORM = [
  ["en", "compress-pdf-under-100kb-without-uploading"],
  ["ja", "compress-pdf-under-100kb-without-uploading"],
  ["ko", "compress-pdf-under-100kb-without-uploading"],
  ["de", "compress-pdf-under-100kb-without-uploading"],
  ["fr", "compress-pdf-under-100kb-without-uploading"],
  ["zh-tw", "compress-pdf-under-100kb-without-uploading"],
  ["en", "scrub-pii-ssn-api-keys-before-chatgpt"],
  ["ko", "scrub-pii-ssn-api-keys-before-chatgpt"],
  ["ja", "scrub-pii-ssn-api-keys-before-chatgpt"],
  ["de", "scrub-pii-ssn-api-keys-before-chatgpt"],
  ["fr", "scrub-pii-ssn-api-keys-before-chatgpt"],
  ["zh-tw", "scrub-pii-ssn-api-keys-before-chatgpt"],
  ["en", "convert-qbo-ofx-bank-statements-to-csv"],
  ["ja", "convert-qbo-ofx-bank-statements-to-csv"],
  ["de", "convert-qbo-ofx-bank-statements-to-csv"],
  ["en", "strip-iphone-gps-exif-metadata-photos"],
  ["ko", "strip-iphone-gps-exif-metadata-photos"],
  ["en", "permanent-pdf-redaction-flatten-security"],
  ["ko", "permanent-pdf-redaction-flatten-security"],
  ["en", "visual-compare-two-pdf-contracts-free"],
  ["ko", "visual-compare-two-pdf-contracts-free"],
  ["en", "heic-vs-jpg-vs-webp-vs-avif-benchmarks"],
  ["en", "free-freelance-pdf-invoice-usd-eur"],
  ["en", "fix-garbled-csv-encoding-excel-utf8-bom"],
  ["en", "mp4-screen-recording-to-animated-gif-offline"],
  ["en", "us-visa-eu-passport-photo-size-guide"],
  ["en", "client-side-browser-processing-gdpr-hipaa-audit"],
  ["en", "bates-numbering-pdf-offline-legal-discovery"],
  ["ko", "bates-numbering-pdf-offline-legal-discovery"],
  ["en", "anonymize-csv-excel-pii-gdpr-hipaa-offline"],
  ["ko", "anonymize-csv-excel-pii-gdpr-hipaa-offline"],
  ["de", "anonymize-csv-excel-pii-gdpr-hipaa-offline"],
  ["ja", "anonymize-csv-excel-pii-gdpr-hipaa-offline"],
  ["fr", "anonymize-csv-excel-pii-gdpr-hipaa-offline"],
  ["en", "sanitize-har-file-strip-cookies-tokens-offline"],
  ["de", "sanitize-har-file-strip-cookies-tokens-offline"],
  ["en", "amazon-etsy-shopify-white-background-product-photos-batch"],
  ["ko", "amazon-etsy-shopify-white-background-product-photos-batch"],
  ["ja", "amazon-etsy-shopify-white-background-product-photos-batch"],
  ["zh-tw", "amazon-etsy-shopify-white-background-product-photos-batch"],
];
for (const [lc, slug] of REQUIRED_LONGFORM) {
  const prefix = LOCALES[lc].prefix.replace(/^\//, "");
  const gPath = prefix ? resolve(filesRoot, prefix, "guides", slug, "index.html") : resolve(filesRoot, "guides", slug, "index.html");
  const gHtml = readFileSync(gPath, "utf8");
  assert.ok(gHtml.includes('class="vf-guide-h2"'), `Longform guide ${lc}/${slug} missing longform sections`);
  assert.ok(gHtml.includes('"@type":"HowTo"') && gHtml.includes('"@type":"FAQPage"'), `Longform guide ${lc}/${slug} missing HowTo/FAQPage JSON-LD`);
  const gVisible = gHtml.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>/g, "");
  assert.ok(!/`[^`]+`/.test(gVisible), `Longform guide ${lc}/${slug} contains raw Markdown backticks in visible HTML`);
  const plain = gHtml.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  assert.ok(plain.length >= 4000, `Longform guide ${lc}/${slug} too short (${plain.length} chars)`);
}

// 4. Verify Global Authority Pages (mcp, licenses, global-hub), Atom RSS Feeds, Wave 3 Engines, and live stdio MCP handshake
for (const extra of ["mcp/index.html", "licenses/index.html", "global-hub/index.html"]) {
  assert.equal(existsSync(resolve(filesRoot, extra)), true, `Missing page: ${extra}`);
  checkedPages++;
}
for (const fl of localeKeys) {
  const fp = resolve(filesRoot, "feeds", `${fl}.xml`);
  assert.equal(existsSync(fp), true, `Missing Atom RSS feed: ${fp}`);
  const xml = readFileSync(fp, "utf8");
  assert.ok(xml.includes("pubsubhubbub.appspot.com"), `Feed ${fl}.xml must include WebSub hub`);
}

// 4b. Verify Wave 3 Local Dev/Text/Diff/Crypto Engines
const sampleJwt = `${Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url")}.${Buffer.from(JSON.stringify({ sub: "vaultfile", exp: 1999999999 })).toString("base64url")}.sig`;
const jwtRes = await formatJsonYamlJwt({ mode: "decode-jwt", rawInput: sampleJwt });
assert.ok(jwtRes[0].previewText.includes('"sub": "vaultfile"'), "JWT local decoder must extract payload");
const yamlRes = await formatJsonYamlJwt({ mode: "json-to-yaml", rawInput: '{"a":1,"b":[2,3]}' });
assert.ok(yamlRes[0].previewText.includes("a: 1"), "JSON->YAML engine must convert cleanly");
const diffRes = await diffTwoTexts({ textA: "line1\nold", textB: "line1\nnew" });
assert.ok(diffRes[0].previewText.includes("- old") && diffRes[0].previewText.includes("+ new"), "LCS diff must report add/remove");
assert.equal(diffRes.length, 2, "Diff engine must return both .diff and .html report");
const countRes = await analyzeWordByteTokens({ rawText: "Hello 안녕" });
assert.ok(countRes[0].previewText.includes("UTF-8 Exact Bytes"), "Word/byte/token counter must output UTF-8 metrics");
const secRes = await generateSecretsAndKeys({ mode: "uuid-v7", count: 20 });
const uuidLines = secRes[0].previewText.trim().split("\n");
assert.equal(uuidLines.length, 20, "UUID v7 generator must emit exact count");
for (let i = 1; i < uuidLines.length; i++) {
  assert.ok(uuidLines[i] > uuidLines[i - 1], "UUID v7 batch must stay strictly monotonically sorted");
}
const passRes = await generateSecretsAndKeys({ mode: "passphrase", count: 3 });
assert.ok(passRes[0].note.includes("bits total") && !passRes[0].note.includes("bits/word"), "Passphrase entropy must report total bits accurately");
const envRes = await generateSecretsAndKeys({ mode: "api-hex256", count: 2 });
assert.ok(envRes[0].previewText.includes("SECRET_HEX_1="), "256-bit .env secret generator must emit hex/b64 pairs");

// 4c. P0/P1 Engine Quality Regression Suite (Financial CSV, PII Secrets, >600-line Diff, QR XSS, EU CSV, Base64, Markdown, YAML)
const bankCsvFile = new File(['Date,Payee,Amount\n2026-01-01,"ACME, INC.","$1,234.56"\n2026-01-02,Refund,"($250.00)"\n'], "bank.csv");
const bankCsvOut = await parseBankStatementToCsv(bankCsvFile, { accountingPreset: "quickbooks" });
const bankCsvText = await bankCsvOut[0].blob.text();
assert.ok(bankCsvText.includes("1234.56") && bankCsvText.includes("-250.00"), "Bank CSV must preserve $1,234.56 and ($250.00) accounting amounts");
const bankOfxFile = new File(["<OFX><STMTTRN><DTPOSTED>20261205<TRNAMT>-120,50<NAME>AT&amp;T Wireless</STMTTRN></OFX>"], "eu.ofx");
const bankOfxText = await (await parseBankStatementToCsv(bankOfxFile, { accountingPreset: "quickbooks" }))[0].blob.text();
assert.ok(bankOfxText.includes("-120.50") && bankOfxText.includes("AT&T Wireless"), "Bank OFX must decode XML entities and EU comma decimals");

const fakeStripe = ["sk", "live", "51DemoTestVaultFile99887766"].join("_");
const fakeGh = ["github", "pat", "11ABCDEF1234567890", "demo"].join("_");
const fakeAws = "ASIA" + "IOSFODNN7EXAMPLE";
const piiOut = await redactPiiText([], {
  inputText: `Stripe ${fakeStripe} GH ${fakeGh} AWS ${fakeAws} IBAN DE89 3704 0044 0532 0130 00 EUR`,
});
const piiTxt = await piiOut[0].blob.text();
assert.ok(!piiTxt.includes(fakeStripe) && !piiTxt.includes(fakeGh) && !piiTxt.includes(fakeAws), "PII scrubber must redact Stripe, GitHub PAT, and AWS STS keys");
assert.ok(piiTxt.includes("[IBAN_1]") && piiTxt.includes("EUR"), "PII scrubber must validate Mod-97 IBAN while preserving EUR currency label");

const linesA = Array.from({ length: 700 }, (_, i) => `line ${i + 1}`);
const linesB = linesA.slice();
linesB[649] = "line 650 MODIFIED";
const bigDiff = await diffTwoTexts({ textA: linesA.join("\n"), textB: linesB.join("\n") });
assert.ok(bigDiff[0].note.includes("+1 added · -1 removed"), "Diff checker must detect edits beyond line 600");

const xssQr = await generateQrCodeFiles({ payload: "https://ddukkit.com/files/", fgColor: '"><script>alert(1)</script>', outputFormat: "svg" });
const xssSvg = await xssQr[0].blob.text();
assert.ok(!xssSvg.includes("<script>"), "QR SVG generator must sanitize malicious color inputs");

const frBytes = new Uint8Array([0x63, 0x6f, 0x6c, 0x31, 0x2c, 0x63, 0x6f, 0x6c, 0x32, 0x0a, 0x31, 0x2c, 0x63, 0x72, 0xe9, 0xe9]); // col1,col2\n1,créé (Windows-1252)
const frFixed = await fixGarbledCsv(new File([frBytes], "fr.csv"));
const frText = await frFixed[0].blob.text();
assert.ok(frText.includes("créé"), `EU Windows-1252 CSV must decode as créé, got: ${frText}`);

const b64SvgFile = new File(["data:image/svg+xml;base64,PHN2Zz48L3N2Zz4="], "icon.txt");
const b64SvgOut = await processBase64File(b64SvgFile, { direction: "decode" });
assert.equal(b64SvgOut[0].name, "icon.svg", "Base64 SVG decode must emit .svg extension");

const mdOut = await convertMarkdownDocument(new File(["# Hi\n```js\nconst a = 1;\n```\n- item 1\n"], "doc.md"), { outputFormat: "html" });
const mdHtml = await mdOut[0].blob.text();
assert.ok(mdHtml.includes("<pre><code>const a = 1;</code></pre>") && mdHtml.includes("<ul>\n<li>item 1</li>\n</ul>"), "Markdown HTML must render fenced code and wrapped lists");

const yamlQuoteRes = await formatJsonYamlJwt({ mode: "json-to-yaml", rawInput: '{"flag":"true","zip":"01234"}' });
assert.ok(yamlQuoteRes[0].previewText.includes('"true"') && yamlQuoteRes[0].previewText.includes('"01234"'), "JSON->YAML must quote boolean/numeric-like strings");

// 4d. Wave 4 Niche B2B Engine Regression Suite (GDPR CSV PII Anonymizer + HAR 1.2 & .env Secret Sanitizer)
const samplePiiCsv = [
  "customer_id,full_name,email,phone,mrr",
  "101,Sarah Jenkins,sarah@acme.io,+1-415-555-0192,499",
  "102,Sarah Jenkins,sarah@acme.io,+1-415-555-0192,499",
].join("\n");
const csvShaOut = await anonymizeCsvPiiSpreadsheet([], {
  rawCsv: samplePiiCsv,
  maskMode: "sha256",
  targetColumns: "auto",
  saltKey: "unit-test-salt",
  includeKeyMap: true,
});
assert.equal(csvShaOut.length, 2, "CSV PII Anonymizer must output both anonymized CSV and local Re-ID JSON");
const csvShaText = await csvShaOut[0].blob.text();
assert.ok(!csvShaText.includes("sarah@acme.io") && !csvShaText.includes("Sarah Jenkins"), "Anonymized CSV must strip raw email and name");
const shaRows = csvShaText.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
assert.equal(shaRows[1].split(",")[2], shaRows[2].split(",")[2], "Salted SHA-256 pseudonym must remain deterministic across duplicate rows for SQL joins");
const reidMap = JSON.parse(await csvShaOut[1].blob.text());
assert.ok(Object.values(reidMap.mapping).includes("sarah@acme.io"), "Local Re-ID JSON must retain original email mapping");

const csvDropOut = await anonymizeCsvPiiSpreadsheet([], { rawCsv: samplePiiCsv, maskMode: "drop", targetColumns: "auto", includeKeyMap: true });
assert.equal(csvDropOut.length, 1, "Drop mode must not emit Re-ID JSON");
const csvDropText = await csvDropOut[0].blob.text();
assert.ok(csvDropText.includes("customer_id,mrr") && !csvDropText.includes("email"), "Drop mode must remove PII columns cleanly");

const fakeHarStripe = ["sk", "live", "51HarSanitizerTest998877"].join("_");
const fakeHarJwt = `${Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url")}.${Buffer.from(JSON.stringify({ sub: "admin" })).toString("base64url")}.signature123`;
const sampleHarObj = {
  log: {
    version: "1.2",
    entries: [
      {
        request: {
          method: "POST",
          url: "https://api.example.com/v1/login?access_token=live_oauth_999&page=2",
          headers: [
            { name: "Authorization", value: `Bearer ${fakeHarJwt}` },
            { name: "Cookie", value: "session_id=topsecret_cookie_123" },
            { name: "Content-Type", value: "application/json" },
          ],
          cookies: [{ name: "session_id", value: "topsecret_cookie_123" }],
          queryString: [
            { name: "access_token", value: "live_oauth_999" },
            { name: "page", value: "2" },
          ],
          postData: { text: JSON.stringify({ password: "MySecretPassword!", stripeKey: fakeHarStripe }) },
        },
        response: {
          status: 200,
          headers: [{ name: "Set-Cookie", value: "sid=fresh_cookie" }],
          cookies: [{ name: "sid", value: "fresh_cookie" }],
          content: { text: JSON.stringify({ ok: true, token: fakeHarJwt }) },
        },
      },
    ],
  },
};
const harOut = await sanitizeHarAndEnvSecrets([new File([JSON.stringify(sampleHarObj)], "support.har", { type: "application/json" })], { scrubPostData: true });
const harCleanText = await harOut[0].blob.text();
assert.ok(!harCleanText.includes("topsecret_cookie_123") && !harCleanText.includes("live_oauth_999") && !harCleanText.includes("MySecretPassword!") && !harCleanText.includes(fakeHarStripe) && !harCleanText.includes(fakeHarJwt), "HAR sanitizer must scrub cookies, OAuth query params, passwords, Stripe keys & JWTs");
assert.ok(harCleanText.includes("page=2") && harCleanText.includes('"status": 200'), "HAR sanitizer must preserve non-sensitive query params and HTTP status diagnostics");

const envCleanOut = await sanitizeHarAndEnvSecrets([new File(["NODE_ENV=production\nPORT=3000\nDATABASE_URL=postgres://user:pass@host/db\nAPI_SECRET=xyz987654321\n"], ".env", { type: "text/plain" })]);
const envCleanText = await envCleanOut[0].blob.text();
assert.ok(envCleanText.includes("NODE_ENV=production") && envCleanText.includes("PORT=3000") && envCleanText.includes("<REDACTED_DATABASE_URL>") && !envCleanText.includes("xyz987654321"), ".env sanitizer must keep safe operational vars and redact secrets");

const mcpOut = execFileSync(process.execPath, [resolve(repoRoot, "packages", "vaultfile-mcp", "index.mjs")], {
  input:
    JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }) +
    "\n" +
    JSON.stringify({
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: { name: "redact_pii", arguments: { text: "Email test@acme.io SSN 123-45-6789" } },
    }) +
    "\n" +
    JSON.stringify({
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: { name: "anonymize_csv_pii", arguments: { csvContent: "customer_id,email\n1,a@b.io\n2,a@b.io", mode: "sha256" } },
    }) +
    "\n" +
    JSON.stringify({
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: { name: "sanitize_har_env", arguments: { content: "NODE_ENV=production\nAPI_SECRET=xyz999" } },
    }) +
    "\n",
  encoding: "utf8",
});
const mcpLines = mcpOut.trim().split(/\r?\n/).map((l) => JSON.parse(l));
assert.equal(mcpLines[0].result.tools.length, 7, "vaultfile-mcp v1.2.0 must expose 7 tools");
assert.ok(mcpLines[1].result.content[0].text.includes("[EMAIL_1]") && mcpLines[1].result.content[0].text.includes("[SSN_1]"), "vaultfile-mcp redact_pii must scrub email and SSN");
assert.ok(mcpLines[2].result.content[0].text.includes("email_") && !mcpLines[2].result.content[0].text.includes("a@b.io\n"), "vaultfile-mcp anonymize_csv_pii must hash emails locally");
assert.ok(mcpLines[3].result.content[0].text.includes("<REDACTED_API_SECRET>") && mcpLines[3].result.content[0].text.includes("NODE_ENV=production"), "vaultfile-mcp sanitize_har_env must scrub .env secrets");

// 5. Verify PNG signatures, sitemap.xml, llms.txt, and nginx generated routing
for (const asset of ["og.png", "icon-180.png", "icon-512.png", "sitemap.xml", "llms.txt"]) {
  const p = resolve(filesRoot, asset);
  assert.equal(existsSync(p), true, `Missing required asset: ${asset}`);
  if (asset.endsWith(".png")) {
    const header = readFileSync(p).subarray(0, 8);
    assert.deepEqual([...header], [137, 80, 78, 71, 13, 10, 26, 10], `${asset} must have valid PNG magic bytes`);
  }
}

const nginxConf = readFileSync(resolve(repoRoot, "infra", "nginx", "apps.generated.conf"), "utf8");
assert.ok(nginxConf.includes("location /files/"), "apps.generated.conf must contain /files/ nginx route");

console.log(`[PASS] Verified 4-class boundary tests, ${checkedPages} SSG SEO pages (10 locales), 40 flagship longform pillars, 10 Atom/WebSub feeds, AdSense meta, 7-tool MCP v1.2.0 handshake, 4x JSON-LD schemas, 11x hreflang parity, PNG magic bytes, and nginx routing. Sample test Pro key: ${validKey}`);
