#!/usr/bin/env node
/**
 * IndexNow Instant Search Indexing Submitter for ddukkit.com & VaultFile (/files/)
 * Pings Bing, Yandex, Seznam, Naver, and IndexNow partner engines immediately after deploy.
 *
 * Usage:
 *   node infra/scripts/ping-indexnow.mjs [--dry-run]
 */

import { TOOLS, LOCALES } from "../../static-apps/files/js/catalog.js";
import { EDITORIAL_GUIDES } from "../../static-apps/files/js/guides-data.js";

const HOST = "ddukkit.com";
const KEY = "d4f8e2a91c6b40739e5a12c8b0f74e31";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const ROOT_URLS = [
  `https://${HOST}/`,
  `https://${HOST}/en`,
  `https://${HOST}/about`,
  `https://${HOST}/faq`,
  `https://${HOST}/stories`,
  `https://${HOST}/guide`,
  `https://${HOST}/en/guide`,
  `https://${HOST}/font`,
  `https://${HOST}/textmoji`,
  `https://${HOST}/geulkkumi/`,
  `https://${HOST}/k/insta-font`,
  `https://${HOST}/k/kaomoji`,
  `https://${HOST}/k/special-symbols`,
  `https://${HOST}/k/nickname-maker`,
  `https://${HOST}/k/blank-text`,
  `https://${HOST}/k/handwriting-font`,
  `https://${HOST}/k/dot-ascii-art`,
  `https://${HOST}/k/discord-bio`,
  `https://${HOST}/k/fancy-text-en`,
  `https://${HOST}/k/kaomoji-en`,
  `https://${HOST}/k/invisible-text-en`,
  `https://${HOST}/k/handwriting-font-en`,
  `https://${HOST}/stories/insta-font-kaomoji-guide`,
  `https://${HOST}/stories/blank-text-unicode-guide`,
  `https://${HOST}/stories/handwriting-font-comparison`,
  `https://${HOST}/stories/zero-upload-pdf-privacy-guide`,
  `https://${HOST}/stories/self-hosted-remote-desktop-guide`,
  `https://${HOST}/stories/offline-pixel-game-design-guide`,
];

const urls = [
  ...ROOT_URLS,
  ...Object.values(LOCALES).map((l) => `https://${HOST}/files${l.prefix}/`),
  `https://${HOST}/files/global-hub/`,
  `https://${HOST}/files/feeds/en.xml`,
  `https://${HOST}/files/feeds/ja.xml`,
  `https://${HOST}/files/feeds/it.xml`,
  `https://${HOST}/files/feeds/fr.xml`,
  `https://${HOST}/files/feeds/de.xml`,
  `https://${HOST}/files/feeds/ko.xml`,
  `https://${HOST}/files/guides/`,
  `https://${HOST}/files/ko/guides/`,
  `https://${HOST}/files/mcp/`,
  `https://${HOST}/files/licenses/`,
  ...EDITORIAL_GUIDES.flatMap((g) => [
    `https://${HOST}/files/guides/${g.slug}/`,
    `https://${HOST}/files/ko/guides/${g.slug}/`,
  ]),
  ...TOOLS.flatMap((t) => [
    `https://${HOST}/files/${t.slug}/`,
    `https://${HOST}/files/ko/${t.slug}/`,
    ...(t.featured ? [
      `https://${HOST}/files/ja/${t.slug}/`,
      `https://${HOST}/files/it/${t.slug}/`,
      `https://${HOST}/files/fr/${t.slug}/`,
      `https://${HOST}/files/de/${t.slug}/`,
    ] : []),
  ]),
];

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  console.log(`[IndexNow] Prepared ${urls.length} canonical URLs for ${HOST} (keyLocation: ${KEY_LOCATION})`);
  if (dryRun) {
    console.log("[IndexNow] --dry-run enabled; skipping live HTTP POST. Sample URLs:");
    urls.slice(0, 8).forEach((u) => console.log("  -", u));
    return;
  }

  const res = await fetch("https://api.indexnow.org/IndexNow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList: urls,
    }),
  });
  console.log(`[IndexNow] Response HTTP ${res.status} ${res.statusText}`);
}

main().catch((err) => {
  console.error("[IndexNow] Error:", err.message);
  process.exitCode = 1;
});
