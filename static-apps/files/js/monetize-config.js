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

  // Contextual Post-Download Monetization Cards (Direct Revenue & Live Store Checkout)
  partners: {
    pdf: {
      tag: "VAULTFILE PRO · NO SUBSCRIPTION",
      titleEn: "Batch-process 500 PDFs at once & unlock Ad-Free Studio ($29 Lifetime)",
      titleKo: "PDF 500개 일괄 파이프라인 + 무광고 워크벤치 ($29 평생 패스)",
      descEn: "Zero server uploads, unlimited saved workflow recipes, and a 100% offline license key.",
      descKo: "구독 없이 1회 결제로 500개 대량 배치·저장 레시피·광고 제거 오프라인 키를 평생 소장하세요.",
      ctaEn: "Unlock Pro Pass ($29) →",
      ctaKo: "평생 패스 ($29) 보기 →",
      href: "#pro-upgrade",
      sponsorName: "VaultFile Pro",
    },
    privacy: {
      tag: "LOCAL-FIRST REMOTE & AI HUB",
      titleEn: "Control all your PCs & AI coding agents privately — FleetAI Console Pro ($29.99)",
      titleKo: "내 PC 원격제어 + 멀티PC AI 관제를 구독 없이 평생 소장 — FleetAI Pro",
      descEn: "30fps H.264 remote desktop + Claude/Codex/Gemini unified controller. One-time Gumroad purchase.",
      descKo: "30fps H.264 원격 데스크톱과 Claude·Codex·Gemini 통합 관제. Gumroad 1회 결제 즉시 사용.",
      ctaEn: "Get FleetAI Pro ($29.99) ↗",
      ctaKo: "FleetAI Pro 구매 ($29.99) ↗",
      href: "https://yonggun6.gumroad.com/l/fleetai-pro?utm_source=vaultfile&utm_medium=post_convert&utm_campaign=privacy",
      sponsorName: "FleetAI Console",
    },
    image: {
      tag: "CREATOR & DESKTOP COMPANION",
      titleEn: "Add a 60fps 3D pixel companion to your desktop & OBS streams — SummonPet",
      titleKo: "작업 화면과 방송에 60fps 픽셀 데스크톱 펫 추가 — 서몬펫 (SummonPet)",
      descEn: "Lightweight Windows/Chrome/Android desktop pet & OBS overlay by SummonPet Studio (no subscription).",
      descKo: "가볍고 귀여운 16비트 3D 픽셀 데스크톱 펫 & OBS 오버레이 (구독 없는 1회 해금).",
      ctaEn: "View on Microsoft Store ↗",
      ctaKo: "스토어에서 보기 ↗",
      href: "https://apps.microsoft.com/detail/9PBKJDJXRLZP?utm_source=vaultfile&utm_medium=post_convert&utm_campaign=image",
      sponsorName: "SummonPet",
    },
    media: {
      tag: "100% OFFLINE INDIE GAME",
      titleEn: "Take a break offline — Startrawl Cats (6-Planet Pixel Cat Fishing Game)",
      titleKo: "비행기 모드에서도 100% 동작하는 힐링 도트 게임 — 별그물 고양이단",
      descEn: "Zero ads, zero loot boxes, zero internet required. Crafted by SummonPet Studio.",
      descKo: "광고 0개·구독 0개·인터넷 0개! 6행성 감성 도트 고양이 낚시 게임 (₩5,900).",
      ctaEn: "Get Startrawl Cats ↗",
      ctaKo: "별그물 고양이단 보기 ↗",
      href: "https://apps.microsoft.com/detail/9N88DHGT5CND?utm_source=vaultfile&utm_medium=post_convert&utm_campaign=media",
      sponsorName: "Startrawl Cats",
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
  },
};

/** Toss Mini-App WebView guard (external ad networks & external store links prohibited by Toss policy) */
export function isTossEnvironment() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return /TossApp|AppsInToss/i.test(ua) || (typeof window !== "undefined" && window.location.search.includes("toss=1"));
}

const PRO_STORAGE_KEY = "vf_pro_license_v1";

/** Checks local Pro license status (supports Gumroad API-verified licenses & legacy checksum keys) */
export function getProStatus() {
  if (typeof localStorage === "undefined") return { active: false, plan: "free", key: "", provider: "" };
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
