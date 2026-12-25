#!/usr/bin/env node
/**
 * ddukkit.com 통합 제품 자동 등록 CLI (`pnpm apps:register`)
 *
 * 신규 게임(유료/무료), 원격/AI 유틸리티, 웹앱을 제작할 때마다 이 스크립트 1줄로
 * `apps.json` 업서트 + `infra/scripts/sync-apps.mjs` 동기화까지 자동 완수합니다.
 *
 * 사용 예:
 *   node infra/scripts/register-product.mjs \
 *     --id lanternknight \
 *     --name-ko "등불기사" --name-en "Lantern Knight" \
 *     --desc-ko "어둠을 밝히는 오프라인 액션 게임" --desc-en "Offline dark fantasy action game" \
 *     --url "https://yonggunyoung.github.io/lanternknight/" \
 *     --buy-url "https://apps.microsoft.com/detail/..." \
 *     --type external --category game --pricing paid \
 *     --price-ko "유료 ₩4,900" --price-en "Paid $3.99" \
 *     --platforms "Windows,Android,iOS" --emoji "🏮" --color "#d97706" \
 *     --keywords "게임,등불기사,액션,오프라인"
 */

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const appsPath = resolve(root, "apps.json");

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith("--")) {
        out[k] = next;
        i++;
      } else {
        out[k] = true;
      }
    }
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
if (!args.id || !args["name-ko"] || !args.url) {
  console.error(
    "사용법: node infra/scripts/register-product.mjs --id <id> --name-ko <한글명> --url <경로 또는 https://...> [--name-en ...] [--buy-url ...] [--category game|utility|webapp] [--pricing free|paid|freemium|opensource] [--price-ko ...] [--price-en ...] [--platforms Windows,Web] [--desc-ko ...] [--desc-en ...] [--keywords a,b,c]"
  );
  process.exit(1);
}

const reg = JSON.parse(readFileSync(appsPath, "utf8"));
const apps = Array.isArray(reg.apps) ? reg.apps : [];

const entry = {
  id: String(args.id).trim(),
  path: String(args.url).trim(),
  ...(args["buy-url"] ? { buyUrl: String(args["buy-url"]).trim() } : {}),
  type: args.type || (/^https?:\/\//.test(args.url) ? "external" : "static"),
  category: args.category || "utility",
  pricing: args.pricing || "free",
  priceKo: args["price-ko"] || (args.pricing === "paid" ? "유료" : "무료"),
  priceEn: args["price-en"] || (args.pricing === "paid" ? "Paid" : "Free"),
  platforms: String(args.platforms || "Web")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  status: args.status || "live",
  featured: false,
  emoji: args.emoji || "🚀",
  color: args.color || "#4f46e5",
  nameKo: String(args["name-ko"]).trim(),
  nameEn: String(args["name-en"] || args["name-ko"]).trim(),
  descKo: String(args["desc-ko"] || "").trim(),
  descEn: String(args["desc-en"] || args["desc-ko"] || "").trim(),
  keywords: String(args.keywords || `${args.id},${args["name-ko"]}`)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
};

const existingIdx = apps.findIndex((a) => a.id === entry.id);
if (existingIdx >= 0) {
  apps[existingIdx] = { ...apps[existingIdx], ...entry };
  console.log(`[apps:register] 기존 제품 갱신 완료: ${entry.id} (${entry.nameKo})`);
} else {
  apps.unshift(entry);
  console.log(`[apps:register] 신규 제품 등록 완료: ${entry.id} (${entry.nameKo})`);
}

reg.apps = apps;
writeFileSync(appsPath, JSON.stringify(reg, null, 2) + "\n", "utf8");
execFileSync(process.execPath, [resolve(root, "infra", "scripts", "sync-apps.mjs")], { stdio: "inherit" });
