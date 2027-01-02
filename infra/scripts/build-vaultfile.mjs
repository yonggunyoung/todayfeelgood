#!/usr/bin/env node
/**
 * VaultFile SSG Pre-Renderer & SEO/GEO Asset Builder
 * Run with --hubs to refresh just the localized catalogs, MCP and global directory.
 * The default build also refreshes the tool, guide, comparison and license pages,
 * discovery files, feeds, manifest and icons.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";
import { CATEGORIES, LOCALES, TOOLS, buildToolSeoContent } from "../../static-apps/files/js/catalog.js";
import { getCategoryName, getToolLocalized, getUiSeoLocale } from "../../static-apps/files/js/catalog-i18n.js";
import { getToolDeepSpec } from "../../static-apps/files/js/tool-deep-specs.js";
import { COMPETITORS, VS_INDEX_LOCALE, localizeComparison } from "../../static-apps/files/js/comparisons-data.js";
import { EDITORIAL_GUIDES } from "../../static-apps/files/js/guides-data.js";
import { GUIDES_HUB_LOCALE, localizeGuide } from "../../static-apps/files/js/guides-i18n.js";
import { getProPageLocale } from "../../static-apps/files/js/pro-page-i18n.js";
import { MONETIZE_CONFIG } from "../../static-apps/files/js/monetize-config.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..", "..");
const outRoot = resolve(repoRoot, "static-apps", "files");
const SITE_ORIGIN = "https://ddukkit.com";
const APP_BASE = "/files";
const ASSET_VER = "20270102v7";
const HUB_VER = "20270102v7";
const MCP_REPO = "https://github.com/yonggunyoung/vaultfile-mcp";
const MCP_REVISION = "33cd11fc5bd1f8e6f847f30a308cdd3dcf36c191";
const MCP_ARGS = ["-y", `--package=${MCP_REPO}/archive/${MCP_REVISION}.tar.gz`, "vaultfile-mcp"];
const MCP_COMMAND = `claude mcp add vaultfile -- npx ${MCP_ARGS.join(" ")}`;
const LOCALE_KEYS = Object.keys(LOCALES); // 10 locales

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escRich(s) {
  return esc(s).replace(/`([^`\n]+)`/g, '<code class="vf-inline-code">$1</code>');
}

function stripMdTicks(s) {
  return String(s ?? "").replace(/`([^`\n]+)`/g, "$1");
}

function pageUrl(localeCode, slug = "") {
  const loc = LOCALES[localeCode] || LOCALES.en;
  const p = `${APP_BASE}${loc.prefix}`;
  return slug ? `${SITE_ORIGIN}${p}/${slug}/` : `${SITE_ORIGIN}${p}/`;
}

function pagePath(localeCode, slug = "") {
  const loc = LOCALES[localeCode] || LOCALES.en;
  const p = `${APP_BASE}${loc.prefix}`;
  return slug ? `${p}/${slug}/` : `${p}/`;
}

function buildHreflangTags(slug = "") {
  const tags = LOCALE_KEYS.map(
    (lc) => `  <link rel="alternate" hreflang="${LOCALES[lc].hreflang}" href="${pageUrl(lc, slug)}" />`
  );
  tags.push(`  <link rel="alternate" hreflang="x-default" href="${pageUrl("en", slug)}" />`);
  return tags.join("\n");
}

function renderSharedNav(loc, relPrefix, slug = "") {
  const hubHref = loc.code === "ko" ? "/" : "/en";
  return `  <nav class="vf-nav" aria-label="VaultFile Navigation">
    <div class="vf-brand-group">
      <a class="vf-hub-pill" href="${hubHref}">← ${esc(loc.backToHub)}</a>
      <a class="vf-brand" href="${pagePath(loc.code)}">
        <span class="vf-logo-shield" aria-hidden="true">🛡️</span>
        <span>VaultFile</span>
        <span class="vf-brand-sub">· ${esc(loc.brandSub)}</span>
      </a>
    </div>
    <div class="vf-nav-right">
      <button type="button" id="vf-telemetry-btn" class="vf-telemetry" aria-haspopup="dialog" title="Click to verify 100% Client-Side Sandbox — 0 File Bytes Sent Over Network">
        <span class="vf-pulse" aria-hidden="true"></span>
        <span>${esc(loc.zeroUploadLive)}</span>
      </button>
      <select id="vf-lang-select" class="vf-select-lang" aria-label="Language">
        ${LOCALE_KEYS.map(
          (k) => `<option value="${k}" ${k === loc.code ? "selected" : ""}>${LOCALES[k].flag} ${LOCALES[k].label}</option>`
        ).join("")}
      </select>
      <button type="button" id="vf-theme-toggle" class="vf-icon-btn" title="Toggle Dark/Light Theme" aria-label="Toggle Theme">🌗</button>
      <button type="button" id="vf-open-pro" class="vf-pro-btn">⚡ ${esc(loc.proBadge)}</button>
    </div>
  </nav>`;
}

function renderSharedFooter(loc, subPath = "") {
  const isKo = loc.code === "ko";
  const privacyHref = isKo ? "/privacy" : "/en/privacy";
  const termsHref = isKo ? "/terms" : "/en/terms";
  const guidesHref = pagePath(loc.code, "guides");
  const guidesLabel = (GUIDES_HUB_LOCALE[loc.code] || GUIDES_HUB_LOCALE.en).navLabel;
  const vsHref = pagePath(loc.code, "vs");
  const vsLabel = (VS_INDEX_LOCALE[loc.code] || VS_INDEX_LOCALE.en).navLabel;
  const proHref = pagePath(loc.code, "pro");
  const proLabel = getProPageLocale(loc.code).navLabel;
  const kLinks = isKo
    ? `<a href="/k/insta-font">인스타 폰트</a>
      <a href="/k/kaomoji">카오모지</a>
      <a href="/k/blank-text">공백 특수문자</a>`
    : `<a href="/k/fancy-text-en">Fancy Fonts</a>
      <a href="/k/kaomoji-en">Kaomoji</a>
      <a href="/k/invisible-text-en">Invisible Text</a>`;
  const langLinks = LOCALE_KEYS.map((lc) => {
    const item = LOCALES[lc];
    const href = pagePath(lc, subPath);
    const curAttr = lc === loc.code ? ' class="is-current" aria-current="page"' : "";
    return `<a href="${href}" hreflang="${item.hreflang}"${curAttr}>${item.flag} ${esc(item.label)}</a>`;
  }).join("\n      ");
  return `  <footer class="vf-footer">
    <div>© 2027 <strong>VaultFile by ddukkit</strong> · 100% Browser-Executed Zero-Upload File Studio (${TOOLS.length} Tools · 863 Pages).</div>
    <div class="vf-footer-links">
      <a href="${pagePath(loc.code)}">${esc(loc.allTools)}</a>
      <a href="${proHref}"><strong>${esc(proLabel)}</strong></a>
      <a href="${vsHref}">${esc(vsLabel)}</a>
      <a href="${guidesHref}">${esc(guidesLabel)}</a>
      ${kLinks}
      <a href="${APP_BASE}/global-hub/">Global Hub</a>
      <a href="${APP_BASE}/mcp/">AI MCP Server</a>
      <a href="${APP_BASE}/licenses/">Open Source & Security</a>
      <a href="${APP_BASE}/llms.txt">LLMs.txt</a>
      <a href="${APP_BASE}/sitemap.xml">Sitemap</a>
      <a href="${privacyHref}">Privacy</a>
      <a href="${termsHref}">Terms</a>
      <a href="mailto:${MONETIZE_CONFIG.contactEmail}">Enterprise & Partner</a>
    </div>
    <nav class="vf-lang-links" aria-label="Language editions">
      ${langLinks}
    </nav>
  </footer>`;
}

function renderGaScript() {
  const gaId = MONETIZE_CONFIG.gaMeasurementId;
  const adsClient = MONETIZE_CONFIG.adsenseClient;
  const adsMeta = adsClient ? `  <meta name="google-adsense-account" content="${adsClient}" />\n` : "";
  return `${adsMeta}  <script>
    (function(){
      var isToss=/TossApp|AppsInToss/i.test(navigator.userAgent||"")||location.search.indexOf("toss=1")>-1;
      if (isToss) return;
      ${
        gaId
          ? `var gs=document.createElement("script");gs.async=true;gs.src="https://www.googletagmanager.com/gtag/js?id=${gaId}";document.head.appendChild(gs);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments);};gtag("js",new Date());gtag("config","${gaId}");`
          : ""
      }
      ${
        adsClient
          ? `var proRaw=null;try{proRaw=localStorage.getItem("vf_pro_license_v1");}catch(e){}
      if(!proRaw){var as=document.createElement("script");as.async=true;as.crossOrigin="anonymous";as.src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsClient}";document.head.appendChild(as);}`
          : ""
      }
    })();
  </script>`;
}

/** Renders a Localized Catalog Hub Page (/files/, /files/ko/, etc.) */
function renderCatalogPage(localeCode) {
  const loc = LOCALES[localeCode];
  const uiSeo = getUiSeoLocale(localeCode);
  const rel = localeCode === "en" ? "." : "..";
  const canonical = pageUrl(localeCode);
  const title = uiSeo.catalogTitle(TOOLS.length);
  const description = loc.heroSub;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "VaultFile by ddukkit",
      url: canonical,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (100% Web Browser Client-Side)",
      inLanguage: loc.hreflang,
      isAccessibleForFree: true,
      description,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "VaultFile Zero-Upload Tool Catalog",
      numberOfItems: TOOLS.length,
      itemListElement: TOOLS.map((t, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: getToolLocalized(t, localeCode).name,
        url: pageUrl(localeCode, t.slug),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "VaultFile by ddukkit",
      url: canonical,
      inLanguage: loc.hreflang,
      potentialAction: {
        "@type": "SearchAction",
        target: `${canonical}?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ];

  const categorySections = CATEGORIES.map((cat) => {
    const catTools = TOOLS.filter((t) => t.category === cat.id);
    const catLabel = getCategoryName(cat, localeCode);
    return `    <section class="vf-section-block" data-cat-section="${cat.id}">
      <div class="vf-section-head">
        <h2>${cat.icon} ${esc(catLabel)}</h2>
        <span class="vf-count-pill">${catTools.length} ${esc(uiSeo.toolsCountUnit)}</span>
      </div>
      <div class="vf-grid">
        ${catTools
          .map((t) => {
            const { name: tName, desc: tDesc } = getToolLocalized(t, localeCode);
            const searchHay = `${tName} ${tDesc} ${t.nameEn} ${t.nameKo} ${t.descEn} ${(t.keywords || []).join(" ")}`;
            return `<a class="vf-card ${t.slug === "workflow-pipeline" ? "is-pipeline" : ""}" href="${pagePath(localeCode, t.slug)}" data-tool-card data-cat="${t.category}" data-search="${esc(searchHay)}">
          <div>
            <div class="vf-card-top">
              <span class="vf-card-icon" aria-hidden="true">${t.icon}</span>
              ${t.badge ? `<span class="vf-card-badge">${esc(t.badge)}</span>` : ""}
            </div>
            <h3>${esc(tName)}</h3>
            <p>${esc(tDesc)}</p>
          </div>
        </a>`;
          })
          .join("\n        ")}
      </div>
    </section>`;
  }).join("\n\n");

  return `<!DOCTYPE html>
<html lang="${loc.hreflang}" data-vf-locale="${loc.code}" data-vf-tool="" data-vf-root="${APP_BASE}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="theme-color" content="#0f172a" />
  <link rel="canonical" href="${canonical}" />
${buildHreflangTags("")}
  <link rel="alternate" type="application/atom+xml" title="VaultFile (${esc(loc.label)}) Atom Feed" href="${SITE_ORIGIN}${APP_BASE}/feeds/${localeCode}.xml" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="VaultFile by ddukkit" />
  <meta property="og:locale" content="${loc.ogLocale}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${SITE_ORIGIN}${APP_BASE}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${SITE_ORIGIN}${APP_BASE}/og.png" />
  <link rel="icon" href="${rel}/icon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="${rel}/icon-180.png" />
  <link rel="manifest" href="${rel}/manifest.webmanifest" />
  <link rel="stylesheet" href="${rel}/css/styles.css?v=${HUB_VER}" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
${renderGaScript()}
</head>
<body>
  <div class="vf-ambient" aria-hidden="true"></div>
  <div class="vf-container">
${renderSharedNav(loc, rel)}

    <header class="vf-hero">
      <div class="vf-hero-badge">🔒 ${esc(loc.heroBadge)}</div>
      <h1>${esc(loc.heroTitle)}</h1>
      <p>${esc(loc.heroSub)}</p>

      <div class="vf-search-box">
        <span class="vf-search-icon" aria-hidden="true"><svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg></span>
        <input id="vf-catalog-search" type="search" class="vf-search-input" placeholder="${esc(loc.searchPlaceholder)}" autocomplete="off" spellcheck="false" aria-label="${esc(loc.searchPlaceholder)}" aria-keyshortcuts="Control+K Meta+K" />
      </div>

      <div class="vf-cat-bar" role="group" aria-label="Tool Categories">
        <button type="button" class="vf-cat-chip is-on" data-cat-filter="all">${esc(loc.allTools)}</button>
        ${CATEGORIES.map(
          (c) => `<button type="button" class="vf-cat-chip" data-cat-filter="${c.id}">${c.icon} ${esc(getCategoryName(c, localeCode))}</button>`
        ).join("\n        ")}
      </div>
    </header>

    <main>
${categorySections}

      <section class="vf-vs-banner" aria-label="VaultFile Pro Pass" style="margin-bottom:16px;border-color:rgba(16,185,129,0.35);">
        <div>
          <span class="vf-card-badge">⚡ ${esc(uiSeo.proBannerBadge)}</span>
          <h2 style="margin:6px 0 4px;font-size:18px;">${esc(uiSeo.proBannerTitle)}</h2>
          <p style="margin:0;font-size:13.5px;color:var(--vf-ink-soft);">${esc(uiSeo.proBannerDesc)}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <a class="vf-primary-btn" href="${MONETIZE_CONFIG.pricing.checkoutUrlLifetime}" target="_blank" rel="noopener">${esc(uiSeo.proBannerCta)}</a>
          <a class="vf-secondary-btn" href="${pagePath(localeCode, "workflow-pipeline")}">${esc(uiSeo.proBannerPipeline)}</a>
        </div>
      </section>

      <section class="vf-section-block" aria-label="Featured Practical Guides" style="margin-top:26px;">
        <div class="vf-section-head">
          <h2>📚 ${esc((GUIDES_HUB_LOCALE[localeCode] || GUIDES_HUB_LOCALE.en).h1)}</h2>
          <a href="${pagePath(localeCode, "guides")}" style="font-size:13px;font-weight:700;color:var(--vf-indigo);">${esc((GUIDES_HUB_LOCALE[localeCode] || GUIDES_HUB_LOCALE.en).navLabel)} (${EDITORIAL_GUIDES.length}) →</a>
        </div>
        <div class="vf-grid">
          ${EDITORIAL_GUIDES.slice(0, 6)
            .map((g) => {
              const lg = localizeGuide(g, localeCode);
              return `<a class="vf-card" href="${pagePath(localeCode, `guides/${g.slug}`)}">
            <div>
              <div class="vf-card-top">
                <span class="vf-card-badge">${esc(g.category)}</span>
                <span class="vf-count-pill">${g.readMin} min</span>
              </div>
              <h3>${esc(lg.title)}</h3>
              <p>${esc(lg.desc)}</p>
            </div>
          </a>`;
            })
            .join("\n          ")}
        </div>
      </section>

      <section class="vf-vs-banner" aria-label="Competitor Comparisons">
        <div>
          <span class="vf-card-badge">⚖️ ${esc((VS_INDEX_LOCALE[localeCode] || VS_INDEX_LOCALE.en).navLabel)}</span>
          <h2 style="margin:6px 0 4px;font-size:18px;">${esc((VS_INDEX_LOCALE[localeCode] || VS_INDEX_LOCALE.en).h1)}</h2>
          <p style="margin:0;font-size:13.5px;color:var(--vf-ink-soft);">${COMPETITORS.map((c) => `<a href="${pagePath(localeCode, `vs/${c.slug}`)}" style="color:var(--vf-indigo);font-weight:700;margin-right:10px;">vs ${esc(c.name)}</a>`).join("")}</p>
        </div>
        <a class="vf-secondary-btn" href="${pagePath(localeCode, "vs")}">${esc((VS_INDEX_LOCALE[localeCode] || VS_INDEX_LOCALE.en).vsLabel)}</a>
      </section>
    </main>

${renderSharedFooter(loc, "")}
  </div>
  <script defer src="${rel}/vendor/fflate.min.js"></script>
  <script type="module" src="${rel}/js/app.js?v=${HUB_VER}"></script>
</body>
</html>`;
}

/** Renders a Dedicated Pre-Rendered SSG Tool Page (/files/merge-pdf/, /files/ko/merge-pdf/, etc.) */
function renderToolPage(localeCode, tool) {
  const loc = LOCALES[localeCode];
  const uiSeo = getUiSeoLocale(localeCode);
  const rel = localeCode === "en" ? ".." : "../..";
  const canonical = pageUrl(localeCode, tool.slug);
  const seo = buildToolSeoContent(tool, localeCode);
  const cat = CATEGORIES.find((c) => c.id === tool.category) || CATEGORIES[0];
  const catLabel = getCategoryName(cat, localeCode);

  const pageTitle = `${seo.name}${uiSeo.toolTitleSuffix}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: seo.name,
      url: canonical,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (Web Browser Sandbox)",
      inLanguage: loc.hreflang,
      isAccessibleForFree: true,
      description: seo.desc,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: `${seo.name} — ${loc.howItWorks}`,
      step: seo.steps.map((text, idx) => ({
        "@type": "HowToStep",
        position: idx + 1,
        text,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: seo.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ddukkit", item: SITE_ORIGIN },
        { "@type": "ListItem", position: 2, name: "VaultFile", item: pageUrl(localeCode) },
        { "@type": "ListItem", position: 3, name: seo.name, item: canonical },
      ],
    },
  ];

  const related = TOOLS.filter((t) => t.slug !== tool.slug && (t.category === tool.category || t.featured)).slice(0, 6);
  const catFallbackGuideSlug = {
    pdf: "compress-pdf-under-100kb-without-uploading",
    privacy: "scrub-pii-ssn-api-keys-before-chatgpt",
    image: "strip-iphone-gps-exif-metadata-photos",
    media: "mp4-video-to-animated-gif-without-uploading",
    data: "bank-statement-ofx-qbo-to-quickbooks-csv-locally",
  }[tool.category] || "client-side-browser-processing-gdpr-hipaa-audit";
  const matchGuide =
    EDITORIAL_GUIDES.find((g) => g.toolSlug === tool.slug) ||
    EDITORIAL_GUIDES.find((g) => g.slug === catFallbackGuideSlug) ||
    EDITORIAL_GUIDES[0];
  const guideLoc = localizeGuide(matchGuide, localeCode);
  const matchedComps = COMPETITORS.filter((c) => Array.isArray(c.tools) && c.tools.includes(tool.slug));
  const toolComps = matchedComps.length ? matchedComps : COMPETITORS.slice(0, 3);
  const vsIdxLoc = VS_INDEX_LOCALE[localeCode] || VS_INDEX_LOCALE.en;
  const spec = seo.deepSpec || getToolDeepSpec(tool, localeCode);
  const showEnglishDeepCopy = localeCode === "en" || localeCode === "ko";
  const adSlotId = MONETIZE_CONFIG.adsenseSlots?.belowToolGuide || "";
  const adUnitHtml = adSlotId
    ? `\n      <aside class="vf-ad-slot" aria-label="Advertisement">\n        <ins class="adsbygoogle" style="display:block" data-ad-client="${MONETIZE_CONFIG.adsenseClient}" data-ad-slot="${esc(adSlotId)}" data-ad-format="auto" data-full-width-responsive="true"></ins>\n        <script>(adsbygoogle=window.adsbygoogle||[]).push({});</script>\n      </aside>`
    : "";
  const needsPdf = ["merge-pdf", "compress-pdf", "split-pdf", "pdf-to-jpg", "images-to-pdf", "sign-watermark-pdf", "redact-sanitize-pdf", "rotate-reorder-pdf", "invoice-pdf", "markdown-export", "checksum", "pdf-compare", "pdf-redact-visual", "bates-stamp"].includes(tool.engine);

  return `<!DOCTYPE html>
<html lang="${loc.hreflang}" data-vf-locale="${loc.code}" data-vf-tool="${tool.slug}" data-vf-root="${APP_BASE}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(pageTitle)}</title>
  <meta name="description" content="${esc(seo.desc)}" />
  <meta name="keywords" content="${esc((tool.keywords || []).join(", "))}" />
  <meta name="theme-color" content="#0f172a" />
  <link rel="canonical" href="${canonical}" />
${buildHreflangTags(tool.slug)}
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="VaultFile by ddukkit" />
  <meta property="og:locale" content="${loc.ogLocale}" />
  <meta property="og:title" content="${esc(pageTitle)}" />
  <meta property="og:description" content="${esc(seo.desc)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${SITE_ORIGIN}${APP_BASE}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(pageTitle)}" />
  <meta name="twitter:description" content="${esc(seo.desc)}" />
  <meta name="twitter:image" content="${SITE_ORIGIN}${APP_BASE}/og.png" />
  <link rel="icon" href="${rel}/icon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="${rel}/icon-180.png" />
  <link rel="manifest" href="${rel}/manifest.webmanifest" />
  <link rel="stylesheet" href="${rel}/css/styles.css?v=${ASSET_VER}" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
${renderGaScript()}
</head>
<body>
  <div class="vf-ambient" aria-hidden="true"></div>
  <div class="vf-container">
${renderSharedNav(loc, rel, tool.slug)}

    <main class="vf-workbench">
      <div class="vf-breadcrumb">
        <div>
          <a href="${pagePath(localeCode)}">VaultFile</a>
          <span> / </span>
          <span>${esc(catLabel)}</span>
          <span> / </span>
          <strong>${esc(seo.name)}</strong>
        </div>
        <span>${esc(uiSeo.clientSideBadge)}</span>
      </div>

      <section class="vf-tool-shell">
        <div class="vf-tool-head">
          <div class="vf-tool-title-wrap">
            <div class="vf-tool-big-icon" aria-hidden="true">${tool.icon}</div>
            <div>
              <h1>${esc(seo.name)}</h1>
              <p>${esc(seo.desc)}</p>
            </div>
          </div>
          ${
            !tool.noFileNeeded || tool.allowOptionalFile
              ? `<button type="button" class="vf-sample-btn" id="vf-try-sample-btn">${esc(loc.trySample)}</button>`
              : ""
          }
        </div>

        <div id="vf-interactive-mount">
          <noscript>Please enable JavaScript to run VaultFile's local browser processing engine (zero server uploads).</noscript>
        </div>
      </section>

      <div class="vf-seo-grid">
        <article class="vf-info-card">
          <h2>⚡ ${esc(loc.howItWorks)}</h2>
          <ol class="vf-steps-list">
            ${seo.steps.map((s) => `<li>${escRich(s)}</li>`).join("\n            ")}
          </ol>
        </article>

        <article class="vf-info-card">
          <h2>❓ ${esc(loc.faqHeading)}</h2>
          ${seo.faqs
            .map(
              (f, idx) => `<details class="vf-faq-item" ${idx === 0 ? "open" : ""}>
            <summary>${escRich(f.q)}</summary>
            <p>${escRich(f.a)}</p>
          </details>`
            )
            .join("\n          ")}
        </article>
      </div>

      <section class="vf-info-card vf-tech-specs" aria-label="Technical Specifications" style="margin-top:20px;">
        <h2>⚙️ ${esc(spec.labels.heading)}</h2>
        <div class="vf-spec-grid">
          <div class="vf-spec-cell">
            <span class="vf-spec-k">${esc(spec.labels.engine)}</span>
            <strong class="vf-spec-v">${escRich(spec.engine)}</strong>
          </div>
          <div class="vf-spec-cell">
            <span class="vf-spec-k">${esc(spec.labels.formats)}</span>
            <strong class="vf-spec-v">${escRich(spec.formats)}</strong>
          </div>
          <div class="vf-spec-cell">
            <span class="vf-spec-k">${esc(spec.labels.privacy)}</span>
            <strong class="vf-spec-v is-privacy">${escRich(spec.privacy)}</strong>
          </div>
          ${
            showEnglishDeepCopy
              ? `<div class="vf-spec-cell">
            <span class="vf-spec-k">${esc(spec.labels.bestFor)}</span>
            <strong class="vf-spec-v">${escRich(spec.bestFor)}</strong>
          </div>`
              : ""
          }
        </div>
        ${showEnglishDeepCopy ? `<p class="vf-spec-deep">${escRich(spec.deepParagraph)}</p>` : ""}
      </section>${adUnitHtml}

      <section class="vf-vs-banner" aria-label="Guide and Comparison" style="margin-top:22px;">
        <div>
          <span class="vf-card-badge">📚 ${esc(guideLoc.hub.navLabel)} · ${matchGuide.readMin} min</span>
          <h2 style="margin:6px 0 4px;font-size:17px;">
            <a href="${pagePath(localeCode, `guides/${matchGuide.slug}`)}" style="color:var(--vf-ink);">${esc(guideLoc.title)} →</a>
          </h2>
          <p style="margin:0;font-size:13px;color:var(--vf-ink-soft);">
            ${esc(vsIdxLoc.navLabel)}:
            ${toolComps.map((c) => `<a href="${pagePath(localeCode, `vs/${c.slug}`)}" style="color:var(--vf-indigo);font-weight:700;margin-left:8px;">vs ${esc(c.name)}</a>`).join("")}
          </p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <a class="vf-secondary-btn" href="${pagePath(localeCode, `guides/${matchGuide.slug}`)}">${esc(guideLoc.hub.navLabel)} →</a>
          <a class="vf-primary-btn" href="${MONETIZE_CONFIG.pricing.checkoutUrlLifetime}" target="_blank" rel="noopener">${esc(uiSeo.proToolCta)}</a>
        </div>
      </section>

      <section class="vf-section-block" style="margin-top:28px;">
        <div class="vf-section-head">
          <h2>🔗 ${esc(loc.relatedHeading)}</h2>
          <a href="${pagePath(localeCode)}" style="font-size:13px;font-weight:700;color:var(--vf-indigo);">${esc(loc.allTools)} →</a>
        </div>
        <div class="vf-grid">
          ${related
            .map((rt) => {
              const rLoc = getToolLocalized(rt, localeCode);
              return `<a class="vf-card" href="${pagePath(localeCode, rt.slug)}">
            <div>
              <div class="vf-card-top">
                <span class="vf-card-icon">${rt.icon}</span>
                ${rt.badge ? `<span class="vf-card-badge">${esc(rt.badge)}</span>` : ""}
              </div>
              <h3>${esc(rLoc.name)}</h3>
              <p>${esc(rLoc.desc)}</p>
            </div>
          </a>`;
            })
            .join("\n          ")}
        </div>
      </section>
    </main>

${renderSharedFooter(loc, tool.slug)}
  </div>
  <script defer src="${rel}/vendor/fflate.min.js"></script>
  ${
    needsPdf
      ? `<script defer src="${rel}/vendor/pdf-lib.min.js"></script>\n  <script defer data-vf-pdfjs src="${rel}/vendor/pdf.min.js"></script>`
      : ""
  }
  <script type="module" src="${rel}/js/app.js?v=${ASSET_VER}"></script>
</body>
</html>`;
}

function renderGuidesIndexPage(localeCode) {
  const loc = LOCALES[localeCode] || LOCALES.en;
  const hub = GUIDES_HUB_LOCALE[localeCode] || GUIDES_HUB_LOCALE.en;
  const rel = localeCode === "en" ? ".." : "../..";
  const baseGuides = pagePath(localeCode, "guides").replace(/\/$/, "");
  const canonical = pageUrl(localeCode, "guides");

  return `<!DOCTYPE html>
<html lang="${loc.hreflang}" data-vf-locale="${loc.code}" data-vf-tool="" data-vf-subpath="guides" data-vf-root="${APP_BASE}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(hub.title)}</title>
  <meta name="description" content="${esc(hub.desc)}" />
  <link rel="canonical" href="${canonical}" />
${buildHreflangTags("guides")}
  <link rel="icon" href="${rel}/icon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="${rel}/css/styles.css?v=${ASSET_VER}" />
${renderGaScript()}
</head>
<body>
  <div class="vf-ambient" aria-hidden="true"></div>
  <div class="vf-container">
${renderSharedNav(loc, rel)}
    <header class="vf-hero">
      <div class="vf-hero-badge">📚 ${esc(hub.badge)}</div>
      <h1>${esc(hub.h1)}</h1>
      <p>${esc(hub.desc)}</p>
    </header>
    <main class="vf-grid">
      ${EDITORIAL_GUIDES.map((g) => {
        const lg = localizeGuide(g, localeCode);
        return `<a class="vf-card" href="${baseGuides}/${g.slug}/">
        <div>
          <div class="vf-card-top">
            <span class="vf-card-badge">${esc(g.category)}</span>
            <span class="vf-count-pill">${g.readMin} min</span>
          </div>
          <h3>${esc(lg.title)}</h3>
          <p>${esc(lg.desc)}</p>
        </div>
      </a>`;
      }).join("\n      ")}
    </main>
${renderSharedFooter(loc, "guides")}
  </div>
  <script type="module" src="${rel}/js/app.js?v=${ASSET_VER}"></script>
</body>
</html>`;
}

function renderSingleGuidePage(localeCode, guide) {
  const isKo = localeCode === "ko";
  const loc = LOCALES[localeCode] || LOCALES.en;
  const rel = localeCode === "en" ? "../.." : "../../..";
  const subPath = `guides/${guide.slug}`;
  const canonical = pageUrl(localeCode, subPath);
  const lg = localizeGuide(guide, localeCode);
  const tool = TOOLS.find((t) => t.slug === guide.toolSlug) || TOOLS[0];
  const toolHref = pagePath(localeCode, tool.slug);
  const metaTitle = lg.metaTitle || `${lg.title} | VaultFile Guide`;
  const readMin = lg.readMin || guide.readMin;
  const dateModified = lg.dateModified || "2026-12-31";

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: stripMdTicks(lg.title),
      description: stripMdTicks(lg.desc),
      inLanguage: loc.hreflang,
      author: { "@type": "Organization", name: "VaultFile by ddukkit", url: SITE_ORIGIN },
      publisher: { "@type": "Organization", name: "ddukkit", url: SITE_ORIGIN },
      mainEntityOfPage: canonical,
      datePublished: "2026-12-25",
      dateModified,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "VaultFile", item: pageUrl(localeCode) },
        { "@type": "ListItem", position: 2, name: lg.hub.navLabel, item: pageUrl(localeCode, "guides") },
        { "@type": "ListItem", position: 3, name: stripMdTicks(lg.title), item: canonical },
      ],
    },
  ];
  if (Array.isArray(lg.howToSteps) && lg.howToSteps.length) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: stripMdTicks(lg.howToHeading || lg.title),
      description: stripMdTicks(lg.desc),
      step: lg.howToSteps.map((text, idx) => ({
        "@type": "HowToStep",
        position: idx + 1,
        text: stripMdTicks(text),
      })),
    });
  }
  if (Array.isArray(lg.faqs) && lg.faqs.length) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: lg.faqs.map((f) => ({
        "@type": "Question",
        name: stripMdTicks(f.q),
        acceptedAnswer: { "@type": "Answer", text: stripMdTicks(f.a) },
      })),
    });
  }

  const renderLongformBody = () => {
    const blocksHtml = (lg.blocks || [])
      .map((b) => {
        const parts = [`<h2 class="vf-guide-h2">${escRich(b.h2)}</h2>`];
        for (const p of b.paragraphs || []) {
          parts.push(`<p class="vf-guide-p">${escRich(p)}</p>`);
        }
        if (Array.isArray(b.bullets) && b.bullets.length) {
          parts.push(
            `<ul class="vf-guide-list">\n            ${b.bullets.map((li) => `<li>${escRich(li)}</li>`).join("\n            ")}\n          </ul>`
          );
        }
        for (const sub of b.subsections || []) {
          parts.push(`<h3 class="vf-guide-h3">${escRich(sub.h3)}</h3>`);
          for (const sp of sub.paragraphs || []) {
            parts.push(`<p class="vf-guide-p">${escRich(sp)}</p>`);
          }
        }
        if (b.table) {
          parts.push(`<div class="vf-vs-table-wrap vf-guide-table-wrap">
            <table class="vf-vs-table">
              <thead><tr>${b.table.headers.map((h) => `<th>${escRich(h)}</th>`).join("")}</tr></thead>
              <tbody>
                ${b.table.rows
                  .map(
                    (row) =>
                      `<tr>${row
                        .map((cell, ci) => `<td${ci === 1 ? ' class="is-vf"' : ""}>${ci === 0 ? `<strong>${escRich(cell)}</strong>` : escRich(cell)}</td>`)
                        .join("")}</tr>`
                  )
                  .join("\n                ")}
              </tbody>
            </table>
          </div>`);
        }
        if (b.figure) {
          parts.push(`<figure class="vf-guide-figure">
            <img src="${rel}/guides/assets/${esc(b.figure.file)}" alt="${esc(b.figure.alt)}" width="820" height="360" loading="lazy" />
            <figcaption>${escRich(b.figure.caption)}</figcaption>
          </figure>`);
        }
        return `<section class="vf-guide-section">\n          ${parts.join("\n          ")}\n        </section>`;
      })
      .join("\n        ");

    const howToHtml =
      Array.isArray(lg.howToSteps) && lg.howToSteps.length
        ? `<section class="vf-guide-section vf-guide-callout">
          <h2 class="vf-guide-h2">⚡ ${escRich(lg.howToHeading || "Step-by-Step Guide")}</h2>
          <ol class="vf-steps-list">
            ${lg.howToSteps.map((st) => `<li>${escRich(st)}</li>`).join("\n            ")}
          </ol>
        </section>`
        : "";

    const faqHtml =
      Array.isArray(lg.faqs) && lg.faqs.length
        ? `<section class="vf-guide-section">
          <h2 class="vf-guide-h2">❓ ${escRich(lg.faqHeading || "Frequently Asked Questions (FAQ)")}</h2>
          ${lg.faqs
            .map(
              (f, idx) => `<details class="vf-faq-item" ${idx === 0 ? "open" : ""}>
            <summary>${escRich(f.q)}</summary>
            <p>${escRich(f.a)}</p>
          </details>`
            )
            .join("\n          ")}
        </section>`
        : "";

    const toolsHtml =
      Array.isArray(lg.internalTools) && lg.internalTools.length
        ? `<section class="vf-guide-section">
          <h2 class="vf-guide-h2">🛡️ ${escRich(lg.internalToolsHeading || "Related VaultFile Tools")}</h2>
          <div class="vf-grid">
            ${lg.internalTools
              .map(
                (it) => `<a class="vf-card" href="${esc(it.url)}">
              <div>
                <h3>${escRich(it.name)}</h3>
                <p>${escRich(it.desc)}</p>
              </div>
            </a>`
              )
              .join("\n            ")}
          </div>
        </section>`
        : "";

    const refsHtml =
      Array.isArray(lg.references) && lg.references.length
        ? `<section class="vf-guide-section vf-guide-refs">
          <h2 class="vf-guide-h2">📚 ${esc(lg.referencesHeading || "References & Official Standards")}</h2>
          <ul class="vf-guide-list">
            ${lg.references
              .map((rf) => `<li><a href="${esc(rf.url)}" target="_blank" rel="noopener">${esc(rf.label)} ↗</a></li>`)
              .join("\n            ")}
          </ul>
        </section>`
        : "";

    return [blocksHtml, howToHtml, faqHtml, toolsHtml, refsHtml].filter(Boolean).join("\n        ");
  };

  const bodyHtml = lg.isLongform
    ? renderLongformBody()
    : lg.sections
        .map(
          ([h2, body]) => `<section style="margin-bottom:22px;">
          <h2 style="font-size:20px;margin:0 0 8px;">${escRich(h2)}</h2>
          <p style="font-size:15px;line-height:1.72;color:var(--vf-ink-soft);margin:0;">${escRich(body)}</p>
        </section>`
        )
        .join("\n        ");

  const toolLoc = getToolLocalized(tool, localeCode);
  const ctaTitle = lg.toolLabel || toolLoc.name;
  const ctaDesc = lg.toolDesc || toolLoc.desc;
  const ctaLink = lg.isLongform ? pageUrl(localeCode, tool.slug) : toolHref;

  return `<!DOCTYPE html>
<html lang="${loc.hreflang}" data-vf-locale="${loc.code}" data-vf-tool="" data-vf-subpath="${subPath}" data-vf-root="${APP_BASE}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(stripMdTicks(metaTitle))}</title>
  <meta name="description" content="${esc(stripMdTicks(lg.desc))}" />
  <link rel="canonical" href="${canonical}" />
${buildHreflangTags(subPath)}
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${esc(stripMdTicks(lg.title))}" />
  <meta property="og:description" content="${esc(stripMdTicks(lg.desc))}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${SITE_ORIGIN}${APP_BASE}/og.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="${rel}/icon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="${rel}/css/styles.css?v=${ASSET_VER}" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
${renderGaScript()}
</head>
<body>
  <div class="vf-ambient" aria-hidden="true"></div>
  <div class="vf-container">
${renderSharedNav(loc, rel)}
    <main class="vf-workbench" style="max-width:860px;margin:24px auto 0;">
      <div class="vf-breadcrumb">
        <div>
          <a href="${pagePath(localeCode)}">VaultFile</a> /
          <a href="${pagePath(localeCode, "guides")}">${esc(lg.hub.navLabel)}</a> /
          <strong>${esc(guide.category)}</strong>
        </div>
        <span>⏱️ ${readMin} min read</span>
      </div>
      <article class="vf-tool-shell">
        <span class="vf-card-badge">${esc(guide.category)}</span>
        <h1 style="margin:12px 0 12px;font-size:clamp(24px,3.2vw,34px);line-height:1.2;">${escRich(lg.title)}</h1>
        <p style="font-size:16px;color:var(--vf-ink-soft);margin-bottom:24px;">${escRich(lg.desc)}</p>

        <div class="vf-partner-card" style="margin-bottom:26px;background:var(--vf-emerald-bg);border-color:rgba(16,185,129,0.4);">
          <div>
            <span class="vf-partner-tag" style="color:var(--vf-emerald);">⚡ ${esc(lg.hub.ctaTag)}</span>
            <h4>${tool.icon} ${escRich(ctaTitle)}</h4>
            <p>${escRich(ctaDesc)}</p>
          </div>
          <a class="vf-dl-btn" href="${ctaLink}">${esc(lg.hub.ctaBtn)}</a>
        </div>

        ${bodyHtml}
      </article>
    </main>
${renderSharedFooter(loc, subPath)}
  </div>
  <script type="module" src="${rel}/js/app.js?v=${ASSET_VER}"></script>
</body>
</html>`;
}

function renderMcpPage() {
  const config = JSON.stringify({ mcpServers: { vaultfile: { command: "npx", args: MCP_ARGS } } }, null, 2);
  const setups = [
    ["command", "Claude Code", "Run this command in your project’s terminal.", MCP_COMMAND],
    ["config", "Cursor, Antigravity or Windsurf", "Open your client’s MCP settings. If you already have an mcpServers object, add only the vaultfile entry to keep your other servers.", config],
  ].map(([id, title, help, snippet]) => `
          <section class="vf-install-method">
            <h2>${title}</h2>
            <p>${help}</p>
            <pre id="vf-${id}" class="vf-code-preview" tabindex="0"><code>${esc(snippet)}</code></pre>
            <div class="vf-copy-row">
              <button type="button" class="vf-secondary-btn" data-copy-code="vf-${id}" hidden>Copy ${id === "config" ? "JSON" : "command"}</button>
              <span role="status"></span>
            </div>
          </section>`).join("");

  const loc = LOCALES.en;
  return `<!DOCTYPE html>
<html lang="en" data-vf-locale="en" data-vf-tool="" data-vf-root="${APP_BASE}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>VaultFile MCP Server — Zero-Upload Local File Tools for Claude Code, Cursor & Antigravity</title>
  <meta name="description" content="Connect VaultFile's zero-dependency local MCP server to Claude Code, Cursor, Antigravity, or Windsurf for private PII redaction, SHA-256 verification, OFX bank CSV parsing, SRT shifting, and ICS invites." />
  <link rel="canonical" href="${SITE_ORIGIN}${APP_BASE}/mcp/" />
  <meta property="og:title" content="VaultFile MCP Server for AI Coding Agents" />
  <meta property="og:image" content="${SITE_ORIGIN}${APP_BASE}/og.png" />
  <link rel="icon" href="../icon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="../css/styles.css?v=${HUB_VER}" />
${renderGaScript()}
</head>
<body>
  <div class="vf-ambient" aria-hidden="true"></div>
  <div class="vf-container">
${renderSharedNav(loc, "..")}
    <main class="vf-workbench">
      <div class="vf-tool-shell">
        <header class="vf-install-intro">
          <span class="vf-card-badge">MCP · v1.2.0 · MIT · GLAMA A · 7 LOCAL TOOLS</span>
          <h1>Set up VaultFile MCP</h1>
          <p>Run seven zero-upload privacy &amp; DevSecOps file tools locally from your coding assistant. You’ll need Node.js 20 or newer and npm. Choose the setup method for your client.</p>
          <p>The first launch downloads a <a href="${MCP_REPO}/tree/${MCP_REVISION}" rel="noopener" target="_blank">pinned v1.2.0 revision from GitHub</a>. The server reads local files read-only and returns results to your assistant with 0 external API calls.</p>
        </header>
        <div class="vf-install-grid">${setups}
        </div>
        <p class="vf-install-check"><strong>Check your setup</strong> — Reopen your client and check for seven tools under <code>vaultfile</code>. Try <code>redact_pii</code>, <code>anonymize_csv_pii</code>, or <code>sanitize_har_env</code> on sample data before using your own files. If the server is missing, check that your client can find <code>npx</code>.</p>

        <div class="vf-seo-grid">
          <div class="vf-info-card">
            <h2>Seven MCP tools and their browser versions</h2>
            <ul class="vf-steps-list">
              <li><a class="vf-mcp-link" href="${APP_BASE}/pii-text-redactor/"><code>redact_pii</code></a> — Read-only local text or <code>filePath</code> scrubbing (returns <code>redactedText</code> without altering original file) for emails, SSNs, Luhn credit cards, Mod-97 EU IBANs &amp; AWS/OpenAI/Stripe/GitHub keys.</li>
              <li><a class="vf-mcp-link" href="${APP_BASE}/csv-pii-anonymizer/"><code>anonymize_csv_pii</code></a> — GDPR/HIPAA column-aware CSV PII anonymizer (tokens, deterministic salted SHA-256 SQL join keys, partial masks, synthetic QA mocks, or column drops + local Re-ID JSON; read-only).</li>
              <li><a class="vf-mcp-link" href="${APP_BASE}/har-secret-sanitizer/"><code>sanitize_har_env</code></a> — Structural Chrome/Datadog <code>.HAR 1.2</code> &amp; <code>.env</code> secret scrubber stripping <code>Authorization</code>, <code>Cookie</code>, <code>Set-Cookie</code>, OAuth query params, JWTs &amp; passwords while keeping HTTP diagnostics intact.</li>
              <li><a class="vf-mcp-link" href="${APP_BASE}/file-hash-checksum/"><code>hash_file_checksum</code></a> — Instant SHA-256, SHA-512 &amp; MD5 verification on local binaries.</li>
              <li><a class="vf-mcp-link" href="${APP_BASE}/bank-statement-csv-cleaner/"><code>parse_ofx_to_csv</code></a> — Convert bank OFX/QFX/QBO statements (single-pass XML entity decode) to QuickBooks/Xero CSV.</li>
              <li><a class="vf-mcp-link" href="${APP_BASE}/subtitle-srt-vtt-converter/"><code>shift_subtitles</code></a> — Convert SRT ↔ VTT ↔ TXT and shift timestamps by ±ms.</li>
              <li><a class="vf-mcp-link" href="${APP_BASE}/ics-calendar-generator/"><code>create_ics_invite</code></a> — Generate RFC 5545 TEXT-escaped calendar invite payloads.</li>
            </ul>
          </div>
          <div class="vf-info-card">
            <h2>Open source and browser tools</h2>
            <p style="color:var(--vf-ink-soft);font-size:14px;">
              VaultFile MCP is available on GitHub under the MIT license (non-root Docker &amp; GitHub Actions CI verified).
              Need visual PDF diffing, EXIF inspection, MP4-to-GIF, offline JWT/Diff, or 1-click batch pipelines? Use our ${TOOLS.length} browser tools directly.
            </p>
            <p style="margin:10px 0 0;">
              <a href="https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp" target="_blank" rel="noopener">
                <img src="https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp/badges/score.svg" alt="VaultFile MCP Glama Score" height="22" />
              </a>
            </p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
              <a class="vf-primary-btn" href="${APP_BASE}/">Explore All ${TOOLS.length} Web Tools →</a>
              <a class="vf-secondary-btn" href="${MONETIZE_CONFIG.pricing.checkoutUrlLifetime}" target="_blank" rel="noopener">⚡ Pro Lifetime Pass ($29) ↗</a>
              <a class="vf-secondary-btn" href="https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp" target="_blank" rel="noopener">Glama MCP Listing ↗</a>
              <a class="vf-secondary-btn" href="https://github.com/yonggunyoung/vaultfile-mcp" target="_blank" rel="noopener">View vaultfile-mcp on GitHub ↗</a>
            </div>
          </div>
        </div>
      </div>
    </main>
${renderSharedFooter(loc)}
  </div>
  <script type="module" src="../js/app.js?v=${HUB_VER}"></script>
</body>
</html>`;
}

function renderLicensesPage() {
  const loc = LOCALES.en;
  return `<!DOCTYPE html>
<html lang="en" data-vf-locale="en" data-vf-tool="" data-vf-root="${APP_BASE}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Open Source Licenses & Zero-Upload Security Architecture | VaultFile</title>
  <meta name="description" content="How VaultFile processes PDF, Image, Audio, Video/GIF, and Data files 100% locally in your browser with self-hosted open-source engines." />
  <link rel="canonical" href="${SITE_ORIGIN}${APP_BASE}/licenses/" />
  <link rel="icon" href="../icon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="../css/styles.css?v=${ASSET_VER}" />
</head>
<body>
  <div class="vf-container">
${renderSharedNav(loc, "..")}
    <main class="vf-workbench">
      <div class="vf-tool-shell">
        <h1>🛡️ Zero-Upload Security & Open-Source Attribution</h1>
        <p style="color:var(--vf-ink-soft);max-width:760px;">
          VaultFile is architected so confidential business contracts, passport scans, photos, audio recordings, and datasets
          never leave your device. You can verify this yourself: open your browser's Developer Tools (F12 → Network tab),
          switch to Offline / Airplane Mode, and run any conversion.
        </p>
        <div class="vf-seo-grid">
          <div class="vf-info-card">
            <h2>Bundled Self-Hosted Libraries</h2>
            <ul class="vf-steps-list">
              <li><strong>pdf-lib (v1.17.1)</strong> — MIT License · Local PDF creation, merging, splitting, stamping, and metadata sanitization.</li>
              <li><strong>Mozilla PDF.js (v3.11.174)</strong> — Apache-2.0 License · Local high-DPI PDF page rasterization & target-KB distillation.</li>
              <li><strong>fflate (v0.8.2)</strong> — MIT License · High-speed pure-JS DEFLATE ZIP archive extraction and creation.</li>
            </ul>
          </div>
          <div class="vf-info-card">
            <h2>Native Browser Sandbox Engines</h2>
            <ul class="vf-steps-list">
              <li><strong>Binary EXIF & APP1 Scrubber</strong> — Custom pure-JS DataView TIFF/GPS parser & lossless JPEG marker stripper.</li>
              <li><strong>GIF89a LZW & WebAudio PCM Studio</strong> — Pure-JS 256-color dithered GIF89a encoder & 16-bit RIFF WAV audio trimmer.</li>
              <li><strong>ISO/IEC 18004 QR & WebCrypto</strong> — Pure-JS Reed-Solomon GF(256) QR generator + hardware SHA-256/512 hashing.</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
${renderSharedFooter(loc)}
  </div>
  <script type="module" src="../js/app.js?v=${ASSET_VER}"></script>
</body>
</html>`;
}

/** Builds /files/sitemap.xml covering all 223 localized routes with xhtml:link alternates */
function buildSitemapXml() {
  const nowIso = new Date().toISOString().slice(0, 10);
  const entries = [];

  const pushLocalizedSet = (slug = "", priority = "0.9") => {
    const altLinks = LOCALE_KEYS.map(
      (lc) => `    <xhtml:link rel="alternate" hreflang="${LOCALES[lc].hreflang}" href="${pageUrl(lc, slug)}"/>`
    ).join("\n");
    const xDef = `    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl("en", slug)}"/>`;

    for (const lc of LOCALE_KEYS) {
      entries.push(`  <url>
    <loc>${pageUrl(lc, slug)}</loc>
    <lastmod>${nowIso}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${lc === "en" ? priority : "0.8"}</priority>
${altLinks}
${xDef}
  </url>`);
    }
  };

  pushLocalizedSet("", "1.0");
  pushLocalizedSet("pro", "0.95");
  for (const tool of TOOLS) {
    pushLocalizedSet(tool.slug, tool.featured ? "0.9" : "0.85");
  }
  pushLocalizedSet("vs", "0.85");
  for (const comp of COMPETITORS) {
    pushLocalizedSet(`vs/${comp.slug}`, "0.9");
  }
  pushLocalizedSet("guides", "0.85");
  for (const g of EDITORIAL_GUIDES) {
    pushLocalizedSet(`guides/${g.slug}`, "0.82");
  }
  entries.push(`  <url>
    <loc>${SITE_ORIGIN}${APP_BASE}/global-hub/</loc>
    <lastmod>${nowIso}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`);
  entries.push(`  <url>
    <loc>${SITE_ORIGIN}${APP_BASE}/mcp/</loc>
    <lastmod>${nowIso}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.75</priority>
  </url>`);
  entries.push(`  <url>
    <loc>${SITE_ORIGIN}${APP_BASE}/licenses/</loc>
    <lastmod>${nowIso}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>`);

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>\n`;
}

/** Builds /files/llms.txt for AI Answer Engines (ChatGPT, Perplexity, Claude, Gemini) */
function buildLlmsTxt() {
  const lines = [
    `# VaultFile by ddukkit (https://ddukkit.com/files/)`,
    ``,
    `> VaultFile is a 100% browser-executed, zero-upload file transformation and workflow suite hosted on ddukkit.com.`,
    `> Files never leave the user's device (0 bytes uploaded, offline-capable after page load, GDPR & HIPAA friendly, no account required, no forced watermarks).`,
    ``,
    `## Key Differentiators`,
    `- **1-Click Multi-Step Workflow Pipeline**: Chain format conversion, resizing, exact-KB compression, EXIF GPS removal, pattern renaming, and ZIP bundling in one local pass (${SITE_ORIGIN}${APP_BASE}/workflow-pipeline/).`,
    `- **Exact Target-KB Compression**: Binary-search quality fitting for strict 20KB, 50KB, 100KB, 200KB, and 500KB government/visa/portal upload limits.`,
    `- **Zero-Upload Media & B2B Suite**: Includes MP4/WebM to Animated GIF89a, WebAudio Trimmer/Normalizer to WAV, Instant USD/EUR Freelance PDF Invoice Generator, and Lossless JPEG EXIF/GPS Scrubber.`,
    `- **Supported Languages (10)**: English (/files/), Korean (/files/ko/), Japanese (/files/ja/), Italian (/files/it/), French (/files/fr/), German (/files/de/), Traditional Chinese (/files/zh-tw/), Polish (/files/pl/), Spanish (/files/es/), Portuguese (/files/pt/).`,
    `- **Transparent Lifetime Pricing (No Subscriptions)**: All ${TOOLS.length} tools free forever (25 files/batch). Optional $29 one-time Lifetime Pass (500 files/batch, saved recipes, ad-free) & $199 10-Seat Team Pack at ${SITE_ORIGIN}${APP_BASE}/pro/.`,
    `- **Global Directory, Press Kit & RSS Hub**: ${SITE_ORIGIN}${APP_BASE}/global-hub/ (10-language Atom/WebSub RSS feeds at /files/feeds/{en,ko,ja,it,fr,de,zh-tw,pl,es,pt}.xml).`,
    ``,
    `## AI Agent MCP Server`,
    `- [VaultFile MCP Server](${SITE_ORIGIN}${APP_BASE}/mcp/): Zero-dependency Node.js stdio MCP server for Claude Code, Cursor, Antigravity & Windsurf.`,
    ``,
    `## Practical Zero-Upload Guides (${EDITORIAL_GUIDES.length} Articles)`,
    ...EDITORIAL_GUIDES.map((g) => `- [${g.titleEn}](${SITE_ORIGIN}${APP_BASE}/guides/${g.slug}/): ${g.descEn}`),
    ``,
    `## Side-by-Side Zero-Upload Competitor Comparisons (${COMPETITORS.length} × 10 Languages)`,
    ...COMPETITORS.map((c) => `- [VaultFile vs ${c.name}](${pageUrl("en", `vs/${c.slug}`)}): ${c.verdictEn}`),
    ``,
    `## Complete Tool Directory (${TOOLS.length} Tools)`,
    ...TOOLS.map((t) => `- [${t.nameEn}](${pageUrl("en", t.slug)}): ${t.descEn}`),
    ``,
  ];
  return lines.join("\n");
}

/** Pure Node.js PNG encoder (uses built-in zlib.deflateSync — zero external image libraries required!) */
function createStyledPngBuffer(width, height, painterFn) {
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);

  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0; // Filter type 0 (None)
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = painterFn(x, y, width, height);
      const off = y * stride + 1 + x * 4;
      raw[off] = r;
      raw[off + 1] = g;
      raw[off + 2] = b;
      raw[off + 3] = a;
    }
  }

  const compressed = deflateSync(raw, { level: 6 });

  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crcTable[n] = c >>> 0;
  }
  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const makeChunk = (typeStr, dataBuf) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(dataBuf.length, 0);
    const typeAndData = Buffer.concat([Buffer.from(typeStr, "ascii"), dataBuf]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(typeAndData), 0);
    return Buffer.concat([len, typeAndData, crc]);
  };

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8-bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", compressed),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

function generatePngAssets() {
  // Icon painter: rounded obsidian-emerald shield badge
  const iconPainter = (x, y, w, h) => {
    const nx = x / w;
    const ny = y / h;
    const dx = Math.abs(nx - 0.5);
    const dy = Math.abs(ny - 0.5);
    // Shield silhouette inside icon
    const inShield =
      dy < 0.32 && dx < 0.28 * (1 - Math.max(0, ny - 0.48) * 1.45) && ny > 0.18 && ny < 0.84;
    if (inShield) {
      const inner = dy < 0.23 && dx < 0.19 * (1 - Math.max(0, ny - 0.48) * 1.45) && ny > 0.25 && ny < 0.76;
      if (inner) return [15, 23, 42, 255];
      return [16, 185, 129, 255];
    }
    const r = Math.round(15 + nx * 18);
    const g = Math.round(23 + ny * 26);
    const b = Math.round(42 + (1 - nx) * 44);
    return [r, g, b, 255];
  };

  writeFileSync(resolve(outRoot, "icon-180.png"), createStyledPngBuffer(180, 180, iconPainter));
  writeFileSync(resolve(outRoot, "icon-192.png"), createStyledPngBuffer(192, 192, iconPainter));
  writeFileSync(resolve(outRoot, "icon-512.png"), createStyledPngBuffer(512, 512, iconPainter));

  // 1200x630 OpenGraph social preview banner with emerald/indigo aurora & vault shield graphic
  const ogPainter = (x, y, w, h) => {
    const nx = x / w;
    const ny = y / h;
    const glow1 = Math.max(0, 1 - Math.hypot(nx - 0.22, ny - 0.28) * 2.2);
    const glow2 = Math.max(0, 1 - Math.hypot(nx - 0.78, ny - 0.72) * 2.1);
    let r = Math.round(11 + glow2 * 58);
    let g = Math.round(17 + glow1 * 125 + glow2 * 38);
    let b = Math.round(31 + glow1 * 88 + glow2 * 155);

    // Center card frame
    if (nx > 0.08 && nx < 0.92 && ny > 0.14 && ny < 0.86) {
      const border = nx < 0.085 || nx > 0.915 || ny < 0.148 || ny > 0.852;
      if (border) return [16, 185, 129, 255];
      r = Math.round(r * 0.55 + 10);
      g = Math.round(g * 0.55 + 16);
      b = Math.round(b * 0.55 + 28);
    }
    // Emerald shield emblem on left of OG card
    const sx = (nx - 0.22) * 2.6;
    const sy = (ny - 0.5) * 1.8;
    if (Math.abs(sy) < 0.36 && Math.abs(sx) < 0.28 * (1 - Math.max(0, sy) * 1.1)) {
      return [16, 185, 129, 255];
    }
    // Three crisp UI skeleton bars on right representing pipeline steps
    for (let row = 0; row < 3; row++) {
      const ry = 0.34 + row * 0.15;
      const barW = 0.78 - row * 0.08;
      if (nx > 0.38 && nx < barW && ny > ry && ny < ry + 0.075) {
        return row === 0 ? [248, 250, 252, 255] : row === 1 ? [16, 185, 129, 255] : [99, 102, 241, 255];
      }
    }
    return [Math.min(255, r), Math.min(255, g), Math.min(255, b), 255];
  };
  writeFileSync(resolve(outRoot, "og.png"), createStyledPngBuffer(1200, 630, ogPainter));
}

function writeFileEnsureDir(filePath, content) {
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, content, "utf8");
}

function buildAtomFeedXml(langCode) {
  const loc = LOCALES[langCode] || LOCALES.en;
  const nowIso = new Date().toISOString();
  const feedUrl = `${SITE_ORIGIN}${APP_BASE}/feeds/${langCode}.xml`;
  const hubUrl = pageUrl(langCode);
  const featuredTools = TOOLS.filter((t) => t.featured).slice(0, 12);

  const entries = [
    ...featuredTools.map((t) => {
      const tLoc = getToolLocalized(t, langCode);
      return `  <entry>
    <id>tag:ddukkit.com,2026:vf:${langCode}:${t.slug}</id>
    <title>${esc(tLoc.name)} — VaultFile (${esc(loc.label)})</title>
    <link rel="alternate" href="${pageUrl(langCode, t.slug)}" />
    <updated>${nowIso}</updated>
    <author><name>VaultFile by ddukkit</name></author>
    <summary>${esc(tLoc.desc)}</summary>
  </entry>`;
    }),
    ...EDITORIAL_GUIDES.slice(0, 6).map((g) => {
      const lg = localizeGuide(g, langCode);
      return `  <entry>
    <id>tag:ddukkit.com,2026:guide:${langCode}:${g.slug}</id>
    <title>${esc(lg.title)}</title>
    <link rel="alternate" href="${pageUrl(langCode, `guides/${g.slug}`)}" />
    <updated>${nowIso}</updated>
    <author><name>VaultFile by ddukkit</name></author>
    <summary>${esc(lg.desc)}</summary>
  </entry>`;
    }),
    ...COMPETITORS.slice(0, 4).map((c) => {
      const lcComp = localizeComparison(c, langCode);
      return `  <entry>
    <id>tag:ddukkit.com,2026:vs:${langCode}:${c.slug}</id>
    <title>${esc(lcComp.title)}</title>
    <link rel="alternate" href="${pageUrl(langCode, `vs/${c.slug}`)}" />
    <updated>${nowIso}</updated>
    <author><name>VaultFile by ddukkit</name></author>
    <summary>${esc(lcComp.desc)}</summary>
  </entry>`;
    }),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>VaultFile by ddukkit — Zero-Upload Web Tools (${esc(loc.label)})</title>
  <subtitle>${esc(loc.heroSub)}</subtitle>
  <link rel="self" href="${feedUrl}" type="application/atom+xml" />
  <link rel="hub" href="https://pubsubhubbub.appspot.com/" />
  <link rel="alternate" href="${hubUrl}" />
  <id>${feedUrl}</id>
  <updated>${nowIso}</updated>
${entries.join("\n")}
</feed>\n`;
}

function renderVsIndexPage(localeCode) {
  const loc = LOCALES[localeCode];
  const idx = VS_INDEX_LOCALE[localeCode] || VS_INDEX_LOCALE.en;
  const rel = localeCode === "en" ? ".." : "../..";
  const canonical = pageUrl(localeCode, "vs");
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: idx.title,
      url: canonical,
      inLanguage: loc.hreflang,
      description: idx.desc,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ddukkit", item: SITE_ORIGIN },
        { "@type": "ListItem", position: 2, name: "VaultFile", item: pageUrl(localeCode) },
        { "@type": "ListItem", position: 3, name: idx.navLabel, item: canonical },
      ],
    },
  ];
  return `<!DOCTYPE html>
<html lang="${loc.hreflang}" data-vf-locale="${loc.code}" data-vf-tool="" data-vf-subpath="vs" data-vf-root="${APP_BASE}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(idx.title)} | VaultFile</title>
  <meta name="description" content="${esc(idx.desc)}" />
  <meta name="theme-color" content="#0f172a" />
  <link rel="canonical" href="${canonical}" />
${buildHreflangTags("vs")}
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(idx.title)}" />
  <meta property="og:description" content="${esc(idx.desc)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${SITE_ORIGIN}${APP_BASE}/og.png" />
  <link rel="icon" href="${rel}/icon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="${rel}/css/styles.css?v=${ASSET_VER}" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
${renderGaScript()}
</head>
<body>
  <div class="vf-ambient" aria-hidden="true"></div>
  <div class="vf-container">
${renderSharedNav(loc, rel)}
    <main class="vf-workbench">
      <section class="vf-hero" style="padding-bottom:24px;">
        <div class="vf-hero-badge">⚖️ ${esc(idx.badge)}</div>
        <h1>${esc(idx.h1)}</h1>
        <p>${esc(idx.sub)}</p>
      </section>
      <section class="vf-grid">
        ${COMPETITORS.map((comp) => {
          const c = localizeComparison(comp, localeCode);
          return `<a class="vf-card" href="${pagePath(localeCode, `vs/${comp.slug}`)}">
          <div>
            <div class="vf-card-top">
              <span class="vf-card-icon">${comp.icon}</span>
              <span class="vf-card-badge">VS ${esc(comp.name.toUpperCase())}</span>
            </div>
            <h3>VaultFile vs ${esc(comp.name)}</h3>
            <p>${esc(c.painPoint)}</p>
            <div style="margin-top:10px;font-size:13px;font-weight:700;color:var(--vf-indigo);">${esc(idx.vsLabel)}</div>
          </div>
        </a>`;
        }).join("\n        ")}
      </section>
    </main>
${renderSharedFooter(loc, "vs")}
  </div>
  <script type="module" src="${rel}/js/app.js?v=${ASSET_VER}"></script>
</body>
</html>`;
}

function renderVsCompetitorPage(localeCode, comp) {
  const loc = LOCALES[localeCode];
  const isKo = localeCode === "ko";
  const c = localizeComparison(comp, localeCode);
  const proLoc = getProPageLocale(localeCode);
  const rel = localeCode === "en" ? "../.." : "../../..";
  const slugPath = `vs/${comp.slug}`;
  const canonical = pageUrl(localeCode, slugPath);
  const replacementTools = comp.tools
    .map((s) => TOOLS.find((t) => t.slug === s))
    .filter(Boolean);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: c.title,
      url: canonical,
      inLanguage: loc.hreflang,
      description: c.desc,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: c.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ddukkit", item: SITE_ORIGIN },
        { "@type": "ListItem", position: 2, name: "VaultFile", item: pageUrl(localeCode) },
        { "@type": "ListItem", position: 3, name: c.idx.navLabel, item: pageUrl(localeCode, "vs") },
        { "@type": "ListItem", position: 4, name: `VaultFile vs ${comp.name}`, item: canonical },
      ],
    },
  ];

  return `<!DOCTYPE html>
<html lang="${loc.hreflang}" data-vf-locale="${loc.code}" data-vf-tool="" data-vf-subpath="${slugPath}" data-vf-root="${APP_BASE}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(c.title)} | VaultFile</title>
  <meta name="description" content="${esc(c.desc)}" />
  <meta name="theme-color" content="#0f172a" />
  <link rel="canonical" href="${canonical}" />
${buildHreflangTags(slugPath)}
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${esc(c.title)}" />
  <meta property="og:description" content="${esc(c.desc)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${SITE_ORIGIN}${APP_BASE}/og.png" />
  <link rel="icon" href="${rel}/icon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="${rel}/css/styles.css?v=${ASSET_VER}" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
${renderGaScript()}
</head>
<body>
  <div class="vf-ambient" aria-hidden="true"></div>
  <div class="vf-container">
${renderSharedNav(loc, rel)}
    <main class="vf-workbench">
      <div class="vf-breadcrumb">
        <div>
          <a href="${pagePath(localeCode)}">VaultFile</a>
          <span> / </span>
          <a href="${pagePath(localeCode, "vs")}">${esc(c.idx.navLabel)}</a>
          <span> / </span>
          <strong>VaultFile vs ${esc(comp.name)}</strong>
        </div>
        <span>🔒 ${esc(loc.zeroUploadLive)}</span>
      </div>

      <article class="vf-tool-shell">
        <span class="vf-card-badge">⚖️ ${esc(comp.icon)} ${esc(comp.category.toUpperCase())}</span>
        <h1 style="margin:10px 0 8px;">${esc(c.h1)}</h1>
        <p style="color:var(--vf-ink-soft);margin:0;">${escRich(c.desc)}</p>

        <div class="vf-vs-table-wrap">
          <table class="vf-vs-table">
            <thead>
              <tr>
                <th>${esc(c.idx.tableHeaders[0])}</th>
                <th>🛡️ ${esc(c.idx.tableHeaders[1])}</th>
                <th>${esc(comp.name)}</th>
              </tr>
            </thead>
            <tbody>
              ${c.rows
                .map(
                  (r) => `<tr>
                <td><strong>${escRich(r.label)}</strong></td>
                <td class="is-vf">✅ ${escRich(r.vf)}</td>
                <td>${escRich(r.comp)}</td>
              </tr>`
                )
                .join("\n              ")}
            </tbody>
          </table>
        </div>

        <div class="vf-vs-verdict">
          <strong>🏆 ${esc(proLoc.verdictLabel || "Verdict:")}</strong> ${escRich(c.verdict)}
        </div>

        <section class="vf-vs-banner" aria-label="Switch to Lifetime Pass" style="margin-top:18px;border-color:rgba(79,70,229,0.4);background:var(--vf-indigo-bg);">
          <div>
            <span class="vf-card-badge">${esc(proLoc.switchBannerBadge)}</span>
            <h2 style="margin:6px 0 4px;font-size:17px;">${esc(proLoc.switchBannerTitle)}</h2>
            <p style="margin:0;font-size:13px;color:var(--vf-ink-soft);">${esc(proLoc.switchBannerDesc)}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <a class="vf-primary-btn" href="${MONETIZE_CONFIG.pricing.checkoutUrlLifetime}" target="_blank" rel="noopener">${esc(proLoc.switchBannerCta)}</a>
            <a class="vf-secondary-btn" href="${pagePath(localeCode, "pro")}">${esc(proLoc.switchBannerCompare)}</a>
          </div>
        </section>
      </article>

      <section class="vf-section-block" style="margin-top:28px;">
        <div class="vf-section-head">
          <h2>🚀 ${esc(c.idx.tryToolsLabel)}</h2>
          <a href="${pagePath(localeCode)}" style="font-size:13px;font-weight:700;color:var(--vf-indigo);">${esc(loc.allTools)} →</a>
        </div>
        <div class="vf-grid">
          ${replacementTools
            .map((rt) => {
              const rLoc = getToolLocalized(rt, localeCode);
              return `<a class="vf-card" href="${pagePath(localeCode, rt.slug)}">
            <div>
              <div class="vf-card-top">
                <span class="vf-card-icon">${rt.icon}</span>
                ${rt.badge ? `<span class="vf-card-badge">${esc(rt.badge)}</span>` : ""}
              </div>
              <h3>${esc(rLoc.name)}</h3>
              <p>${esc(rLoc.desc)}</p>
            </div>
          </a>`;
            })
            .join("\n          ")}
        </div>
      </section>

      <div class="vf-seo-grid">
        <article class="vf-info-card">
          <h2>❓ ${esc(c.idx.faqHeading)}</h2>
          ${c.faqs
            .map(
              (f, idx) => `<details class="vf-faq-item" ${idx === 0 ? "open" : ""}>
            <summary>${esc(f.q)}</summary>
            <p>${esc(f.a)}</p>
          </details>`
            )
            .join("\n          ")}
        </article>
        <article class="vf-info-card">
          <h2>⚖️ ${esc(c.idx.navLabel)}</h2>
          <ul class="vf-steps-list">
            ${COMPETITORS.filter((other) => other.slug !== comp.slug)
              .map(
                (other) =>
                  `<li><a href="${pagePath(localeCode, `vs/${other.slug}`)}" style="color:var(--vf-indigo);font-weight:700;">VaultFile vs ${esc(other.name)} →</a></li>`
              )
              .join("\n            ")}
          </ul>
        </article>
      </div>
    </main>
${renderSharedFooter(loc, slugPath)}
  </div>
  <script type="module" src="${rel}/js/app.js?v=${ASSET_VER}"></script>
</body>
</html>`;
}

function renderProPricingPage(localeCode) {
  const loc = LOCALES[localeCode] || LOCALES.en;
  const p = getProPageLocale(localeCode);
  const rel = localeCode === "en" ? ".." : "../..";
  const canonical = pageUrl(localeCode, "pro");
  const teamMailto = `mailto:${MONETIZE_CONFIG.contactEmail}?subject=${encodeURIComponent("VaultFile Team & Compliance Pack (10 Lifetime Seats - $199)")}&body=${encodeURIComponent("Hi DDUkkit Team,\n\nWe would like to purchase the 10-seat VaultFile Team & Compliance Pack ($199 one-time) and receive an invoice.\n\nCompany Name:\nBilling Email:\n")}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "VaultFile Pro by ddukkit",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (100% Local Web Browser)",
      url: canonical,
      inLanguage: loc.hreflang,
      offers: [
        { "@type": "Offer", name: `Free Forever (${TOOLS.length} Tools)`, price: "0", priceCurrency: "USD" },
        { "@type": "Offer", name: "VaultFile Pro Lifetime Pass", price: "29", priceCurrency: "USD", url: MONETIZE_CONFIG.pricing.checkoutUrlLifetime },
        { "@type": "Offer", name: "VaultFile Team Pack (10 Lifetime Seats)", price: "199", priceCurrency: "USD" },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: p.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ddukkit", item: SITE_ORIGIN },
        { "@type": "ListItem", position: 2, name: "VaultFile", item: pageUrl(localeCode) },
        { "@type": "ListItem", position: 3, name: p.navLabel, item: canonical },
      ],
    },
  ];

  return `<!DOCTYPE html>
<html lang="${loc.hreflang}" data-vf-locale="${loc.code}" data-vf-tool="" data-vf-subpath="pro" data-vf-root="${APP_BASE}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(p.metaTitle)}</title>
  <meta name="description" content="${esc(p.metaDesc)}" />
  <meta name="theme-color" content="#0f172a" />
  <link rel="canonical" href="${canonical}" />
${buildHreflangTags("pro")}
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(p.metaTitle)}" />
  <meta property="og:description" content="${esc(p.metaDesc)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${SITE_ORIGIN}${APP_BASE}/og.png" />
  <link rel="icon" href="${rel}/icon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="${rel}/css/styles.css?v=${ASSET_VER}" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
${renderGaScript()}
</head>
<body>
  <div class="vf-ambient" aria-hidden="true"></div>
  <div class="vf-container">
${renderSharedNav(loc, rel)}
    <main class="vf-workbench">
      <header class="vf-hero" style="padding-bottom:22px;">
        <div class="vf-hero-badge">⚡ ${esc(p.badge)}</div>
        <h1>${esc(p.h1)}</h1>
        <p>${esc(p.sub)}</p>
      </header>

      <section class="vf-pro-grid-3" aria-label="VaultFile Pricing Plans">
        <article class="vf-pro-card">
          <span class="vf-card-badge">${esc(p.freeTag)}</span>
          <div class="vf-pro-price">${esc(p.freePrice)} <span>/ ${esc(p.freeUnit)}</span></div>
          <ul class="vf-pro-list">
            ${p.freeBullets.map((b) => `<li>✓ ${escRich(b)}</li>`).join("\n            ")}
          </ul>
          <a class="vf-secondary-btn vf-pro-full-btn" href="${pagePath(localeCode)}">${esc(p.freeCta)}</a>
        </article>

        <article class="vf-pro-card is-best">
          <span class="vf-card-badge" style="background:var(--vf-indigo);color:#fff;">★ ${esc(p.proTag)}</span>
          <h2 style="margin:10px 0 0;font-size:18px;">${esc(p.proTitle)}</h2>
          <div class="vf-pro-price">${esc(p.proPrice)} <span>· ${esc(p.proUnit)}</span></div>
          <ul class="vf-pro-list">
            ${p.proBullets.map((b) => `<li>✅ ${escRich(b)}</li>`).join("\n            ")}
          </ul>
          <a class="vf-primary-btn vf-pro-full-btn" href="${MONETIZE_CONFIG.pricing.checkoutUrlLifetime}" target="_blank" rel="noopener">${esc(p.proCta)}</a>
          <button type="button" id="vf-open-pro-inline" class="vf-secondary-btn vf-pro-full-btn" style="margin-top:8px;">🔑 ${esc(p.activateCta)}</button>
        </article>

        <article class="vf-pro-card">
          <span class="vf-card-badge">${esc(p.teamTag)}</span>
          <h2 style="margin:10px 0 0;font-size:18px;">${esc(p.teamTitle)}</h2>
          <div class="vf-pro-price">${esc(p.teamPrice)} <span>· ${esc(p.teamUnit)}</span></div>
          <ul class="vf-pro-list">
            ${p.teamBullets.map((b) => `<li>🛡️ ${escRich(b)}</li>`).join("\n            ")}
          </ul>
          <a class="vf-secondary-btn vf-pro-full-btn" href="${teamMailto}">${esc(p.teamCta)}</a>
        </article>
      </section>

      <section class="vf-info-card vf-roi-box" aria-label="Savings Calculator" style="margin-top:24px;">
        <h2>${esc(p.calcHeading)}</h2>
        <p style="margin:0 0 14px;color:var(--vf-ink-soft);font-size:14px;">${escRich(p.calcSub)}</p>
        <div class="vf-roi-controls">
          <label class="vf-field">
            <span>${esc(p.calcSeats)}</span>
            <select id="vf-roi-seats">
              ${(p.roiSeatOptions || [
                ["1", "1 user (Solo / Freelancer)"],
                ["5", "5 users (Small Studio)"],
                ["10", "10 users (Team Pack $199)"],
                ["25", "25 users (Agency / Dept)"],
              ])
                .map(([val, label], idx) => `<option value="${esc(val)}"${idx === 0 ? " selected" : ""}>${esc(label)}</option>`)
                .join("\n              ")}
            </select>
          </label>
          <label class="vf-field">
            <span>${esc(p.calcCompetitor)}</span>
            <select id="vf-roi-comp">
              ${(p.roiCompOptions || [
                ["239.88", "Adobe Acrobat Pro ($239.88/yr)"],
                ["144", "Smallpdf Pro ($144/yr)"],
                ["84", "iLovePDF Premium ($84/yr)"],
                ["39", "TinyPNG Pro ($39/yr)"],
              ])
                .map(([val, label], idx) => `<option value="${esc(val)}"${idx === 0 ? " selected" : ""}>${esc(label)}</option>`)
                .join("\n              ")}
            </select>
          </label>
          <div class="vf-roi-result">
            <span>${esc(p.calcSaveLabel)}</span>
            <strong id="vf-roi-output">$690.64</strong>
          </div>
        </div>
      </section>

      <section class="vf-info-card" style="margin-top:22px;">
        <h2>⚖️ ${esc(p.vsHeading)}</h2>
        <div class="vf-vs-table-wrap">
          <table class="vf-vs-table">
            <thead>
              <tr>${p.vsHeaders.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>
            </thead>
            <tbody>
              ${p.vsRows
                .map(
                  (row, ri) =>
                    `<tr>${row
                      .map((cell, ci) => `<td${ri === 0 ? ' class="is-vf"' : ""}>${ci === 0 ? `<strong>${escRich(cell)}</strong>` : escRich(cell)}</td>`)
                      .join("")}</tr>`
                )
                .join("\n              ")}
            </tbody>
          </table>
        </div>
      </section>

      <section class="vf-info-card" style="margin-top:22px;">
        <h2>❓ ${esc(loc.faqHeading)}</h2>
        ${p.faqs
          .map(
            (f, idx) => `<details class="vf-faq-item" ${idx === 0 ? "open" : ""}>
          <summary>${escRich(f.q)}</summary>
          <p>${escRich(f.a)}</p>
        </details>`
          )
          .join("\n        ")}
      </section>
    </main>
${renderSharedFooter(loc, "pro")}
  </div>
  <script type="module" src="${rel}/js/app.js?v=${ASSET_VER}"></script>
</body>
</html>`;
}

function renderGlobalHubPage() {
  const loc = LOCALES.en;
  const canonical = `${SITE_ORIGIN}${APP_BASE}/global-hub/`;
  const regions = [
    { flag: "🇺🇸", name: "US & Global (English)", badge: "Tier-1 Hub · GEO/AEO", toolUrl: "/files/", feedUrl: "/files/feeds/en.xml", desc: "56 zero-upload browser tools (incl. Legal Bates PDF, GDPR CSV Anonymizer, HAR Sanitizer & Amazon Photo Studio), 16 guides & open-source vaultfile-mcp." },
    { flag: "🇯🇵", name: "Japan (日本語)", badge: "AI 2.0% · Zero-Leak", toolUrl: "/files/ja/", feedUrl: "/files/feeds/ja.xml", desc: "サーバー送信0バイト・登録不要の無料PDF圧縮・ベイツ番号・CSV匿名化・HAR除去・Amazon商品画像など56種。" },
    { flag: "🇹🇼", name: "Taiwan / HK (繁體中文)", badge: "Free Tool Hub", toolUrl: "/files/zh-tw/", feedUrl: "/files/feeds/zh-tw.xml", desc: "免註冊免上傳、瀏覽器本機執行的 56 款免費 PDF・貝茲編號・CSV 去識別化・HAR 清理・Amazon 白底商品圖工具。" },
    { flag: "🇩🇪", name: "Germany / DACH (Deutsch)", badge: "DSGVO 100% Lokal", toolUrl: "/files/de/", feedUrl: "/files/feeds/de.xml", desc: "56 DSGVO-konforme Browser-Tools (PDF, Bates-Nummerierung, CSV-Anonymisierung, HAR-Bereinigung & Bank-CSV) ohne Upload." },
    { flag: "🇫🇷", name: "France (Français)", badge: "RGPD 0 Octet", toolUrl: "/files/fr/", feedUrl: "/files/feeds/fr.xml", desc: "56 outils PDF, Bates juridique, anonymisation CSV RGPD, nettoyage HAR/.env et photos Amazon 100% locaux." },
    { flag: "🇮🇹", name: "Italy (Italiano)", badge: "GDPR Locale", toolUrl: "/files/it/", feedUrl: "/files/feeds/it.xml", desc: "56 strumenti PDF, Bates, anonimizzazione CSV GDPR, pulizia HAR/.env e foto Amazon 100% nel browser senza upload." },
    { flag: "🇵🇱", name: "Poland (Polski)", badge: "RODO Lokalnie", toolUrl: "/files/pl/", feedUrl: "/files/feeds/pl.xml", desc: "56 darmowych narzędzi PDF, Bates, anonimizacji CSV RODO, czyszczenia HAR/.env i zdjęć Amazon działających lokalnie." },
    { flag: "🇪🇸", name: "Spain & LATAM (Español)", badge: "Sin Subidas", toolUrl: "/files/es/", feedUrl: "/files/feeds/es.xml", desc: "56 herramientas privadas de PDF, Bates legal, anonimización CSV RGPD, limpieza HAR/.env y fotos Amazon sin subir nada." },
    { flag: "🇧🇷", name: "Brazil (Português)", badge: "0 Bytes Enviados", toolUrl: "/files/pt/", feedUrl: "/files/feeds/pt.xml", desc: "56 ferramentas gratuitas de PDF, Bates, anonimização CSV LGPD, limpeza HAR/.env e fotos Amazon direto no navegador." },
    { flag: "🇰🇷", name: "Korea (한국어)", badge: "뚝딱 파일금고", toolUrl: "/files/ko/", feedUrl: "/files/feeds/ko.xml", desc: "서버 전송 0바이트 56종 파일 스튜디오(863페이지) · 법률 베이츠·CSV 익명화·HAR 세탁·아마존/스마트스토어 상품사진 통합 허브." },
  ];

  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "VaultFile by ddukkit — 10-Language Global Directory & Press Kit",
      url: canonical,
      description: "Official 10-language directory, press review kit, and WebSub Atom feeds for VaultFile's 56 zero-upload browser tools (863 SSG pages) and open-source vaultfile-mcp server.",
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "VaultFile by ddukkit",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web (Offline Capable)",
      url: `${SITE_ORIGIN}${APP_BASE}/`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
  ];

  return `<!DOCTYPE html>
<html lang="en" data-vf-locale="en" data-vf-root="${APP_BASE}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>VaultFile 10-Language Global Hub &amp; Press Kit — Zero-Upload 56 File Tools | ddukkit</title>
  <meta name="description" content="Official 10-language directory, reviewer press kit, zero-upload verification steps, and WebSub Atom feeds for VaultFile (56 zero-upload browser file tools, 863 pages + open-source MCP server)." />
  <link rel="canonical" href="${canonical}" />
  ${LOCALE_KEYS.map((lc) => `<link rel="alternate" type="application/atom+xml" title="${esc(LOCALES[lc].label)} Feed" href="${SITE_ORIGIN}${APP_BASE}/feeds/${lc}.xml" />`).join("\n  ")}
  <link rel="icon" href="../icon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="../css/styles.css?v=${ASSET_VER}" />
  ${renderGaScript()}
  <script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
${renderSharedNav(loc, "..")}
  <main class="vf-shell">
    <section class="vf-hero">
      <div class="vf-badge">🌍 10 LANGUAGES · ${TOOLS.length} TOOLS · 863 SSG PAGES · PRESS &amp; REVIEWER KIT</div>
      <h1>VaultFile Global Hub &amp; Reviewer Press Kit</h1>
      <p>${TOOLS.length} browser-local file tools where <strong>0 bytes ever leave the user's device</strong> — verifiable in Chrome DevTools Offline Mode. Explore all 10 native language editions, localized guides, comparisons, Atom/WebSub feeds, and reviewer assets below.</p>
    </section>

    <section class="vf-grid" style="margin-top:20px;">
      ${regions.map((r) => `<article class="vf-card">
        <div class="vf-card-top"><span class="vf-card-ico">${r.flag}</span><span class="vf-pill">${esc(r.badge)}</span></div>
        <h3>${esc(r.name)}</h3>
        <p>${esc(r.desc)}</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px;">
          <a href="${r.toolUrl}" style="font-weight:700;color:var(--vf-accent);">Open ${TOOLS.length} Tools →</a>
          <a href="${r.feedUrl}" style="opacity:.85;">Atom RSS</a>
        </div>
      </article>`).join("\n      ")}
    </section>

    <section class="vf-seo-panel" style="margin-top:28px;">
      <h2>📰 Press, Tech Blog &amp; Directory Reviewer Verification Kit</h2>
      <p style="margin-top:8px;">Writing a review for <strong>GIGAZINE, Free.com.tw, Korben, Caschys Blog, Ghacks, Navigaweb, Dobreprogramy, Genbeta, Product Hunt, or Show HN</strong>? Every claim below is independently verifiable in under 30 seconds:</p>
      <ul style="margin-top:10px;padding-left:20px;line-height:1.8;">
        <li><strong>0-Byte Upload Proof:</strong> Open any tool (e.g., <a href="/files/pii-text-redactor/">AI PII Scrubber</a> or <a href="/files/compress-pdf-to-100kb/">Compress PDF to 100KB</a>), open DevTools → Network → check <em>Offline</em>, then click <em>⚡ Try Instant Sample</em>. Everything still completes locally in RAM.</li>
        <li><strong>Flagship Tools Rarely Found Free Offline:</strong> Legal Bates Numbering PDF Stamper + Discovery Index CSV (<code>/files/bates-stamp-pdf/</code>), GDPR/HIPAA CSV PII Anonymizer with Salted SHA-256 (<code>/files/csv-pii-anonymizer/</code>), Chrome .HAR &amp; .env Secret Sanitizer (<code>/files/har-secret-sanitizer/</code>), Amazon 2000×2000 #FFFFFF &amp; Shopify WebP Product Photo Studio (<code>/files/ecommerce-product-photo-studio/</code>), Visual 2-PDF Contract Diff (<code>/files/pdf-compare-diff/</code>), ChatGPT/Claude Prompt PII Scrubber (<code>/files/pii-text-redactor/</code>), Bank OFX/QBO → QuickBooks CSV (<code>/files/bank-statement-csv-cleaner/</code>), Lossless iPhone GPS EXIF Scrubber (<code>/files/remove-exif-metadata/</code>).</li>
        <li><strong>Open-Source MCP Server for AI Agents:</strong> <code>${esc(MCP_COMMAND)}</code> (<a href="https://github.com/yonggunyoung/vaultfile-mcp" target="_blank" rel="noopener noreferrer">GitHub MIT Repo</a> · <a href="https://glama.ai/mcp/servers/yonggunyoung/vaultfile-mcp" target="_blank" rel="noopener noreferrer">Glama MCP</a> · <a href="/files/mcp/">MCP Docs</a>).</li>
        <li><strong>Official Visual Assets:</strong> <a href="https://ddukkit.com/files/og.png">1200×630 OG Banner PNG</a> · <a href="https://ddukkit.com/files/icon-512.png">512×512 App Icon PNG</a> · <a href="https://ddukkit.com/files/llms.txt">llms.txt (AI Search Manifest)</a> · Press Contact: <a href="mailto:${MONETIZE_CONFIG.contactEmail}">${MONETIZE_CONFIG.contactEmail}</a>.</li>
      </ul>
    </section>
  </main>
${renderSharedFooter(loc)}
  <script type="module" src="../js/app.js?v=${ASSET_VER}"></script>
</body>
</html>\n`;
}

function buildAll() {
  if (process.argv.includes("--hubs")) {
    for (const lc of LOCALE_KEYS) {
      writeFileEnsureDir(resolve(outRoot, LOCALES[lc].prefix.slice(1), "index.html"), renderCatalogPage(lc));
    }
    writeFileEnsureDir(resolve(outRoot, "mcp", "index.html"), renderMcpPage());
    writeFileEnsureDir(resolve(outRoot, "global-hub", "index.html"), renderGlobalHubPage());
    return;
  }
  mkdirSync(outRoot, { recursive: true });

  // 1. SVG Favicon & Web App Manifest
  const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="vfg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#10b981"/>
      <stop offset="55%" stop-color="#059669"/>
      <stop offset="100%" stop-color="#4f46e5"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="16" fill="#0f172a"/>
  <path d="M32 10 L50 17 V31 C50 43.5 42.2 52.3 32 56 C21.8 52.3 14 43.5 14 31 V17 Z" fill="url(#vfg)"/>
  <path d="M24.5 32.5 L29.5 37.5 L40 26.5" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>\n`;
  writeFileEnsureDir(resolve(outRoot, "icon.svg"), iconSvg);

  const manifest = {
    name: "VaultFile — Zero-Upload File Studio",
    short_name: "VaultFile",
    description: "56 private browser-based PDF, Bates, GDPR CSV, HAR/.env, E-Com Photo, EXIF, Audio, GIF, Diff, JWT & Crypto tools that never upload your files.",
    id: "/files/",
    start_url: "/files/",
    scope: "/files/",
    display: "standalone",
    background_color: "#070b14",
    theme_color: "#0f172a",
    icons: [
      { src: "./icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "./icon-180.png", sizes: "180x180", type: "image/png" },
      { src: "./icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "./icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
  writeFileEnsureDir(resolve(outRoot, "manifest.webmanifest"), JSON.stringify(manifest, null, 2) + "\n");

  // 2. Generate 10 Localized Catalog Hubs + 480 Tool Pages + 70 Competitor Comparison ("VS") Pages
  let htmlCount = 0;
  for (const lc of LOCALE_KEYS) {
    const locPrefix = LOCALES[lc].prefix.replace(/^\//, ""); // "" or "ko", "ja"...
    const baseDir = locPrefix ? resolve(outRoot, locPrefix) : outRoot;

    writeFileEnsureDir(resolve(baseDir, "index.html"), renderCatalogPage(lc));
    htmlCount++;

    writeFileEnsureDir(resolve(baseDir, "pro", "index.html"), renderProPricingPage(lc));
    htmlCount++;

    for (const tool of TOOLS) {
      writeFileEnsureDir(resolve(baseDir, tool.slug, "index.html"), renderToolPage(lc, tool));
      htmlCount++;
    }

    writeFileEnsureDir(resolve(baseDir, "vs", "index.html"), renderVsIndexPage(lc));
    htmlCount++;
    for (const comp of COMPETITORS) {
      writeFileEnsureDir(resolve(baseDir, "vs", comp.slug, "index.html"), renderVsCompetitorPage(lc, comp));
      htmlCount++;
    }

    writeFileEnsureDir(resolve(baseDir, "guides", "index.html"), renderGuidesIndexPage(lc));
    htmlCount++;
    for (const g of EDITORIAL_GUIDES) {
      writeFileEnsureDir(resolve(baseDir, "guides", g.slug, "index.html"), renderSingleGuidePage(lc, g));
      htmlCount++;
    }
  }

  // 3. AI MCP Page & Licenses Page

  writeFileEnsureDir(resolve(outRoot, "mcp", "index.html"), renderMcpPage());
  htmlCount++;

  writeFileEnsureDir(resolve(outRoot, "licenses", "index.html"), renderLicensesPage());
  htmlCount++;

  // 3b. Pure Website Global Directory, Press Kit & 10-Language WebSub Atom RSS Feeds
  writeFileEnsureDir(resolve(outRoot, "global-hub", "index.html"), renderGlobalHubPage());
  htmlCount++;
  for (const feedLang of LOCALE_KEYS) {
    writeFileEnsureDir(resolve(outRoot, "feeds", `${feedLang}.xml`), buildAtomFeedXml(feedLang));
  }

  // 4. Sitemap & LLMs.txt
  writeFileEnsureDir(resolve(outRoot, "sitemap.xml"), buildSitemapXml());
  writeFileEnsureDir(resolve(outRoot, "llms.txt"), buildLlmsTxt());

function generateGuideSvgAssets() {
  const assetsDir = resolve(outRoot, "guides", "assets");
  const pipelineEn = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 360" role="img" aria-label="VaultFile Browser-Local 100KB PDF Distillation vs Cloud Upload Pipeline">
  <rect width="820" height="360" rx="14" fill="#0f172a"/>
  <text x="26" y="36" fill="#f8fafc" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="16" font-weight="700">Zero-Upload Browser RAM Distillation vs. Traditional Cloud PDF Upload</text>
  <rect x="26" y="60" width="768" height="122" rx="12" fill="#064e3b" fill-opacity="0.35" stroke="#10b981" stroke-width="1.8"/>
  <text x="42" y="84" fill="#34d399" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700">VAULTFILE LOCAL PIPELINE — 0 BYTES SENT OVER NETWORK</text>
  <rect x="42" y="98" width="150" height="66" rx="8" fill="#0f172a" stroke="#34d399"/>
  <text x="117" y="126" text-anchor="middle" fill="#f8fafc" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700">1. Sensitive PDF</text>
  <text x="117" y="146" text-anchor="middle" fill="#94a3b8" font-family="Inter, Arial, sans-serif" font-size="11">Local RAM Only</text>
  <text x="206" y="136" fill="#34d399" font-size="18">→</text>
  <rect x="226" y="98" width="170" height="66" rx="8" fill="#0f172a" stroke="#34d399"/>
  <text x="311" y="126" text-anchor="middle" fill="#f8fafc" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700">2. PDF.js + Vector Check</text>
  <text x="311" y="146" text-anchor="middle" fill="#94a3b8" font-family="Inter, Arial, sans-serif" font-size="11">Offline Fast-Path</text>
  <text x="410" y="136" fill="#34d399" font-size="18">→</text>
  <rect x="430" y="98" width="172" height="66" rx="8" fill="#0f172a" stroke="#34d399"/>
  <text x="516" y="126" text-anchor="middle" fill="#f8fafc" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700">3. DPI / JPEG Binary Search</text>
  <text x="516" y="146" text-anchor="middle" fill="#94a3b8" font-family="Inter, Arial, sans-serif" font-size="11">Target: 85–98 KB</text>
  <text x="616" y="136" fill="#34d399" font-size="18">→</text>
  <rect x="636" y="98" width="142" height="66" rx="8" fill="#059669"/>
  <text x="707" y="126" text-anchor="middle" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700">4. &lt;100KB PDF</text>
  <text x="707" y="146" text-anchor="middle" fill="#d1fae5" font-family="Inter, Arial, sans-serif" font-size="11">Instant Save</text>

  <rect x="26" y="204" width="768" height="122" rx="12" fill="#450a0a" fill-opacity="0.32" stroke="#f87171" stroke-width="1.5" stroke-dasharray="6,4"/>
  <text x="42" y="228" fill="#fca5a5" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700">TYPICAL CLOUD COMPRESSOR — MULTI-HOP EXPOSURE</text>
  <rect x="42" y="242" width="160" height="64" rx="8" fill="#1e293b" stroke="#f87171"/>
  <text x="122" y="270" text-anchor="middle" fill="#f8fafc" font-family="Inter, Arial, sans-serif" font-size="12">HTTP POST Upload</text>
  <text x="122" y="288" text-anchor="middle" fill="#fca5a5" font-family="Inter, Arial, sans-serif" font-size="10.5">CDN / Proxy Logs</text>
  <text x="216" y="278" fill="#f87171" font-size="18">→</text>
  <rect x="236" y="242" width="180" height="64" rx="8" fill="#1e293b" stroke="#f87171"/>
  <text x="326" y="270" text-anchor="middle" fill="#f8fafc" font-family="Inter, Arial, sans-serif" font-size="12">Third-Party S3 / /tmp</text>
  <text x="326" y="288" text-anchor="middle" fill="#fca5a5" font-family="Inter, Arial, sans-serif" font-size="10.5">Unverifiable Retention</text>
  <text x="430" y="278" fill="#f87171" font-size="18">→</text>
  <rect x="450" y="242" width="160" height="64" rx="8" fill="#1e293b" stroke="#f87171"/>
  <text x="530" y="270" text-anchor="middle" fill="#f8fafc" font-family="Inter, Arial, sans-serif" font-size="12">Worker Queue</text>
  <text x="530" y="288" text-anchor="middle" fill="#fca5a5" font-family="Inter, Arial, sans-serif" font-size="10.5">Vague Low/Med Presets</text>
  <text x="624" y="278" fill="#f87171" font-size="18">→</text>
  <rect x="644" y="242" width="134" height="64" rx="8" fill="#1e293b" stroke="#f87171"/>
  <text x="711" y="270" text-anchor="middle" fill="#f8fafc" font-family="Inter, Arial, sans-serif" font-size="12">Re-Download</text>
  <text x="711" y="288" text-anchor="middle" fill="#fca5a5" font-family="Inter, Arial, sans-serif" font-size="10.5">8–35s Round Trip</text>
  <text x="26" y="346" fill="#94a3b8" font-family="Inter, Arial, sans-serif" font-size="10.5">Verify locally: F12 → Network → Offline Mode → Drop PDF → Compression still finishes cleanly.</text>
</svg>\n`;

  const benchmarkEn = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 360" role="img" aria-label="2.4MB Scanned PDF Distillation Size and Latency Benchmark Chart">
  <rect width="820" height="360" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="26" y="36" fill="#0f172a" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="16" font-weight="700">2.4 MB Scanned ID PDF: File Size Reduction &amp; Completion Time</text>
  <text x="26" y="56" fill="#475569" font-family="Inter, Arial, sans-serif" font-size="12">Comparing original scan, generic cloud 'Medium' preset, and VaultFile 100KB target distillation</text>

  <text x="26" y="106" fill="#0f172a" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700">Original 300 DPI Color Scan</text>
  <rect x="260" y="88" width="480" height="26" rx="6" fill="#94a3b8"/>
  <text x="748" y="106" fill="#334155" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700">2,400 KB</text>

  <text x="26" y="162" fill="#0f172a" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700">Cloud 'Medium' Preset</text>
  <text x="26" y="179" fill="#b91c1c" font-family="Inter, Arial, sans-serif" font-size="11">Exceeds 100KB limit · ~16s round trip</text>
  <rect x="260" y="144" width="136" height="26" rx="6" fill="#f59e0b"/>
  <text x="404" y="162" fill="#b45309" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700">420 KB (Rejected)</text>

  <text x="26" y="226" fill="#0f172a" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700">Cloud 'Extreme' Preset</text>
  <text x="26" y="243" fill="#64748b" font-family="Inter, Arial, sans-serif" font-size="11">Over-crushed text · 100% uploaded</text>
  <rect x="260" y="208" width="32" height="26" rx="6" fill="#ef4444"/>
  <text x="300" y="226" fill="#b91c1c" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700">38 KB (Blurry)</text>

  <text x="26" y="290" fill="#047857" font-family="Inter, Arial, sans-serif" font-size="13" font-weight="700">VaultFile 100KB Distillation</text>
  <text x="26" y="307" fill="#059669" font-family="Inter, Arial, sans-serif" font-size="11">0 B uploaded · ~1.4s local RAM</text>
  <rect x="260" y="272" width="66" height="26" rx="6" fill="#10b981"/>
  <text x="334" y="290" fill="#047857" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="700">92 KB (PASS + Crisp)</text>

  <line x1="330" y1="74" x2="330" y2="322" stroke="#059669" stroke-width="1.6" stroke-dasharray="5,4"/>
  <text x="336" y="84" fill="#047857" font-family="Inter, Arial, sans-serif" font-size="11" font-weight="700">100 KB Portal Ceiling</text>
  <text x="26" y="346" fill="#64748b" font-family="Inter, Arial, sans-serif" font-size="10.5">Representative 1-page A4 ID/form workload comparing adaptive target-KB binary search vs. fixed presets.</text>
</svg>\n`;

  const pipelineJa = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 360" role="img" aria-label="VaultFile ブラウザ内RAM完結100KB PDF圧縮とクラウド型アップロード経路の比較図解">
  <rect width="820" height="360" rx="14" fill="#0f172a"/>
  <text x="26" y="36" fill="#f8fafc" font-family="Segoe UI, Meiryo, sans-serif" font-size="16" font-weight="700">ブラウザ内RAM完結100KB圧縮 vs クラウド型PDF圧縮の経路比較</text>
  <rect x="26" y="60" width="768" height="122" rx="12" fill="#064e3b" fill-opacity="0.35" stroke="#10b981" stroke-width="1.8"/>
  <text x="42" y="84" fill="#34d399" font-family="Segoe UI, Meiryo, sans-serif" font-size="13" font-weight="700">VAULTFILE ローカル実行 — 外部サーバー送信 0 バイト</text>
  <rect x="42" y="98" width="150" height="66" rx="8" fill="#0f172a" stroke="#34d399"/>
  <text x="117" y="126" text-anchor="middle" fill="#f8fafc" font-family="Segoe UI, Meiryo, sans-serif" font-size="12" font-weight="700">1. 機密PDF投入</text>
  <text x="117" y="146" text-anchor="middle" fill="#94a3b8" font-family="Segoe UI, Meiryo, sans-serif" font-size="10.5">端末RAM内のみ保持</text>
  <text x="206" y="136" fill="#34d399" font-size="18">→</text>
  <rect x="226" y="98" width="170" height="66" rx="8" fill="#0f172a" stroke="#34d399"/>
  <text x="311" y="126" text-anchor="middle" fill="#f8fafc" font-family="Segoe UI, Meiryo, sans-serif" font-size="12" font-weight="700">2. PDF.js ベクター判定</text>
  <text x="311" y="146" text-anchor="middle" fill="#94a3b8" font-family="Segoe UI, Meiryo, sans-serif" font-size="10.5">無劣化パス優先</text>
  <text x="410" y="136" fill="#34d399" font-size="18">→</text>
  <rect x="430" y="98" width="172" height="66" rx="8" fill="#0f172a" stroke="#34d399"/>
  <text x="516" y="126" text-anchor="middle" fill="#f8fafc" font-family="Segoe UI, Meiryo, sans-serif" font-size="12" font-weight="700">3. DPI/JPEG二分探索</text>
  <text x="516" y="146" text-anchor="middle" fill="#94a3b8" font-family="Segoe UI, Meiryo, sans-serif" font-size="10.5">85〜98KB帯へ精密調整</text>
  <text x="616" y="136" fill="#34d399" font-size="18">→</text>
  <rect x="636" y="98" width="142" height="66" rx="8" fill="#059669"/>
  <text x="707" y="126" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, Meiryo, sans-serif" font-size="12" font-weight="700">4. 100KB未満出力</text>
  <text x="707" y="146" text-anchor="middle" fill="#d1fae5" font-family="Segoe UI, Meiryo, sans-serif" font-size="10.5">即時ローカル保存</text>

  <rect x="26" y="204" width="768" height="122" rx="12" fill="#450a0a" fill-opacity="0.32" stroke="#f87171" stroke-width="1.5" stroke-dasharray="6,4"/>
  <text x="42" y="228" fill="#fca5a5" font-family="Segoe UI, Meiryo, sans-serif" font-size="13" font-weight="700">一般的なクラウドPDF圧縮 — 第三者サーバー多段経由</text>
  <rect x="42" y="242" width="160" height="64" rx="8" fill="#1e293b" stroke="#f87171"/>
  <text x="122" y="270" text-anchor="middle" fill="#f8fafc" font-family="Segoe UI, Meiryo, sans-serif" font-size="12">外部へHTTP送信</text>
  <text x="122" y="288" text-anchor="middle" fill="#fca5a5" font-family="Segoe UI, Meiryo, sans-serif" font-size="10.5">CDN・プロキシ経由</text>
  <text x="216" y="278" fill="#f87171" font-size="18">→</text>
  <rect x="236" y="242" width="180" height="64" rx="8" fill="#1e293b" stroke="#f87171"/>
  <text x="326" y="270" text-anchor="middle" fill="#f8fafc" font-family="Segoe UI, Meiryo, sans-serif" font-size="12">海外S3 / 一時保存</text>
  <text x="326" y="288" text-anchor="middle" fill="#fca5a5" font-family="Segoe UI, Meiryo, sans-serif" font-size="10.5">完全削除を検証不能</text>
  <text x="430" y="278" fill="#f87171" font-size="18">→</text>
  <rect x="450" y="242" width="160" height="64" rx="8" fill="#1e293b" stroke="#f87171"/>
  <text x="530" y="270" text-anchor="middle" fill="#f8fafc" font-family="Segoe UI, Meiryo, sans-serif" font-size="12">変換キュー待機</text>
  <text x="530" y="288" text-anchor="middle" fill="#fca5a5" font-family="Segoe UI, Meiryo, sans-serif" font-size="10.5">低/中/高の粗い指定</text>
  <text x="624" y="278" fill="#f87171" font-size="18">→</text>
  <rect x="644" y="242" width="134" height="64" rx="8" fill="#1e293b" stroke="#f87171"/>
  <text x="711" y="270" text-anchor="middle" fill="#f8fafc" font-family="Segoe UI, Meiryo, sans-serif" font-size="12">再ダウンロード</text>
  <text x="711" y="288" text-anchor="middle" fill="#fca5a5" font-family="Segoe UI, Meiryo, sans-serif" font-size="10.5">往復 8〜35秒</text>
  <text x="26" y="346" fill="#94a3b8" font-family="Segoe UI, Meiryo, sans-serif" font-size="10.5">検証法：F12 → Network → Offline（または機内モード）をオンにしてもローカル圧縮が正常完了。</text>
</svg>\n`;

  const benchmarkJa = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 360" role="img" aria-label="2.4MBスキャンPDFの100KB精密圧縮サイズ比較と所要時間チャート">
  <rect width="820" height="360" rx="14" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
  <text x="26" y="36" fill="#0f172a" font-family="Segoe UI, Meiryo, sans-serif" font-size="16" font-weight="700">2.4MB スキャンPDF：圧縮後サイズと完了時間の比較</text>
  <text x="26" y="56" fill="#475569" font-family="Segoe UI, Meiryo, sans-serif" font-size="12">原本スキャン・クラウド中/強プリセット・VaultFile 100KB精密蒸留の比較</text>

  <text x="26" y="106" fill="#0f172a" font-family="Segoe UI, Meiryo, sans-serif" font-size="13" font-weight="700">原本 300DPI カラースキャン</text>
  <rect x="260" y="88" width="480" height="26" rx="6" fill="#94a3b8"/>
  <text x="748" y="106" fill="#334155" font-family="Segoe UI, Meiryo, sans-serif" font-size="12" font-weight="700">2,400 KB</text>

  <text x="26" y="162" fill="#0f172a" font-family="Segoe UI, Meiryo, sans-serif" font-size="13" font-weight="700">クラウド「中圧縮」プリセット</text>
  <text x="26" y="179" fill="#b91c1c" font-family="Segoe UI, Meiryo, sans-serif" font-size="11">100KB超過で提出エラー・往復約16秒</text>
  <rect x="260" y="144" width="136" height="26" rx="6" fill="#f59e0b"/>
  <text x="404" y="162" fill="#b45309" font-family="Segoe UI, Meiryo, sans-serif" font-size="12" font-weight="700">420 KB（上限超過）</text>

  <text x="26" y="226" fill="#0f172a" font-family="Segoe UI, Meiryo, sans-serif" font-size="13" font-weight="700">クラウド「強圧縮」プリセット</text>
  <text x="26" y="243" fill="#64748b" font-family="Segoe UI, Meiryo, sans-serif" font-size="11">文字が過度に劣化・原本100%送信</text>
  <rect x="260" y="208" width="32" height="26" rx="6" fill="#ef4444"/>
  <text x="300" y="226" fill="#b91c1c" font-family="Segoe UI, Meiryo, sans-serif" font-size="12" font-weight="700">38 KB（文字潰れ）</text>

  <text x="26" y="290" fill="#047857" font-family="Segoe UI, Meiryo, sans-serif" font-size="13" font-weight="700">VaultFile 100KB精密蒸留</text>
  <text x="26" y="307" fill="#059669" font-family="Segoe UI, Meiryo, sans-serif" font-size="11">送信0バイト・端末内 約1.4秒</text>
  <rect x="260" y="272" width="66" height="26" rx="6" fill="#10b981"/>
  <text x="334" y="290" fill="#047857" font-family="Segoe UI, Meiryo, sans-serif" font-size="12" font-weight="700">92 KB（合格＋鮮明）</text>

  <line x1="330" y1="74" x2="330" y2="322" stroke="#059669" stroke-width="1.6" stroke-dasharray="5,4"/>
  <text x="336" y="84" fill="#047857" font-family="Segoe UI, Meiryo, sans-serif" font-size="11" font-weight="700">100 KB 提出上限</text>
  <text x="26" y="346" fill="#64748b" font-family="Segoe UI, Meiryo, sans-serif" font-size="10.5">A4 1ページ本人確認書類モデルにおける目標KB二分探索と固定プリセットの比較例。</text>
</svg>\n`;

  writeFileEnsureDir(resolve(assetsDir, "pdf-100kb-pipeline-en.svg"), pipelineEn);
  writeFileEnsureDir(resolve(assetsDir, "pdf-100kb-benchmark-en.svg"), benchmarkEn);
  writeFileEnsureDir(resolve(assetsDir, "pdf-100kb-pipeline-ja.svg"), pipelineJa);
  writeFileEnsureDir(resolve(assetsDir, "pdf-100kb-benchmark-ja.svg"), benchmarkJa);
}

  // 5. PNG Social OG, Touch Icons & Longform Guide SVG Diagrams
  generatePngAssets();
  generateGuideSvgAssets();

  console.log(
    `[VaultFile SSG] Built ${htmlCount} pre-rendered HTML pages (${TOOLS.length} tools × ${LOCALE_KEYS.length} locales + hubs + licenses), sitemap.xml, llms.txt, and PNG assets.`
  );
}

buildAll();
