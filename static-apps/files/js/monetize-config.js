/**
 * VaultFile by ddukkit — 3-Engine Global Monetization & Telemetry Config
 *
 * [Decision D-VF1] 3-Layer Revenue Architecture (Zero Server Cost):
 *   1) Programmatic Display Ads (AdSense): Uses ddukkit.com's verified publisher ID
 *      (ca-pub-9828999554814217). Automatically disabled inside Toss Mini-App WebViews
 *      and for VaultFile Pro license holders. Placed strictly outside the active dropzone
 *      to protect UX and prevent accidental clicks.
 *   2) Freemium SaaS ("VaultFile Pro"): Generous free tier (up to 25 files/batch, 0 watermarks)
 *      preserves viral SEO/social growth. Pro ($5/mo or $29 Lifetime Pass) unlocks 500-file
 *      bulk pipelines, saved workflow recipes, custom brand watermark presets, and ad-free mode.
 *      Set checkoutUrlMonthly / checkoutUrlLifetime to a Stripe Payment Link or LemonSqueezy URL
 *      for instant global USD/EUR checkout with zero backend server maintenance.
 *   3) High-CPA Contextual Post-Conversion Partner Cards: Shown inside the completion drawer
 *      right after a successful local conversion (highest intent moment), matched to tool vertical.
 */

export const MONETIZE_CONFIG = {
  brandName: "VaultFile",
  hubUrl: "https://ddukkit.com",
  baseUrl: "https://ddukkit.com/files",
  contactEmail: "contact@ddukkit.com",

  // Analytics & AdSense (public identifiers already used on ddukkit.com)
  gaMeasurementId: "G-PL3FR4TCB9",
  adsenseClient: "ca-pub-9828999554814217",
  adsenseSlots: {
    belowToolGuide: "", // Fill numeric AdSense slot ID once unit is created in AdSense console
    sidebarCompanion: "",
  },

  // Freemium Tier Limits & Live Gumroad Checkout Links
  freeBatchLimit: 25,
  proBatchLimit: 500,
  pricing: {
    monthlyUsd: 5,
    lifetimeUsd: 29,
    checkoutUrlMonthly: "",
    checkoutUrlLifetime: "https://yonggun6.gumroad.com/l/vaultfile-pro",
    gumroadProductId: "cjqbrldkfcUFN-iiZJRaXA==",
    verifyApiEndpoint: "/api/vaultfile/verify-license",
  },

  // Live Payable Studio Products (Immediate Real Revenue Conversion — Gumroad & MS Store)
  studioProducts: [
    {
      id: "fleetai-pro",
      badge: "LIVE · GUMROAD $29.99",
      nameEn: "FleetAI Console Pro",
      nameKo: "FleetAI Console Pro (원격+AI)",
      descEn: "30fps H.264 Remote Desktop + Multi-PC Claude/Codex/Gemini Hub (1-time payment)",
      descKo: "30fps H.264 윈도우 원격 데스크톱 + 멀티PC AI 통합 관제 (구독 없는 1회 결제)",
      href: "https://yonggun6.gumroad.com/l/fleetai-pro?utm_source=vaultfile&utm_medium=pro_modal",
      price: "$29.99",
    },
    {
      id: "startrawl-cats",
      badge: "LIVE · MS STORE",
      nameEn: "Startrawl Cats",
      nameKo: "별그물 고양이단 (오프라인 게임)",
      descEn: "100% offline 6-planet pixel cat fishing game — zero ads, zero subscriptions",
      descKo: "광고·구독·인터넷 0개! 6행성 도트 고양이 낚시 게임 (₩5,900)",
      href: "https://apps.microsoft.com/detail/9N88DHGT5CND?utm_source=vaultfile",
      price: "₩5,900",
    },
    {
      id: "summonpet-pro",
      badge: "LIVE · MS STORE",
      nameEn: "SummonPet Desktop Pet",
      nameKo: "서몬펫 (데스크톱 펫 & OBS)",
      descEn: "60fps 16-bit 3D pixel desktop & stream companion — one-time unlock",
      descKo: "60fps 16비트 픽셀 데스크톱 펫 & OBS 방송 오버레이 (구독 없음)",
      href: "https://apps.microsoft.com/detail/9PBKJDJXRLZP?utm_source=vaultfile",
      price: "$4.99+",
    },
  ],

  // Contextual Post-Download Monetization Cards (High-Intent Utility Pro Pass & Dev Automation — Zero Mismatch)
  partners: {
    pdf: {
      tag: "VAULTFILE PRO · NO SUBSCRIPTION",
      titleEn: "Batch-process 500 PDFs at once, save custom recipes & unlock Ad-Free Studio ($29 Lifetime)",
      titleKo: "PDF 500개 일괄 처리 · 레시피 저장 · 무광고 워크벤치 ($29 평생 패스)",
      descEn: "Pay once on Gumroad — no monthly subscriptions, 100% browser-local execution, instant UUID license key.",
      descKo: "구독 없이 Gumroad 1회 결제로 500개 대량 배치·저장 레시피·광고 제거 모드를 평생 소장하세요.",
      ctaEn: "Unlock Pro Pass ($29) →",
      ctaKo: "평생 패스 ($29) 보기 →",
      href: "#pro-upgrade",
      sponsorName: "VaultFile Pro",
    },
    image: {
      tag: "VAULTFILE PRO · E-COMMERCE & CREATORS",
      titleEn: "Automate 500 photos per batch & save reusable Workflow Recipes ($29 Lifetime)",
      titleKo: "상품·포트폴리오 사진 500장 일괄 자동화 & 워크플로우 레시피 저장 ($29 평생 패스)",
      descEn: "Resize, exact-KB compress, strip GPS EXIF, watermark, rename & ZIP up to 500 photos in one click — zero monthly fees.",
      descKo: "리사이즈·목표KB 압축·GPS 삭제·워터마크·파일명 정리·ZIP 묶기를 500장까지 원클릭 반복 실행하세요.",
      ctaEn: "Unlock 500-File Pro ($29) →",
      ctaKo: "500장 Pro 패스 ($29) →",
      href: "#pro-upgrade",
      sponsorName: "VaultFile Pro",
    },
    media: {
      tag: "VAULTFILE PRO · AD-FREE MEDIA WORKBENCH",
      titleEn: "Remove all ads & unlock 500-file bulk pipelines forever ($29 One-Time Pass)",
      titleKo: "광고 없는 미디어·파일 스튜디오 & 500개 일괄 파이프라인 ($29 1회 결제)",
      descEn: "Support 100% zero-upload browser tools and unlock saved workflow recipes + ad-free workbench with one Gumroad payment.",
      descKo: "100% 무업로드 로컬 도구를 무광고로 쾌적하게 쓰고 대량 파이프라인·레시피 저장을 평생 해금하세요.",
      ctaEn: "Get Lifetime Pass ($29) →",
      ctaKo: "평생 패스 해금 ($29) →",
      href: "#pro-upgrade",
      sponsorName: "VaultFile Pro",
    },
    privacy: {
      tag: "LOCAL-FIRST REMOTE & AI HUB · GUMROAD LIVE",
      titleEn: "Control all your PCs & AI coding agents privately — FleetAI Console Pro ($29.99)",
      titleKo: "내 PC 원격제어 + 멀티PC AI 관제를 구독 없이 평생 소장 — FleetAI Pro",
      descEn: "30fps H.264 remote desktop + Claude/Codex/Gemini unified controller. One-time Gumroad purchase.",
      descKo: "30fps H.264 원격 데스크톱과 Claude·Codex·Gemini 통합 관제. Gumroad 1회 결제 즉시 사용.",
      ctaEn: "Get FleetAI Pro ($29.99) ↗",
      ctaKo: "FleetAI Pro 구매 ($29.99) ↗",
      href: "https://yonggun6.gumroad.com/l/fleetai-pro?utm_source=vaultfile&utm_medium=post_convert&utm_campaign=privacy",
      sponsorName: "FleetAI Console",
    },
    dev: {
      tag: "DEVELOPER POWER TOOL · GUMROAD LIVE",
      titleEn: "Manage Claude Code, Codex & Gemini across all your PCs — FleetAI Console Pro",
      titleKo: "여러 PC의 Claude·Codex·Gemini를 한 화면에서 원격 관제 — FleetAI Console Pro",
      descEn: "Built for multi-PC builders: 30fps remote desktop + remote AI dispatch + mobile web hub ($29.99 once).",
      descKo: "개발자·자동화 빌더용 30fps 원격제어 + 멀티PC AI 세션 통합 관제 ($29.99 1회 결제).",
      ctaEn: "Buy on Gumroad ($29.99) ↗",
      ctaKo: "Gumroad 바로 구매 ↗",
      href: "https://yonggun6.gumroad.com/l/fleetai-pro?utm_source=vaultfile&utm_medium=post_convert&utm_campaign=dev",
      sponsorName: "FleetAI Console",
    },
    legal: {
      tag: "LAW FIRM & PARALEGAL PACK · ZERO CLOUD RISK",
      titleEn: "Bates-stamp up to 500 discovery PDFs per batch — $29 Solo or $199 10-Seat Firm Pack (vs $2,390/yr Adobe)",
      titleKo: "법무·소송 증거 PDF 500건 연속 베이츠 스탬핑 · 개인 $29 / 10좌석 법무법인 팩 $199 (구독 0원)",
      descEn: "Zero server uploads, Airplane-Mode verifiable, commercial PDF invoice/VAT receipt included — one-time payment forever.",
      descKo: "서버 전송 0바이트·비행기 모드 검증·법인 영문 인보이스 발행 지원 — 연간 구독료 없이 1회 결제로 평생 사용하세요.",
      ctaEn: "Unlock Pro / Firm Pack ($29) →",
      ctaKo: "Pro / 법무팀 팩 보기 ($29) →",
      href: "#pro-upgrade",
      sponsorName: "VaultFile Pro Legal",
    },
    compliance: {
      tag: "GDPR ART. 4(5) & HIPAA SAFE HARBOR · NO DPA NEEDED",
      titleEn: "Anonymize 500-file CRM & patient batches locally + save compliance recipes ($29 Solo / $199 Team)",
      titleKo: "GDPR·개인정보보호법 대량 CSV 익명화(최대 500건) & 무광고 워크벤치 ($29 평생 / $199 팀팩)",
      descEn: "Because 0 PII bytes leave employee browsers, no third-party Data Processing Agreement (DPA) is required. One-time Gumroad key.",
      descKo: "단 1바이트도 외부 위탁 서버로 나가지 않아 별도 위탁계약(DPA) 부담이 없습니다. Gumroad 1회 결제 즉시 해금.",
      ctaEn: "Unlock Compliance Pro ($29) →",
      ctaKo: "컴플라이언스 Pro ($29) →",
      href: "#pro-upgrade",
      sponsorName: "VaultFile Pro Compliance",
    },
    devops: {
      tag: "DEVOPS & SRE ZERO-LEAK WORKBENCH · $29 ONCE",
      titleEn: "Scrub .HAR traces, .env files & JWTs ad-free + 500-file batch pipelines ($29 Lifetime Pass)",
      titleKo: "HAR·.env·JWT 시크릿 세탁 + 500개 일괄 파이프라인 무광고 워크벤치 ($29 평생 패스)",
      descEn: "Pair with our open-source Glama Grade-A vaultfile-mcp Docker server or unlock 500-file ad-free VaultFile Pro for $29 once.",
      descKo: "오픈소스 vaultfile-mcp(Glama A등급)와 함께 쓰고, 웹 워크벤치는 구독 없는 $29 1회 결제로 무광고·500개 배치를 해금하세요.",
      ctaEn: "Unlock DevOps Pro ($29) →",
      ctaKo: "DevOps Pro 해금 ($29) →",
      href: "#pro-upgrade",
      sponsorName: "VaultFile Pro DevOps",
    },
    ecom: {
      tag: "AMAZON · SHOPIFY · ETSY SELLER STUDIO · $29 ONCE",
      titleEn: "Batch-format 500 SKU photos to Amazon #FFFFFF & Shopify WebP in 1 click (vs $144/yr Photoroom/Canva)",
      titleKo: "아마존 순백(#FFFFFF)·쇼피파이·스마트스토어 상품 사진 500장 원클릭 일괄 규격화 ($29 평생)",
      descEn: "Save custom marketplace recipes, strip EXIF, auto-whiten backgrounds & download SKU-named ZIPs with zero monthly subscriptions.",
      descKo: "매월 결제하는 Photoroom·Canva 대신 1회 $29 결제로 500장 SKU 일괄 처리·레시피 저장·무광고 스튜디오를 평생 소장하세요.",
      ctaEn: "Unlock Seller Pro ($29) →",
      ctaKo: "셀러 Pro 패스 ($29) →",
      href: "#pro-upgrade",
      sponsorName: "VaultFile Seller Pro",
    },
  },
};

const PARTNER_I18N_PRO = {
  ja: {
    tag: "VAULTFILE PRO · 買い切り$29",
    title: "最大500件一括処理・カスタムレシピ保存・広告非表示を永久アンロック ($29)",
    desc: "月額サブスクなし。Gumroadの1回決済で500件バッチ自動化と広告ゼロのローカル作業環境をずっと利用できます。",
    cta: "Pro買い切り ($29) を見る →",
  },
  "zh-tw": {
    tag: "VAULTFILE PRO · 一次買斷 $29",
    title: "解鎖單次 500 檔批次流程、自訂範本儲存與無廣告專業版 ($29 終身)",
    desc: "免月費訂閱！於 Gumroad 一次付款即刻取得授權金鑰，享受 500 檔批次自動化與純淨無廣告介面。",
    cta: "解鎖終身 Pro ($29) →",
  },
  de: {
    tag: "VAULTFILE PRO · EINMALIG $29 (KEIN ABO)",
    title: "500 Dateien pro Stapel, gespeicherte Workflow-Rezepte & werbefreies Studio ($29)",
    desc: "Einmalig über Gumroad zahlen — 100 % lokal DSGVO-konform, kein Monatsabo, sofortiger UUID-Lizenzschlüssel.",
    cta: "Lifetime-Pass ($29) ansehen →",
  },
  fr: {
    tag: "VAULTFILE PRO · ACHAT UNIQUE $29",
    title: "Traitez 500 fichiers par lot, enregistrez vos recettes & supprimez les pubs ($29)",
    desc: "Paiement unique sur Gumroad sans abonnement mensuel : 100 % local RGPD, clé UUID instantanée.",
    cta: "Débloquer Pro à vie ($29) →",
  },
  it: {
    tag: "VAULTFILE PRO · PAGAMENTO UNICO $29",
    title: "Elabora 500 file in blocco, salva ricette personalizzate e rimuovi gli annunci ($29)",
    desc: "Paga una volta su Gumroad senza abbonamenti mensili: 100% locale GDPR, chiave di licenza immediata.",
    cta: "Sblocca Pass a Vita ($29) →",
  },
  pl: {
    tag: "VAULTFILE PRO · JEDNORAZOWO $29",
    title: "Przetwarzaj 500 plików naraz, zapisuj przepisy i pracuj bez reklam ($29 dożywotnio)",
    desc: "Jednorazowa płatność na Gumroad bez abonamentu — 100% lokalnie RODO, natychmiastowy klucz UUID.",
    cta: "Odblokuj Pro ($29) →",
  },
  es: {
    tag: "VAULTFILE PRO · PAGO ÚNICO $29",
    title: "Procesa 500 archivos por lote, guarda recetas propias y trabaja sin anuncios ($29)",
    desc: "Sin suscripciones mensuales: pago único en Gumroad con clave de licencia instantánea y 100% local.",
    cta: "Desbloquear Pro ($29) →",
  },
  pt: {
    tag: "VAULTFILE PRO · PAGAMENTO ÚNICO $29",
    title: "Processe 500 arquivos por lote, salve receitas prontas e remova anúncios ($29)",
    desc: "Sem mensalidade: pagamento único no Gumroad com chave UUID imediata e execução 100% local.",
    cta: "Desbloquear Pro ($29) →",
  },
};

const PARTNER_I18N_DEV = {
  ja: {
    tag: "開発者向けローカル管轄 · GUMROAD販売中",
    title: "複数PCのClaude・Codex・Geminiと30fpsリモート操作を一元管理 — FleetAI Pro ($29.99)",
    desc: "月額不要の買い切り。複数PCの開発セッションとH.264リモート画面をローカル中心で安全制御。",
    cta: "FleetAI Pro ($29.99) を見る ↗",
  },
  "zh-tw": {
    tag: "開發者多機控制中心 · GUMROAD 上架",
    title: "在單一畫面遠端控管多台 PC 與 Claude／Codex／Gemini — FleetAI Pro ($29.99)",
    desc: "30fps H.264 遠端桌面＋多機 AI 代理人統一排程，一次買斷免月費。",
    cta: "查看 FleetAI Pro ($29.99) ↗",
  },
  de: {
    tag: "ENTWICKLER-WERKZEUG · GUMROAD LIVE",
    title: "Steuern Sie PCs & Claude/Codex/Gemini-Agenten privat — FleetAI Console Pro ($29.99)",
    desc: "30fps H.264 Remote-Desktop + Multi-PC-AI-Hub ohne laufende Abo-Kosten.",
    cta: "FleetAI Pro ansehen ($29.99) ↗",
  },
  fr: {
    tag: "OUTIL DÉVELOPPEUR · GUMROAD LIVE",
    title: "Pilotez vos PC & agents Claude/Codex/Gemini en privé — FleetAI Pro ($29.99)",
    desc: "Bureau à distance H.264 30fps + hub IA multi-PC en paiement unique.",
    cta: "Découvrir FleetAI Pro ($29.99) ↗",
  },
  it: {
    tag: "STRUMENTO SVILUPPATORI · GUMROAD",
    title: "Controlla i tuoi PC e agenti Claude/Codex/Gemini in locale — FleetAI Pro ($29.99)",
    desc: "Desktop remoto H.264 30fps + console multi-PC AI con pagamento unico.",
    cta: "Scopri FleetAI Pro ($29.99) ↗",
  },
  pl: {
    tag: "NARZĘDZIE DLA PROGRAMISTÓW · GUMROAD",
    title: "Zarządzaj wieloma PC oraz Claude/Codex/Gemini prywatnie — FleetAI Pro ($29.99)",
    desc: "Zdalny pulpit H.264 30fps + hub agentów AI bez miesięcznych opłat.",
    cta: "Zobacz FleetAI Pro ($29.99) ↗",
  },
  es: {
    tag: "HERRAMIENTA DEV · GUMROAD LIVE",
    title: "Controla tus PC y agentes Claude/Codex/Gemini en privado — FleetAI Pro ($29.99)",
    desc: "Escritorio remoto H.264 30fps + consola IA multi-PC con pago único.",
    cta: "Ver FleetAI Pro ($29.99) ↗",
  },
  pt: {
    tag: "FERRAMENTA DEV · GUMROAD LIVE",
    title: "Controle seus PCs e agentes Claude/Codex/Gemini no privado — FleetAI Pro ($29.99)",
    desc: "Acesso remoto H.264 30fps + hub multi-PC de IA com pagamento único.",
    cta: "Ver FleetAI Pro ($29.99) ↗",
  },
};

/** Returns 10-language localized post-conversion partner/Pro upgrade copy matched to vertical */
export function getLocalizedPartner(vertical = "pdf", localeCode = "en") {
  const base = MONETIZE_CONFIG.partners[vertical] || MONETIZE_CONFIG.partners.pdf;
  const isKo = localeCode === "ko";
  if (localeCode === "en" || isKo) {
    return {
      tag: base.tag,
      title: isKo ? base.titleKo : base.titleEn,
      desc: isKo ? base.descKo : base.descEn,
      cta: isKo ? base.ctaKo : base.ctaEn,
      href: base.href,
      sponsorName: base.sponsorName,
    };
  }
  const isDevCard = vertical === "dev" || vertical === "privacy";
  const localized = (isDevCard ? PARTNER_I18N_DEV[localeCode] : PARTNER_I18N_PRO[localeCode]) || null;
  if (localized) {
    return {
      ...localized,
      href: base.href,
      sponsorName: base.sponsorName,
    };
  }
  return {
    tag: base.tag,
    title: base.titleEn,
    desc: base.descEn,
    cta: base.ctaEn,
    href: base.href,
    sponsorName: base.sponsorName,
  };
}

const RECIPES_STORAGE_KEY = "vf_saved_recipes_v1";

/** Returns user's saved local Workflow Pipeline recipes */
export function getSavedWorkflowRecipes() {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECIPES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 12) : [];
  } catch {
    return [];
  }
}

/** Saves a named custom Workflow Pipeline recipe locally (Pro feature) */
export function saveWorkflowRecipe(name, values) {
  const cleanName = String(name || "").trim().slice(0, 40);
  if (!cleanName || typeof localStorage === "undefined") return { ok: false };
  const list = getSavedWorkflowRecipes().filter((r) => r.name !== cleanName);
  list.unshift({ name: cleanName, values: { ...(values || {}) }, savedAt: new Date().toISOString() });
  try {
    localStorage.setItem(RECIPES_STORAGE_KEY, JSON.stringify(list.slice(0, 12)));
    trackEvent("workflow_recipe_saved", { count: list.length });
    return { ok: true, recipes: list.slice(0, 12) };
  } catch {
    return { ok: false };
  }
}

export function deleteWorkflowRecipe(name) {
  if (typeof localStorage === "undefined") return [];
  const next = getSavedWorkflowRecipes().filter((r) => r.name !== name);
  try {
    localStorage.setItem(RECIPES_STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* ignore storage error */
  }
  return next;
}

/** Toss Mini-App WebView guard (external ad networks & external store links prohibited by Toss policy) */
export function isTossEnvironment() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /TossApp|AppsInToss/i.test(ua) || (typeof window !== "undefined" && window.location.search.includes("toss=1"));
}

const PRO_STORAGE_KEY = "vf_pro_license_v1";

/** Checks local Pro license status (supports Gumroad API-verified licenses & legacy checksum keys) */
export function getProStatus() {
  try {
    const raw = localStorage.getItem(PRO_STORAGE_KEY);
    if (!raw) return { active: false, plan: "free", key: "", provider: "" };
    const parsed = JSON.parse(raw);
    if (parsed && parsed.active) {
      if (parsed.provider === "gumroad" && typeof parsed.key === "string" && parsed.key.length >= 8 && parsed.verifiedAt) {
        return {
          active: true,
          plan: parsed.plan || "lifetime",
          key: parsed.key,
          provider: "gumroad",
          uses: parsed.uses || 1,
        };
      }
      if (verifyLicenseChecksum(parsed.key)) {
        return { active: true, plan: parsed.plan || "lifetime", key: parsed.key, provider: "offline" };
      }
    }
  } catch {
    /* ignore storage errors */
  }
  return { active: false, plan: "free", key: "", provider: "" };
}

/** Validates standard Gumroad License Key / UUID syntax (e.g. XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX or RFC 4122 UUID) */
export function isGumroadLicenseFormat(key) {
  if (typeof key !== "string") return false;
  const clean = key.trim();
  return (
    /^[A-Fa-f0-9]{8}-[A-Fa-f0-9]{8}-[A-Fa-f0-9]{8}-[A-Fa-f0-9]{8}$/.test(clean) ||
    /^[A-Fa-f0-9]{8}-[A-Fa-f0-9]{4}-[A-Fa-f0-9]{4}-[A-Fa-f0-9]{4}-[A-Fa-f0-9]{12}$/.test(clean)
  );
}

/**
 * Verifies a Gumroad VaultFile Pro license key via same-origin server proxy (/api/vaultfile/verify-license)
 * backed by POST https://api.gumroad.com/v2/licenses/verify (product_id=cjqbrldkfcUFN-iiZJRaXA==).
 */
export async function verifyAndActivateGumroadLicense(key) {
  const clean = String(key || "").trim();
  if (clean.length < 8) {
    return { ok: false, error: "Please enter the License key from your Gumroad receipt." };
  }

  const endpoint = MONETIZE_CONFIG.pricing.verifyApiEndpoint || "/api/vaultfile/verify-license";
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ licenseKey: clean }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      return {
        ok: false,
        error: data.error || "License verification failed. Please check your Gumroad license key.",
      };
    }

    const displayKey = data.keyMask || clean;
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(
        PRO_STORAGE_KEY,
        JSON.stringify({
          active: true,
          provider: "gumroad",
          plan: data.plan || "lifetime",
          key: displayKey,
          uses: data.uses || 1,
          verifiedAt: data.verifiedAt || new Date().toISOString(),
        })
      );
    }
    trackEvent("pro_license_activated", { provider: "gumroad", plan: data.plan || "lifetime" });
    return { ok: true, provider: "gumroad", key: displayKey, uses: data.uses || 1 };
  } catch {
    return {
      ok: false,
      error: "Network error while contacting license verification server. Please try again.",
    };
  }
}

/**
 * Deterministic client-side license checksum verifier so issued keys work 100% offline
 * without requiring a paid database server on the Oracle Free Tier.
 * Format: VFPRO-<4ALNUM>-<4ALNUM>-<4HEX_CHECKSUM>
 */
export function verifyLicenseChecksum(key) {
  if (typeof key !== "string") return false;
  const clean = key.trim().toUpperCase();
  const m = /^VFPRO-([A-Z0-9]{4})-([A-Z0-9]{4})-([A-F0-9]{4})$/.exec(clean);
  if (!m) return false;
  const payload = `${m[1]}:${m[2]}:DDUKKIT_VF_2026`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  const expected = (hash & 0xffff).toString(16).toUpperCase().padStart(4, "0");
  return m[3] === expected;
}

export function activateProLicense(key) {
  const clean = (key || "").trim().toUpperCase();
  if (!verifyLicenseChecksum(clean)) {
    return { ok: false, error: "Invalid license key format or checksum." };
  }
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(
      PRO_STORAGE_KEY,
      JSON.stringify({ active: true, plan: "lifetime", key: clean, activatedAt: new Date().toISOString() })
    );
  }
  trackEvent("pro_license_activated", { plan: "lifetime" });
  return { ok: true };
}

export function deactivateProLicense() {
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem(PRO_STORAGE_KEY);
  }
}

/** Safe GA4 telemetry helper (never transmits file names or user data) */
export function trackEvent(eventName, params = {}) {
  if (typeof window === "undefined" || isTossEnvironment()) return;
  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params);
    }
  } catch {
    /* analytics blocked — ignore cleanly */
  }
}
