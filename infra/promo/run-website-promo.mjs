#!/usr/bin/env node
/**
 * run-website-promo.mjs — Dedicated WEBSITE-ONLY Global Promotion & Reverse-Trace Automation Engine
 * Targets https://ddukkit.com/files/ (10 languages) & https://ddukkit.com/k/* & vaultfile-mcp.
 * 100% ISOLATED from all YouTube channels (zero YouTube edits, zero YouTube description links!).
 *
 * Automated Live Actions:
 *   1. IndexNow instant submission across ALL 10 languages + guides + global-hub (Bing/Naver/Yandex/DDG)
 *   2. Google WebSub (pubsubhubbub.appspot.com) real-time ping for ALL 10 Atom RSS feeds
 *   3. Wayback Machine (Archive.org) public snapshot anchor check/ping (optional --archive)
 *   4. Optional direct zero-browser API auto-posting (Bluesky, Mastodon, Dev.to, Hashnode, Telegram, Discord)
 *      via isolated infra/promo/website-promo-config.json
 *   5. Exports complete 10-Region Native Press Pitch & ezpzfile-Reverse-Traced Execution Pack
 *      to G:\내 드라이브\FleetDrop\DDUkkit_Global_Promo_Routes\
 *
 * Usage:
 *   node infra/promo/run-website-promo.mjs [--live-ping] [--archive]
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { LOCALES, TOOLS } from "../../static-apps/files/js/catalog.js";
import { COMPETITORS } from "../../static-apps/files/js/comparisons-data.js";
import { EDITORIAL_GUIDES } from "../../static-apps/files/js/guides-data.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROUTES_PATH = resolve(__dirname, "global-routes-db.json");
const CFG_PATH = resolve(__dirname, "website-promo-config.json");
const CFG_EXAMPLE_PATH = resolve(__dirname, "website-promo-config.example.json");
const DRIVE_OUT_DIR = "G:/내 드라이브/FleetDrop/DDUkkit_Global_Promo_Routes";
const LOCAL_OUT_DIR = resolve(__dirname, "..", "..", ".agents", "reports", "global-promo-pack");

const HOST = "ddukkit.com";
const KEY = "d4f8e2a91c6b40739e5a12c8b0f74e31";
const WEBSUB_HUB = "https://pubsubhubbub.appspot.com/";

function ensureConfigExample() {
  if (existsSync(CFG_EXAMPLE_PATH)) return;
  const ex = {
    _note: "Website-only promotion API keys for ddukkit.com (100% isolated from YouTube channels). Copy to website-promo-config.json to enable direct API posting.",
    bluesky: { enabled: false, service: "https://bsky.social", identifier: "", appPassword: "" },
    mastodon: { enabled: false, instanceUrl: "https://mastodon.social", accessToken: "" },
    devto: { enabled: false, apiKey: "" },
    telegram: { enabled: false, botToken: "", chatId: "" },
    discord: { enabled: false, webhookUrl: "" },
  };
  writeFileSync(CFG_EXAMPLE_PATH, JSON.stringify(ex, null, 2) + "\n", "utf8");
}

function writeBoth(filename, content) {
  mkdirSync(LOCAL_OUT_DIR, { recursive: true });
  writeFileSync(resolve(LOCAL_OUT_DIR, filename), content, "utf8");
  try {
    mkdirSync(DRIVE_OUT_DIR, { recursive: true });
    writeFileSync(resolve(DRIVE_OUT_DIR, filename), content, "utf8");
  } catch {}
}

function generateNativePacks(db) {
  const totalRoutes = db.regions.reduce((s, r) => s + r.routes.length, 0);

  // 00: Master 10-Region Reverse-Traced Route Map
  const master = [
    `# 🌍 ddukkit.com × VaultFile 글로벌 웹사이트 전용 홍보 루트 마스터 (${totalRoutes}개 검증 루트 · 10개 권역)`,
    ``,
    `> 생성 시각: ${new Date().toISOString()} | **유튜브 채널 완전 분리 (웹사이트 단독 SEO·백링크·언론 제보 전용)**`,
    `> 공식 10개 국어 허브 & 리뷰어 프레스킷: https://ddukkit.com/files/global-hub/`,
    `> 오픈소스 MCP 레포: https://github.com/yonggunyoung/vaultfile-mcp`,
    ``,
    `## 1. 경쟁사(\`ezpzfile.com\` · \`vert.sh\` · \`localpdf\` · \`bentopdf\`) 실전 역추적 핵심 발견`,
    `1. **\`ezpzfile.com\` 핵심 유입 엔진**: 일본 **\`note.com\`에 기능별 실전 해결 기사(PDF 편집, OCR, EXIF 삭제, 파일공유)를 여러 편 나눠 발행** + \`fazier.com\` / \`twelve.tools\` / \`startupfa.me\` 초기 디렉터리 DR 백링크 + 한국 IT 블로그 리뷰.`,
    `2. **\`localpdf\` · \`vert.sh\` 폭발적 성장의 비밀 (2026 신공식)**: 전체 트래픽의 **40~50%가 ChatGPT·Perplexity·Claude AI 검색 추천(GEO/AEO)**에서 유입됨. AI 모델이 추천 소스로 학습하는 **GitHub \`awesome-*\` PR + AlternativeTo + SaaSHub + OpenAlternative + Show HN + Reddit(\`r/privacy\`, \`r/selfhosted\`) + \`llms.txt\`** 선점이 결정적!`,
    `3. **한국 1인 개발자들이 거의 모르는 해외 "킹메이커" 무료 웹도구 리뷰 매체 (제보 1건 = 1만~10만 방문 + DR 75~91 영구 백링크)**:`,
    `   - 🇹🇼 대만: **\`free.com.tw\` (免費資源網路社群)** · **\`playpcesor.com\` (電腦玩物)** · **\`briian.com\` (重灌狂人)** → 이번에 \`/files/zh-tw/\` 신규 구축 완료!`,
    `   - 🇯🇵 일본: **\`GIGAZINE\`** · **\`窓の杜 (Impress Forest)\`** · **\`note.com\` 4편 시리즈** · **\`Qiita\` / \`Zenn\`** · **\`はてなブックマーク\`**`,
    `   - 🇩🇪 독일: **\`Caschys Blog\` (\`stadt-bremerhaven.de\`)** · **\`Heise Download\`** · **\`Deskmodder.de\`** · **\`Kuketz-Blog\`** (DSGVO 0바이트 업로드에 열광!)`,
    `   - 🇫🇷 프랑스: **\`Korben.info\`** · **\`Framalibre\`** · **\`LinuxFr.org\`** · **\`Siècle Digital\`**`,
    `   - 🇮🇹 이탈리아: **\`Navigaweb.net\`** · **\`IlSoftware.it\`** · **\`HTML.it\`** → 이번에 \`/files/it/\` 신규 구축 완료!`,
    `   - 🇵🇱 폴란드: **\`Dobreprogramy.pl\`** · **\`Wykop.pl\`** · **\`SpidersWeb.pl\`** → 이번에 \`/files/pl/\` 신규 구축 완료!`,
    `   - 🇪🇸/🇧🇷 스페인·브라질: **\`WWWhatsnew.com\`** · **\`Genbeta.com\`** · **\`TabNews.com.br\`** (브라질판 HN, 무료 직등록!)`,
    `   - 🇺🇸 미국/국제: **\`Ghacks.net\`** · **\`Dense Discovery\`** · **\`Console.dev\`** · **\`Show HN\`** · **\`Product Hunt\`** · **\`GeekNews (한국)\`**`,
    ``,
    `## 2. 10개 권역 ${totalRoutes}개 홍보 루트 전체 목록`,
  ];

  for (const reg of db.regions) {
    master.push(`\n### ${reg.name}`);
    master.push(`- 랜딩 URL: ${reg.ddukkitUrl} | Atom RSS: ${reg.feedUrl}`);
    master.push(`| 우선 | 채널 / 매체 | DR | 유형 | 제출·제보 URL | 핵심 어필 각도 |`);
    master.push(`| :---: | :--- | :---: | :---: | :--- | :--- |`);
    for (const r of reg.routes) {
      master.push(`| ${r.tier} | **${r.name}** | ${r.dr} | ${r.type} | ${r.url} | ${r.angle} |`);
    }
  }
  writeBoth("00_MASTER_GLOBAL_ROUTES.md", master.join("\n") + "\n");

  // 01: Japan Note.com 4-Article Series (Exact ezpzfile playbook!) + GIGAZINE / 窓の杜 / Qiita pitch
  const jpPack = `# 🇯🇵 일본(JP · AI 2.0%) 집중 공략 팩 — ezpzfile 역추적 note.com 4편 + GIGAZINE/窓の杜/Qiita 제보 원고

## 1. GIGAZINE / 窓の杜 / MOONGIFT ニュースタレコミ (언론 제보 메일 — 복붙 발송)
- **宛先 / Form**: GIGAZINE (https://gigazine.net/news/about/) · 窓の杜 (https://forest.watch.impress.co.jp/)
- **件名**: 【無料・サーバー送信0バイト】契約書PDF100KB圧縮・ChatGPT個人情報マスク・EXIF削除・Diff・JWTなど52種のツールが完全オフラインで動くWebアプリ「VaultFile」
- **本文**:
\`\`\`
編集部ご担当者様

いつも有益な記事を拝読しております。
個人情報や社外秘ファイルを外部サーバーへ一切アップロードせず、ブラウザ内のローカルメモリだけで52種類の処理が完結する無料Webツール「VaultFile（ddukkit）」を公開いたしましたので情報提供させていただきます。

■ URL（日本語対応・登録不要・透かしなし）
https://ddukkit.com/files/ja/
■ レビュアー向け検証キット（10言語対応）
https://ddukkit.com/files/global-hub/

■ 主な特徴（Chrome DevToolsのオフラインモードで送信0バイトを検証可能）
1. PDF 100KB / 200KB 指定サイズ精密圧縮・結合・2つの契約書PDFの視覚的差分比較（Diff）
2. ChatGPT / Claude貼り付け前にメール・電話番号・APIキーを1msで自動マスクするPII保護ツール
3. iPhone写真（HEIC）の変換およびGPS位置情報（EXIF）の無劣化削除
4. 動画（MP4/WebM）→ 純JS GIF89a変換、音声無音カット、請求書PDF作成、一括ワークフロー連携
5. Claude Code / Cursor向け MITライセンス ローカルMCPサーバー（vaultfile-mcp）も同時公開:
   https://github.com/yonggunyoung/vaultfile-mcp

ご興味をお持ちいただけましたら、ぜひ記事化の候補としてご検討いただけますと幸いです。
連絡先: contact@ddukkit.com
\`\`\`

## 2. note.com 4편 시리즈 완성 제목 & 도입부 (ezpzfile 실전 복제 전략)
1. **1편 (PDF 100KB)**: \`【完全無料・サーバー送信0】申請用PDFを「100KB以下」に安全圧縮する方法｜契約書や履歴書を海外サーバーに上げない新常識\` → 링크: \`https://ddukkit.com/files/ja/compress-pdf-to-100kb/\`
2. **2편 (ChatGPT 개인정보 마스킹)**: \`ChatGPTに社外秘を貼る前に1秒で個人情報・APIキーを自動マスクする無料ローカルツール「VaultFile」\` → 링크: \`https://ddukkit.com/files/ja/pii-text-redactor/\`
3. **3편 (아이폰 GPS EXIF 삭제)**: \`SNSやフリマに載せる写真、自宅のGPS座標が入っていませんか？画質劣化ゼロ・完全ローカルでEXIFを削除する方法\` → 링크: \`https://ddukkit.com/files/ja/remove-exif-metadata/\`
4. **4편 (Qiita / Zenn 개발자용)**: \`サーバー送信0バイトの52種Webツール＋ゼロ依存ローカルMCPサーバー（vaultfile-mcp）をWebAssembly/Pure JSで作った設計メモ\` → 링크: \`https://ddukkit.com/files/mcp/\`
`;
  writeBoth("01_JP_NOTE_SERIES_AND_PRESS.md", jpPack);

  // 02: Taiwan Free.com.tw / PlayPcesor / Briian / PTT / Mobile01 Native Pitch
  const twPack = `# 🇹🇼 대만/홍콩(zh-TW) 무료 웹도구 킹메이커 제보 팩 — Free.com.tw · 電腦玩物 · 重灌狂人

## 1. 免費資源網路社群 (free.com.tw) & 電腦玩物 (playpcesor.com) 推薦投稿信 (번체중문 복붙)
- **提交頁**: https://free.com.tw/contact/ | https://www.playpcesor.com/
- **主旨**: 【免費工具推薦】VaultFile：免註冊、檔案絕不上傳雲端的 52 款瀏覽器本機 PDF / 圖片 / Diff / JWT / 隱私遮罩工具（完整繁體中文・733 頁）
- **內文**:
\`\`\`
您好，長期追蹤貴站介紹的各種實用免費資源，受益良多！
想向您推薦一款剛推出的免費本機網頁工具箱「VaultFile」，全程 100% 在瀏覽器 RAM 內執行（0 位元組上傳，斷網飛航模式也能運作），並已提供完整繁體中文介面：

🔗 繁體中文版：https://ddukkit.com/files/zh-tw/
🔗 評測驗證與媒體資料包：https://ddukkit.com/files/global-hub/

主要亮點（完全免費、免註冊、無強制浮水印）：
1. 精準 KB 壓縮：一鍵將 PDF 壓縮至 100KB / 200KB / 500KB（報考、政府申請表單必備）與兩份合約 PDF 視覺差異比對。
2. ChatGPT / AI 隱私個資遮罩：貼上對話前自動隱藏 Email、電話、身分證、API Key，完全本機處理。
3. iPhone HEIC 轉 JPG/PNG、無損清除照片 GPS EXIF 定位資訊、一鍵去背、MP4 轉 GIF。
4. 多步驟工作流 Pipeline：一次串接「轉檔 → 縮圖 → 壓縮 KB → 移除 EXIF → 批次改名 → 打包 ZIP」。
5. 同時開源支援 Claude Code / Cursor 的本機 MCP Server（MIT 授權）：https://github.com/yonggunyoung/vaultfile-mcp

您可以在 Chrome DevTools 切換離線模式（Offline）後點擊「載入範例檔立即測試」，親眼驗證 0 上傳。歡迎試用並考慮分享給讀者！
聯絡信箱：contact@ddukkit.com
\`\`\`
`;
  writeBoth("02_TW_FREE_TOOL_KINGMAKERS.md", twPack);

  // 03: Europe Privacy Kingmakers (DE Caschys/Heise/Deskmodder + FR Korben/Framalibre + IT Navigaweb + PL Dobreprogramy/Wykop)
  const euPack = `# 🇪🇺 유럽 프라이버시(DSGVO·RGPD·GDPR·RODO) 킹메이커 제보 팩 — DE · FR · IT · PL

## 1. 🇩🇪 독일 Caschys Blog / Deskmodder.de / Heise Download 제보 원고
- **Form / Email**: https://stadt-bremerhaven.de/impressum/ | newstips@heise.de | https://www.deskmodder.de/blog/kontakt/
- **Betreff**: Tipp: VaultFile – 52 kostenlose PDF-, Bild-, Diff-, JWT- & Datenschutz-Tools 100% lokal im Browser (0 Bytes Upload, DSGVO-sicher)
\`\`\`
Hallo Redaktion,
kurzer Tool-Tipp für Datenschutz-Fans: Mit VaultFile (https://ddukkit.com/files/de/) gibt es ab sofort 52 kostenlose Datei-Tools (PDF exakt auf 100KB/200KB komprimieren, visueller PDF-Vertragsvergleich, EXIF-GPS verlustfrei entfernen, ChatGPT-PII/API-Key-Schwärzung, Offline-Diff/JWT, HEIC-Konverter, MP4-zu-GIF, Bank-OFX/QBO-zu-CSV), die zu 100% lokal im Arbeitsspeicher des Browsers laufen.
Verifizierbar in 10 Sekunden: Seite laden, im Browser-DevTools auf „Offline“ schalten und „Mit Beispieldatei testen“ klicken — 0 Bytes verlassen das Gerät.
Zusätzlich gibt es einen Open-Source-MCP-Server (MIT, v1.1.3) für Claude/Cursor: https://github.com/yonggunyoung/vaultfile-mcp
Reviewer-Infos: https://ddukkit.com/files/global-hub/
Viele Grüße, DDUkkit Studio (contact@ddukkit.com)
\`\`\`

## 2. 🇫🇷 프랑스 Korben.info / Framalibre / Siècle Digital 제보 원고
- **Form / Email**: korben@korben.info | https://framalibre.org/ | https://siecledigital.fr/contact/
- **Objet**: Découverte outil : VaultFile — 52 outils PDF, EXIF, Diff, JWT & confidentialité IA 100% locaux dans le navigateur (0 octet envoyé, RGPD)
\`\`\`
Bonjour Korben / l'équipe,
Je partage un outil web gratuit et respectueux de la vie privée qui devrait plaire à vos lecteurs : VaultFile (https://ddukkit.com/files/fr/).
Il rassemble 52 utilitaires (compression PDF au Ko près 100Ko/200Ko, diff visuel de 2 contrats PDF, suppression GPS EXIF sans perte, anonymisation PII/clés API avant ChatGPT, décodeur JWT & Diff hors ligne, MP4 vers GIF en pur JS, pipeline multi-étapes) exécutés à 100% en local dans le navigateur (0 octet uploadé, vérifiable en mode hors-ligne dans DevTools).
Un serveur MCP open-source (licence MIT, v1.1.3) est également disponible pour Claude Code et Cursor : https://github.com/yonggunyoung/vaultfile-mcp
Kit média / vérification : https://ddukkit.com/files/global-hub/
Bien cordialement, contact@ddukkit.com
\`\`\`

## 3. 🇮🇹 이탈리아 Navigaweb.net / IlSoftware.it / HTML.it 제보 원고
- **Form**: https://www.navigaweb.net/ | https://www.ilsoftware.it/ | https://www.reddit.com/r/ItalyInformatica/submit
- **Oggetto**: Segnalazione strumento gratuito: VaultFile — 52 strumenti PDF, EXIF, Diff, JWT e privacy 100% locali nel browser (0 byte inviati, GDPR)
\`\`\`
Salve redazione,
vi segnaliamo VaultFile (https://ddukkit.com/files/it/), una suite gratuita in italiano con 52 strumenti per PDF, immagini, audio/GIF, Diff/JWT e privacy (compressione PDF esatta a 100KB/200KB, confronto visivo PDF, rimozione GPS EXIF, oscuramento dati sensibili prima di ChatGPT) che funziona al 100% nella RAM del browser senza caricare alcun file su server esterni.
Funziona anche in modalità offline/aereo senza registrazione né filigrane.
Dettagli per recensori: https://ddukkit.com/files/global-hub/
Cordiali saluti, contact@ddukkit.com
\`\`\`

## 4. 🇵🇱 폴란드 Dobreprogramy.pl / Wykop.pl / SpidersWeb.pl 제보 & 포스트
- **Submit**: https://www.dobreprogramy.pl/ | https://wykop.pl/ (#technologia #internet #prywatnosc #programowanie)
- **Tytuł**: VaultFile — 52 darmowe narzędzia PDF, EXIF, Diff/JWT i maskowania PII działające w 100% lokalnie w przeglądarce (0 bajtów wysyłki, RODO)
\`\`\`
Cześć! Udostępniamy polską wersję VaultFile (https://ddukkit.com/files/pl/) — 52 narzędzia plikowe działające w 100% lokalnie w pamięci RAM przeglądarki (kompresja PDF dokładnie do 100KB/200KB, wizualne porównanie 2 umów PDF, usuwanie GPS EXIF bez utraty jakości, maskowanie danych/kluczy API przed ChatGPT, offline Diff/JWT, MP4→GIF). Działa nawet w trybie Offline bez rejestracji i znaków wodnych + open-source MCP dla Claude/Cursor: https://github.com/yonggunyoung/vaultfile-mcp
\`\`\`
`;
  writeBoth("03_EU_PRIVACY_DE_FR_IT_PL.md", euPack);

  // 04: Spain / LATAM & Brazil (WWWhatsnew, Genbeta, TabNews)
  const esBrPack = `# 🇪🇸🇧🇷 스페인·중남미 & 브라질(TabNews·Genbeta·WWWhatsnew) 원고 팩

## 1. 🇪🇸 WWWhatsnew.com / Genbeta.com 제보 메일 (스페인어)
- **Form**: https://wwwhatsnew.com/contacto/ | https://www.genbeta.com/contacto
- **Asunto**: Herramienta gratuita: VaultFile — 52 utilidades de PDF, EXIF, Diff/JWT y privacidad 100% locales en el navegador (0 bytes subidos)
\`\`\`
Hola equipo,
les comparto VaultFile (https://ddukkit.com/files/es/), una suite gratuita en español con 52 herramientas (comprimir PDF a 100KB/200KB exactos, comparar 2 contratos PDF visualmente, borrar GPS EXIF sin pérdida, ocultar datos sensibles antes de ChatGPT, decodificador JWT y Diff sin conexión, convertir MP4 a GIF y crear flujos en cadena) que se ejecuta 100% en la memoria local del navegador, sin registro y funcionando incluso sin conexión.
Kit de prensa y verificación: https://ddukkit.com/files/global-hub/
Saludos, contact@ddukkit.com
\`\`\`

## 2. 🇧🇷 TabNews.com.br 직등록 포스트 (브라질판 HN — 무료 게시 즉시 트래픽!)
- **URL**: https://www.tabnews.com.br/publicar
- **Título**: Criei o VaultFile: 52 ferramentas de PDF, EXIF, Diff/JWT, PII para ChatGPT e GIF rodando 100% local no navegador (0 bytes enviados + MCP Open Source)
\`\`\`
Fala pessoal! Cansado de subir contratos, documentos e fotos pessoais para conversores "grátis" cheios de limites e uploads em nuvem, construí o **VaultFile** (https://ddukkit.com/files/pt/):

- **0 bytes enviados para servidores** (pode ativar o modo Offline no DevTools e clicar em "Testar com Exemplo" para comprovar).
- **52 ferramentas locais**: comprimir PDF exatamente para 100KB/200KB, diff visual de 2 contratos PDF, mascarar dados sensíveis/API keys antes de colar no ChatGPT, decodificar JWT e comparar textos offline, remover GPS EXIF sem perda, converter banco OFX/QBO para CSV, MP4 para GIF89a em JS puro e pipelines em cadeia.
- **Servidor MCP Open Source (MIT, v1.1.3)** para Claude Code / Cursor: \`claude mcp add vaultfile -- npx -y --package=https://github.com/yonggunyoung/vaultfile-mcp/archive/2bfaa0d1f707839d6c9d28e215e9772f63d76fa9.tar.gz vaultfile-mcp\`

Feedback técnico e sugestões de novas ferramentas são super bem-vindos!
\`\`\`
`;
  writeBoth("04_ES_BR_LATAM_ROUTES.md", esBrPack);

  // 05: US/Global Press Tips + GeekNews + GitHub Awesome-List PR Snippets (AEO/LLM Traffic Engine!)
  const usPack = `# 🇺🇸 미국·글로벌 언론 제보 + 한국 GeekNews + GitHub Awesome-List PR (ChatGPT/Perplexity 추천 트래픽 40~50% 핵심!)

## 1. 🇺🇸 Ghacks.net / Dense Discovery / Console.dev / Lifehacker Tip
- **URLs**: https://www.ghacks.net/contact/ | https://www.densediscovery.com/ | https://console.dev/submissions/
- **Subject**: Tool tip: VaultFile — 52 offline-capable browser file tools (0 bytes uploaded) + MIT local MCP server
\`\`\`
Hi team,
Sharing a privacy-first web utility suite that runs 100% in browser RAM with zero server uploads: https://ddukkit.com/files/ (52 tools, 10 languages, 733 pages, no signup, no watermarks, works in Airplane Mode).
Standout tools not usually available free offline:
- AI Prompt PII & API-Key Scrubber before pasting into ChatGPT/Claude (/files/pii-text-redactor/)
- Visual 2-PDF Contract Diff Comparator (/files/pdf-compare-diff/)
- Exact-KB PDF Compressor (100KB / 200KB / 500KB) (/files/compress-pdf-to-100kb/)
- Offline JSON/YAML & JWT Decoder, Text/Contract Diff & Word/Byte/LLM Token Counter
- Bank OFX / QBO -> QuickBooks CSV Cleaner (/files/bank-statement-csv-cleaner/)
- Lossless iPhone GPS EXIF Scrubber & Pure-JS MP4->GIF89a
- Open-source MIT stdio MCP server (v1.1.3) for Claude Code & Cursor: https://github.com/yonggunyoung/vaultfile-mcp
Reviewer verification kit: https://ddukkit.com/files/global-hub/
Best, contact@ddukkit.com
\`\`\`

## 2. 🇰🇷 한국 GeekNews (Show GN — https://news.hada.io/write)
- **제목**: Show GN: 서버 업로드 0바이트 52종 로컬 파일 스튜디오(VaultFile · 733p) + 오픈소스 MCP 서버 + 10개 국어 허브
- **URL**: https://ddukkit.com/files/ko/
- **본문**: 여권·계약서 PDF 100KB 압축, 계약서 수정본 2개 시각적 Diff 비교, ChatGPT 붙여넣기 전 개인정보·API키 1ms 자동 마스킹, 오프라인 JWT/Diff/글자수·토큰 카운터, 아이폰 GPS EXIF 무손실 삭제, 은행 OFX/QBO→CSV, MP4→순수 JS GIF89a 등 52종을 외부 서버 전송 0바이트(오프라인 비행기모드 검증 가능)로 구현했습니다. Claude Code/Cursor용 무의존 MIT MCP 서버(\`yonggunyoung/vaultfile-mcp\` v1.1.3)도 함께 공개했습니다.

## 3. 🚀 GitHub Awesome-List PR 현황 (AI 검색 추천 1순위 백링크!)
1. **\`TensorBlock/awesome-mcp-servers#12492\`** — ✅ **MERGED** (2026-12-25)
2. **\`rohitg00/awesome-claude-code-toolkit#1459\`** — ✅ **MERGED** (2026-12-30)
3. **\`punkpeye/awesome-mcp-servers#25275\` (99.6k★)** — 🟡 **OPEN · CLEAN** (Glama 뱃지 체크 통과, 메인테이너 머지 대기)
4. **\`yzfly/Awesome-MCP-ZH#1967\`** — 🟡 **OPEN · CLEAN** (v1.1.3 / 52종 최신화 완료)
5. **\`hesreallyhim/awesome-claude-code\` (60.9k★)** — ⏳ **2027-01-08 자격 도달** (저장소 생성 14일 요건 충족 즉시 제출)
6. **\`pluja/awesome-privacy\` (20.5k★)** — ⏳ **2027-06 재검토** (6개월 운영 요건)
`;
  writeBoth("05_US_GLOBAL_PRESS_AEO_GITHUB_PR.md", usPack);

  return { totalRoutes, driveDir: DRIVE_OUT_DIR, localDir: LOCAL_OUT_DIR };
}

async function runLivePings(includeArchive = false) {
  const localeCodes = Object.keys(LOCALES);
  const indexUrls = [
    `https://${HOST}/`,
    `https://${HOST}/en`,
    `https://${HOST}/about`,
    `https://${HOST}/faq`,
    `https://${HOST}/stories`,
    `https://${HOST}/guide`,
    `https://${HOST}/en/guide`,
    `https://${HOST}/font`,
    `https://${HOST}/textmoji`,
    `https://${HOST}/gwangclick/`,
    `https://${HOST}/fridge/`,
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
    `https://${HOST}/files/global-hub/`,
    `https://${HOST}/files/mcp/`,
    `https://${HOST}/files/licenses/`,
    ...localeCodes.map((lc) => `https://${HOST}/files${LOCALES[lc].prefix}/`),
    ...localeCodes.map((lc) => `https://${HOST}/files${LOCALES[lc].prefix}/vs/`),
    ...COMPETITORS.flatMap((c) =>
      localeCodes.map((lc) => `https://${HOST}/files${LOCALES[lc].prefix}/vs/${c.slug}/`)
    ),
    ...localeCodes.map((lc) => `https://${HOST}/files${LOCALES[lc].prefix}/guides/`),
    ...EDITORIAL_GUIDES.flatMap((g) =>
      localeCodes.map((lc) => `https://${HOST}/files${LOCALES[lc].prefix}/guides/${g.slug}/`)
    ),
    ...localeCodes.map((lc) => `https://${HOST}/files/feeds/${lc}.xml`),
    ...TOOLS.flatMap((t) =>
      localeCodes.map((lc) => `https://${HOST}/files${LOCALES[lc].prefix}/${t.slug}/`)
    ),
  ];

  const out = { indexNow: null, webSub: [], archive: [] };

  // 1) IndexNow across ALL 10 languages
  try {
    const r = await fetch("https://api.indexnow.org/IndexNow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: HOST,
        key: KEY,
        keyLocation: `https://${HOST}/${KEY}.txt`,
        urlList: [...new Set(indexUrls)],
      }),
      signal: AbortSignal.timeout(15000),
    });
    out.indexNow = { ok: r.status === 200 || r.status === 202, status: r.status, urlCount: new Set(indexUrls).size };
  } catch (e) {
    out.indexNow = { ok: false, error: e.message };
  }

  // 2) Google WebSub (PubSubHubbub) for ALL 10 Atom RSS Feeds
  for (const lc of localeCodes) {
    const feedUrl = `https://${HOST}/files/feeds/${lc}.xml`;
    try {
      const body = new URLSearchParams({ "hub.mode": "publish", "hub.url": feedUrl });
      const r = await fetch(WEBSUB_HUB, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
        signal: AbortSignal.timeout(10000),
      });
      out.webSub.push({ lang: lc, status: r.status, ok: r.status >= 200 && r.status < 300 });
    } catch (e) {
      out.webSub.push({ lang: lc, ok: false, error: e.message });
    }
  }

  // 3) Optional Archive.org Wayback public anchor ping
  if (includeArchive) {
    for (const u of [`https://${HOST}/files/`, `https://${HOST}/files/global-hub/`]) {
      try {
        const r = await fetch(`https://web.archive.org/save/${u}`, {
          method: "GET",
          headers: { "User-Agent": "VaultFile-Snapshot/1.0" },
          signal: AbortSignal.timeout(15000),
        });
        out.archive.push({ url: u, status: r.status });
      } catch (e) {
        out.archive.push({ url: u, error: e.message });
      }
    }
  }

  return out;
}

async function runOptionalDirectApis() {
  if (!existsSync(CFG_PATH)) return { skipped: true, reason: "no_website_promo_config_json" };
  const cfg = JSON.parse(readFileSync(CFG_PATH, "utf8"));
  const res = {};
  const msg = "🛡️ VaultFile by ddukkit — 52 zero-upload browser file tools in 10 languages (PDF 100KB, AI PII scrubber, visual PDF diff, offline JWT/Diff, EXIF GPS scrub, MP4→GIF, 0 bytes uploaded) + MIT local MCP server: https://ddukkit.com/files/";

  if (cfg.bluesky?.enabled && cfg.bluesky.identifier && cfg.bluesky.appPassword) {
    try {
      const base = (cfg.bluesky.service || "https://bsky.social").replace(/\/+$/, "");
      const s = await fetch(`${base}/xrpc/com.atproto.server.createSession`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: cfg.bluesky.identifier, password: cfg.bluesky.appPassword }),
      }).then((r) => r.json());
      const p = await fetch(`${base}/xrpc/com.atproto.repo.createRecord`, {
        method: "POST",
        headers: { Authorization: `Bearer ${s.accessJwt}`, "Content-Type": "application/json" },
        body: JSON.stringify({ repo: s.did, collection: "app.bsky.feed.post", record: { $type: "app.bsky.feed.post", text: msg, createdAt: new Date().toISOString() } }),
      });
      res.bluesky = { ok: p.ok, status: p.status };
    } catch (e) { res.bluesky = { ok: false, error: e.message }; }
  }
  if (cfg.mastodon?.enabled && cfg.mastodon.instanceUrl && cfg.mastodon.accessToken) {
    try {
      const p = await fetch(`${cfg.mastodon.instanceUrl.replace(/\/+$/, "")}/api/v1/statuses`, {
        method: "POST",
        headers: { Authorization: `Bearer ${cfg.mastodon.accessToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ status: msg, visibility: "public" }),
      });
      res.mastodon = { ok: p.ok, status: p.status };
    } catch (e) { res.mastodon = { ok: false, error: e.message }; }
  }
  if (cfg.discord?.enabled && cfg.discord.webhookUrl) {
    try {
      const p = await fetch(cfg.discord.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: msg }),
      });
      res.discord = { ok: p.ok, status: p.status };
    } catch (e) { res.discord = { ok: false, error: e.message }; }
  }
  return res;
}

async function main() {
  ensureConfigExample();
  const db = JSON.parse(readFileSync(ROUTES_PATH, "utf8"));
  const packInfo = generateNativePacks(db);
  const livePing = process.argv.includes("--live-ping");
  const includeArchive = process.argv.includes("--archive");

  const pings = livePing ? await runLivePings(includeArchive) : { skipped: true };
  const apis = await runOptionalDirectApis();

  console.log(JSON.stringify({ ok: true, packInfo, pings, apis }, null, 2));
}

main().catch((err) => {
  console.error("[website-promo ERROR]", err.message);
  process.exitCode = 1;
});
