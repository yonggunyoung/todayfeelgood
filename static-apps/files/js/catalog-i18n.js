/**
 * VaultFile Unified 10-Language Catalog & SEO Localization Facade
 * Ensures all 10 locales (en, ko, ja, zh-tw, de, fr, it, pl, es, pt) render 100% native
 * category headings, tool card names/descriptions, page <title>/<h1>, Pro Pass banners & RSS feeds.
 */

import { TOOL_I18N_TIER1 } from "./catalog-i18n-tier1.js";
import { TOOL_I18N_EU_LATAM } from "./catalog-i18n-eu-latam.js";

export const TOOL_I18N = {
  ...TOOL_I18N_TIER1,
  ...TOOL_I18N_EU_LATAM,
};

export const CATEGORY_I18N = {
  pipeline: {
    en: "Workflow Chain (New)",
    ko: "원클릭 파이프라인",
    ja: "ワンクリック・パイプライン",
    "zh-tw": "一鍵多步驟工作流",
    de: "Workflow-Kette (Neu)",
    fr: "Pipeline Multi-Étapes",
    it: "Pipeline Multi-Step",
    pl: "Łańcuch Zadań (Pipeline)",
    es: "Flujo en Cadena (Nuevo)",
    pt: "Fluxo em Cadeia (Novo)",
  },
  pdf: {
    en: "PDF & Business Docs",
    ko: "PDF · 비즈니스 문서",
    ja: "PDF・ビジネス文書",
    "zh-tw": "PDF 與商務文件",
    de: "PDF & Geschäftsdokumente",
    fr: "PDF & Documents Pro",
    it: "PDF e Documenti Business",
    pl: "PDF i Dokumenty Biurowe",
    es: "PDF y Documentos",
    pt: "PDF e Documentos",
  },
  image: {
    en: "Images & Privacy EXIF",
    ko: "이미지 · 위치정보 보호",
    ja: "画像・EXIFプライバシー保護",
    "zh-tw": "圖片與 EXIF 隱私保護",
    de: "Bilder & EXIF-Datenschutz",
    fr: "Images & Confidentialité EXIF",
    it: "Immagini e Privacy EXIF",
    pl: "Obrazy i Prywatność EXIF",
    es: "Imágenes y Privacidad EXIF",
    pt: "Imagens e Privacidade EXIF",
  },
  media: {
    en: "Audio, Video & GIF",
    ko: "오디오 · 동영상 · GIF",
    ja: "音声・動画・GIF作成",
    "zh-tw": "音訊、影片與 GIF",
    de: "Audio, Video & GIF",
    fr: "Audio, Vidéo & GIF",
    it: "Audio, Video e GIF",
    pl: "Audio, Wideo i GIF",
    es: "Audio, Video y GIF",
    pt: "Áudio, Vídeo e GIF",
  },
  dev: {
    en: "Data, ZIP & Dev Tools",
    ko: "데이터 · 압축 · 개발도구",
    ja: "データ・ZIP・開発ツール",
    "zh-tw": "資料、ZIP 與開發工具",
    de: "Daten, ZIP & Dev-Tools",
    fr: "Données, ZIP & Outils Dev",
    it: "Dati, ZIP e Strumenti Dev",
    pl: "Dane, ZIP i Narzędzia Dev",
    es: "Datos, ZIP y Desarrollo",
    pt: "Dados, ZIP e Ferramentas Dev",
  },
  target: {
    en: "Exact KB & Visa Sizes",
    ko: "정밀 용량(KB) · 여권규격",
    ja: "指定KB圧縮・証明写真規格",
    "zh-tw": "精準 KB 壓縮與證件規格",
    de: "Exakte KB & Passbild-Größen",
    fr: "Tailles Ko Exactes & Visa",
    it: "Limiti KB Esatti e Fototessera",
    pl: "Dokładne KB i Zdjęcia Wizowe",
    es: "KB Exactos y Fotos Visa",
    pt: "KB Exatos e Fotos Visto",
  },
};

export const UI_SEO_I18N = {
  en: {
    catalogTitle: (n) => `VaultFile — ${n} Private Zero-Upload PDF, PII, Image, Audio, GIF & Data Tools`,
    toolTitleSuffix: " — Free Zero-Upload Browser Tool | VaultFile",
    toolsCountUnit: "tools",
    proBannerBadge: "ONE-TIME LIFETIME PASS · NO SUBSCRIPTION",
    proBannerTitle: "Unlock 500-File Bulk Pipelines & Ad-Free Workbench ($29 Once)",
    proBannerDesc: "All 52 tools stay forever free (up to 25 files/batch). Upgrade once via Gumroad for 500-file bulk pipelines, saved workflow recipes, and zero ads.",
    proBannerCta: "Get Lifetime Pass ($29) ↗",
    proBannerPipeline: "Try Pipeline →",
    proToolCta: "Pro Pass ($29) ↗",
    clientSideBadge: "🔒 100% Client-Side Execution",
  },
  ko: {
    catalogTitle: (n) => `VaultFile (뚝딱 파일금고) — 서버 업로드 없는 ${n}종 무료 PDF·이미지·AI보안·동영상·데이터 변환기`,
    toolTitleSuffix: " — 무업로드 100% 브라우저 무료 처리 | VaultFile",
    toolsCountUnit: "종",
    proBannerBadge: "구독 없는 1회 결제 · GUMROAD LIVE",
    proBannerTitle: "500개 대량 일괄 처리 & 무광고 프로 워크벤치 ($29 평생 소장)",
    proBannerDesc: "기본 52종(배치 25개)은 평생 무료입니다. 대량 문서·이미지 자동화나 무광고 환경이 필요할 때만 1회 결제로 Gumroad 라이선스 키를 즉시 발급받으세요.",
    proBannerCta: "Gumroad 평생 패스 ($29) ↗",
    proBannerPipeline: "파이프라인 체험 →",
    proToolCta: "평생 패스 ($29) ↗",
    clientSideBadge: "🔒 100% 브라우저 로컬 실행",
  },
  ja: {
    catalogTitle: (n) => `VaultFile（日本語）— サーバー送信0バイトの無料PDF・画像・個人情報マスク・開発ツール${n}選`,
    toolTitleSuffix: " — サーバー送信0・完全無料ローカル処理 | VaultFile",
    toolsCountUnit: "ツール",
    proBannerBadge: "サブスク不要の買い切り · GUMROAD LIVE",
    proBannerTitle: "500件一括処理＆広告なしプロ版ワークベンチ（$29 買い切り）",
    proBannerDesc: "基本52ツール（1回25件まで）は永久無料です。大量バッチ処理や広告なし環境が必要な方のみGumroadの1回決済で即時解除できます。",
    proBannerCta: "買い切りパス ($29) ↗",
    proBannerPipeline: "パイプラインを試す →",
    proToolCta: "プロ版 ($29) ↗",
    clientSideBadge: "🔒 100% ブラウザ内ローカル実行",
  },
  "zh-tw": {
    catalogTitle: (n) => `VaultFile（繁體中文）— 免上傳 0 位元組的 ${n} 款免費本機 PDF、圖片、個資遮罩與開發工具`,
    toolTitleSuffix: " — 免上傳 100% 瀏覽器免費處理 | VaultFile",
    toolsCountUnit: "款工具",
    proBannerBadge: "免訂閱一次買斷 · GUMROAD LIVE",
    proBannerTitle: "解鎖 500 檔批次工作流與純淨無廣告專業版（$29 終身）",
    proBannerDesc: "全部 52 款工具（單次 25 檔）永久免費。僅在需要 500 檔大量自動化或無廣告介面時，透過 Gumroad 一次買斷立即取得授權金鑰。",
    proBannerCta: "取得終身版 ($29) ↗",
    proBannerPipeline: "試用工作流 →",
    proToolCta: "終身版 ($29) ↗",
    clientSideBadge: "🔒 100% 瀏覽器本機運算",
  },
  de: {
    catalogTitle: (n) => `VaultFile (Deutsch) — ${n} kostenlose DSGVO-Datei-Tools (PDF, EXIF, PII, Diff, JWT) ohne Upload`,
    toolTitleSuffix: " — Kostenlos & 0 B Upload (DSGVO) | VaultFile",
    toolsCountUnit: "Tools",
    proBannerBadge: "EINMALZAHLUNG · KEIN ABO · GUMROAD LIVE",
    proBannerTitle: "500-Dateien-Stapelverarbeitung & werbefreies Studio ($29 einmalig)",
    proBannerDesc: "Alle 52 Tools (bis 25 Dateien/Stapel) bleiben dauerhaft kostenlos. Schalten Sie bei Bedarf per Einmalkauf auf Gumroad 500 Dateien & Werbefreiheit frei.",
    proBannerCta: "Lifetime-Pass ($29) ↗",
    proBannerPipeline: "Pipeline testen →",
    proToolCta: "Pro-Pass ($29) ↗",
    clientSideBadge: "🔒 100% Lokal im Browser (DSGVO)",
  },
  fr: {
    catalogTitle: (n) => `VaultFile (Français) — ${n} outils PDF, EXIF, PII, Diff & JWT gratuits 100 % locaux (RGPD)`,
    toolTitleSuffix: " — Gratuit Zéro Upload (RGPD) | VaultFile",
    toolsCountUnit: "outils",
    proBannerBadge: "PAIEMENT UNIQUE · SANS ABONNEMENT",
    proBannerTitle: "Débloquez 500 fichiers par lot et le studio sans publicité ($29 à vie)",
    proBannerDesc: "Les 52 outils restent gratuits à vie (25 fichiers/lot). Passez au pass à vie sur Gumroad uniquement si vous avez besoin de lots de 500 fichiers sans pub.",
    proBannerCta: "Pass à vie ($29) ↗",
    proBannerPipeline: "Essayer le Pipeline →",
    proToolCta: "Pass Pro ($29) ↗",
    clientSideBadge: "🔒 100% Local dans le Navigateur (RGPD)",
  },
  it: {
    catalogTitle: (n) => `VaultFile (Italiano) — ${n} strumenti PDF, EXIF, PII, Diff e JWT gratis senza upload (GDPR)`,
    toolTitleSuffix: " — Gratis Zero Upload (GDPR) | VaultFile",
    toolsCountUnit: "strumenti",
    proBannerBadge: "PAGAMENTO UNICO · NESSUN ABBONAMENTO",
    proBannerTitle: "Sblocca lotti da 500 file e modalità senza pubblicità ($29 una tantum)",
    proBannerDesc: "Tutti i 52 strumenti restano gratis per sempre (fino a 25 file/lotto). Passa a Pro su Gumroad una sola volta per 500 file in blocco e zero pubblicità.",
    proBannerCta: "Pass a Vita ($29) ↗",
    proBannerPipeline: "Prova Pipeline →",
    proToolCta: "Pass Pro ($29) ↗",
    clientSideBadge: "🔒 100% Locale nel Browser (GDPR)",
  },
  pl: {
    catalogTitle: (n) => `VaultFile (Polski) — ${n} darmowych narzędzi PDF, EXIF, PII, Diff i JWT bez wysyłania (RODO)`,
    toolTitleSuffix: " — Darmowe Bez Wysyłania (RODO) | VaultFile",
    toolsCountUnit: "narzędzi",
    proBannerBadge: "PŁATNOŚĆ JEDNORAZOWA · BEZ SUBSKRYPCJI",
    proBannerTitle: "Odblokuj partie 500 plików i tryb bez reklam ($29 dożywotnio)",
    proBannerDesc: "Wszystkie 52 narzędzia (do 25 plików naraz) są darmowe na zawsze. Wykup raz na Gumroad, aby przetwarzać do 500 plików i wyłączyć reklamy.",
    proBannerCta: "Licencja Pro ($29) ↗",
    proBannerPipeline: "Wypróbuj Pipeline →",
    proToolCta: "Pro Pass ($29) ↗",
    clientSideBadge: "🔒 100% Lokalnie w Przeglądarce (RODO)",
  },
  es: {
    catalogTitle: (n) => `VaultFile (Español) — ${n} herramientas gratis de PDF, EXIF, PII, Diff y JWT sin subir archivos`,
    toolTitleSuffix: " — Gratis Sin Subidas en Navegador | VaultFile",
    toolsCountUnit: "herramientas",
    proBannerBadge: "PAGO ÚNICO · SIN SUSCRIPCIONES",
    proBannerTitle: "Desbloquea lotes de 500 archivos y estudio sin anuncios ($29 una vez)",
    proBannerDesc: "Las 52 herramientas son gratis para siempre (hasta 25 archivos/lote). Mejora una sola vez en Gumroad para 500 archivos por lote y cero anuncios.",
    proBannerCta: "Pase Vitalicio ($29) ↗",
    proBannerPipeline: "Probar Flujo →",
    proToolCta: "Pase Pro ($29) ↗",
    clientSideBadge: "🔒 100% Local en tu Navegador",
  },
  pt: {
    catalogTitle: (n) => `VaultFile (Português) — ${n} ferramentas grátis de PDF, EXIF, PII, Diff e JWT sem upload`,
    toolTitleSuffix: " — Grátis Sem Upload no Navegador | VaultFile",
    toolsCountUnit: "ferramentas",
    proBannerBadge: "PAGAMENTO ÚNICO · SEM ASSINATURA",
    proBannerTitle: "Desbloqueie lotes de 500 arquivos e estúdio sem anúncios ($29 uma vez)",
    proBannerDesc: "Todas as 52 ferramentas são grátis para sempre (até 25 arquivos/lote). Faça upgrade único no Gumroad para lotes de 500 arquivos e zero anúncios.",
    proBannerCta: "Passe Vitalício ($29) ↗",
    proBannerPipeline: "Testar Fluxo →",
    proToolCta: "Passe Pro ($29) ↗",
    clientSideBadge: "🔒 100% Local no Navegador",
  },
};

export function getCategoryName(cat, localeCode) {
  const row = CATEGORY_I18N[cat.id];
  if (row && row[localeCode]) return row[localeCode];
  return localeCode === "ko" ? cat.nameKo : cat.nameEn;
}

export function getToolLocalized(tool, localeCode) {
  if (localeCode === "ko") return { name: tool.nameKo, desc: tool.descKo };
  if (localeCode === "en") return { name: tool.nameEn, desc: tool.descEn };
  const pair = TOOL_I18N[localeCode]?.[tool.slug];
  if (Array.isArray(pair) && pair[0] && pair[1]) {
    return { name: pair[0], desc: pair[1] };
  }
  return { name: tool.nameEn, desc: tool.descEn };
}

export function getUiSeoLocale(localeCode) {
  return UI_SEO_I18N[localeCode] || UI_SEO_I18N.en;
}
