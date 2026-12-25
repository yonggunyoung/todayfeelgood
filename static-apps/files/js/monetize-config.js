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

  // Freemium Tier Limits & Checkout Links (Stripe Payment Link / LemonSqueezy / Gumroad)
  freeBatchLimit: 25,
  proBatchLimit: 500,
  pricing: {
    monthlyUsd: 5,
    lifetimeUsd: 29,
    // Paste Stripe Payment Link or LemonSqueezy hosted checkout URLs here when live:
    checkoutUrlMonthly: "",
    checkoutUrlLifetime: "",
  },

  // Contextual Post-Download Partner Recommendations (Update href with affiliate tracking URLs)
  partners: {
    pdf: {
      tag: "PDF & Legal Workflow",
      titleEn: "Need legally binding e-Signatures or encrypted cloud backup?",
      titleKo: "법적 효력이 있는 전자서명이나 암호화 클라우드 보관이 필요하신가요?",
      descEn: "Your PDF was processed 100% locally. Store signed contracts in zero-knowledge encrypted storage.",
      descKo: "방금 문서는 100% 기기 내부에서 처리되었습니다. 중요 계약서는 영지식 암호화 금고에 안전하게 보관하세요.",
      ctaEn: "Explore Encrypted Cloud Vaults →",
      ctaKo: "암호화 문서 보관함 알아보기 →",
      href: "https://ddukkit.com/en/guide?utm_source=vaultfile&utm_medium=post_convert&utm_campaign=pdf_partner",
      sponsorName: "Zero-Knowledge Cloud Guide",
    },
    privacy: {
      tag: "Privacy & Security",
      titleEn: "Metadata stripped! Protect your IP address & browsing footprint too.",
      titleKo: "숨겨진 위치·기기 메타데이터 제거 완료! 네트워크 IP 추적도 함께 차단하세요.",
      descEn: "Removing EXIF stops file-level tracking. Pair local file scrubbing with encrypted DNS & VPN protection.",
      descKo: "파일 내부 GPS·카메라 정보는 삭제되었습니다. 공유 시 네트워크 IP 노출까지 막으면 완벽합니다.",
      ctaEn: "Check Privacy Checklist →",
      ctaKo: "개인정보 보호 가이드 보기 →",
      href: "https://ddukkit.com/en/privacy?utm_source=vaultfile&utm_medium=post_convert&utm_campaign=privacy_partner",
      sponsorName: "Privacy Shield",
    },
    image: {
      tag: "Creator & Design",
      titleEn: "Turn your handwriting & brand assets into a real font or sticker kit",
      titleKo: "압축한 이미지와 함께 나만의 손글씨 폰트·스티커 키트도 만들어 보세요",
      descEn: "Try DDUkkit's Font & Sticker Studio — draw once, export real WOFF/TTF fonts and transparent PNGs free.",
      descKo: "뚝딱 폰트·스티커 공방에서 가입 없이 무료로 나만의 브랜드 폰트와 투명 PNG 스티커를 제작해 보세요.",
      ctaEn: "Open Font Workshop (Free) →",
      ctaKo: "뚝딱 폰트공방 바로가기 →",
      href: "https://ddukkit.com/font?utm_source=vaultfile&utm_medium=post_convert&utm_campaign=cross_font",
      sponsorName: "DDUkkit Studio",
    },
    media: {
      tag: "Creator Toolkit",
      titleEn: "Style captions, Unicode headlines & ASCII art for your clips",
      titleKo: "방금 만든 미디어 클립에 어울리는 유니코드 멋글씨·캡션을 추가해 보세요",
      descEn: "Copy 37+ break-safe social media typography styles in one tap with Geulkkumi.",
      descKo: "인스타·유튜브·디스코드에서 깨지지 않는 37종 멋글씨와 도트아트를 원탭으로 복사하세요.",
      ctaEn: "Try Typography Studio →",
      ctaKo: "글꾸미 바로가기 →",
      href: "https://ddukkit.com/geulkkumi/?utm_source=vaultfile&utm_medium=post_convert&utm_campaign=cross_geulkkumi",
      sponsorName: "Geulkkumi by DDUkkit",
    },
    dev: {
      tag: "Developer & Team",
      titleEn: "Automate 500+ file conversions at once with VaultFile Pro",
      titleKo: "500개 이상 대량 파일 파이프라인을 한 번에 자동 처리하세요",
      descEn: "Unlock unlimited batch size, saved multi-step recipes, and ad-free dark workbench.",
      descKo: "무제한 배치 용량, 커스텀 다단계 레시피 저장, 광고 없는 프로 워크벤치를 잠금 해제하세요.",
      ctaEn: "See Lifetime Pass ($29) →",
      ctaKo: "평생 패스($29) 보기 →",
      href: "#pro-upgrade",
      sponsorName: "VaultFile Pro",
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

/** Checks local Pro license status (supports deterministic offline activation format VFPRO-XXXX-XXXX-XXXX) */
export function getProStatus() {
  if (typeof localStorage === "undefined") return { active: false, plan: "free", key: "" };
  try {
    const raw = localStorage.getItem(PRO_STORAGE_KEY);
    if (!raw) return { active: false, plan: "free", key: "" };
    const parsed = JSON.parse(raw);
    if (parsed && parsed.active && verifyLicenseChecksum(parsed.key)) {
      return { active: true, plan: parsed.plan || "lifetime", key: parsed.key };
    }
  } catch {
    /* ignore storage errors */
  }
  return { active: false, plan: "free", key: "" };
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
