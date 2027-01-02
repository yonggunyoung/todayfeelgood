import type { MetadataRoute } from "next";
import { APPS } from "../lib/appsRegistry";
import { siteUrl } from "@webapp/seo";
import { ARTICLES } from "./(ko)/stories/articles";
import { KEYWORD_HUBS } from "../lib/keywordHubData";

/**
 * 홈(루트) sitemap — 한국어(`/`)·영어(`/en`) 양쪽을 언어 대체(alternates)와 함께 노출.
 * 폰트 앱은 자체 sitemap(/font/sitemap.xml)을 가진다.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const now = new Date();
  const languages = {
    ko: base,
    en: `${base}/en`,
    "x-default": base,
  };
  // 법적 페이지(개인정보처리방침·이용약관)도 ko/en 양쪽을 alternates와 함께 노출.
  const legalLangs = (doc: string) => ({
    ko: `${base}/${doc}`,
    en: `${base}/en/${doc}`,
    "x-default": `${base}/${doc}`,
  });
  const editions = ["ko", "en", "ja", "de", "pt-BR"];
  const discover = (l: string) => base + "/discover/" + l.toLowerCase() + ".html";
  return [
    ...editions.map((l) => ({
      url: discover(l),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.9,
      alternates: { languages: {
        ...Object.fromEntries(editions.map((key) => [key, discover(key)])),
        "x-default": discover("en"),
      } },
    })),
    ...APPS.filter((a) => (a.type === "next" || a.id === "onebite" || a.id === "sky-drop") && a.status === "live" && a.id !== "font").map((a) => ({
      url: base + a.path,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    {
      url: base,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
      alternates: { languages },
    },
    {
      url: `${base}/en`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
      alternates: { languages },
    },
    // 너굴이의 작은 도구 공방(웹앱) 랜딩 — ko/en. 폰트앱 등 개별 도구는 각자 sitemap.
    {
      url: `${base}/neogul`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.9,
      alternates: {
        languages: {
          ko: `${base}/neogul`,
          en: `${base}/en/neogul`,
          "x-default": `${base}/neogul`,
        },
      },
    },
    {
      url: `${base}/en/neogul`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      alternates: {
        languages: {
          ko: `${base}/neogul`,
          en: `${base}/en/neogul`,
          "x-default": `${base}/neogul`,
        },
      },
    },
    // 사용법·소개·FAQ(가이드) — 검색 노출·애드센스 승인용 본문 콘텐츠. ko/en.
    {
      url: `${base}/guide`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: {
        languages: {
          ko: `${base}/guide`,
          en: `${base}/en/guide`,
          "x-default": `${base}/guide`,
        },
      },
    },
    {
      url: `${base}/en/guide`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      alternates: {
        languages: {
          ko: `${base}/guide`,
          en: `${base}/en/guide`,
          "x-default": `${base}/guide`,
        },
      },
    },
    // 세부 키워드 인터랙티브 SEO 허브 (/k/[slug] — 12종: 인스타 폰트, 카오모지, 특수기호, 공백문자, 손글씨 폰트 등)
    ...KEYWORD_HUBS.map((hub) => {
      const langs: Record<string, string> = {};
      if (hub.locale === "ko") {
        langs.ko = `${base}/k/${hub.slug}`;
        if (hub.altSlug) langs.en = `${base}/k/${hub.altSlug}`;
        langs["x-default"] = `${base}/k/${hub.slug}`;
      } else {
        langs.en = `${base}/k/${hub.slug}`;
        if (hub.altSlug) {
          langs.ko = `${base}/k/${hub.altSlug}`;
          langs["x-default"] = `${base}/k/${hub.altSlug}`;
        } else {
          langs["x-default"] = `${base}/k/${hub.slug}`;
        }
      }
      return {
        url: `${base}/k/${hub.slug}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.9,
        alternates: { languages: langs },
      };
    }),
    // 소개·FAQ·읽을거리(목록) — 본문 콘텐츠(애드센스/검색). 현재 ko.
    ...["about", "faq", "stories"].map((doc) => ({
      url: `${base}/${doc}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    // 개별 아티클(읽을거리 글) — 각각 고유 URL. 실용 가이드는 검색 유입 우선이라 priority↑.
    ...ARTICLES.map((a) => ({
      url: `${base}/stories/${a.slug}`,
      lastModified: a.updated ? new Date(a.updated) : now,
      changeFrequency: "monthly" as const,
      priority: a.tag === "실용 가이드" ? 0.6 : 0.5,
    })),
    ...["privacy", "terms"].flatMap((doc) => [
      {
        url: `${base}/${doc}`,
        lastModified: now,
        changeFrequency: "yearly" as const,
        priority: 0.3,
        alternates: { languages: legalLangs(doc) },
      },
      {
        url: `${base}/en/${doc}`,
        lastModified: now,
        changeFrequency: "yearly" as const,
        priority: 0.3,
        alternates: { languages: legalLangs(doc) },
      },
    ]),
    // VaultFile (/files/) — 10개 국어 글로벌 허브 + 56종 무업로드 도구 프로그래매틱 SEO 경로
    {
      url: `${base}/files/mcp/`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
    {
      url: `${base}/files/global-hub/`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
    ...[
      "",
      "pro",
      "workflow-pipeline",
      "merge-pdf",
      "compress-pdf",
      "split-pdf",
      "pdf-to-jpg",
      "images-to-pdf",
      "sign-watermark-pdf",
      "redact-sanitize-pdf",
      "rotate-reorder-pdf",
      "invoice-pdf-generator",
      "remove-exif-metadata",
      "heic-to-jpg",
      "webp-to-png",
      "png-to-webp",
      "compress-image",
      "resize-crop-image",
      "svg-to-png",
      "watermark-images",
      "video-to-gif-webp",
      "audio-trimmer-converter",
      "video-frame-extractor",
      "zip-extractor-maker",
      "json-to-csv",
      "csv-encoding-fixer",
      "qr-barcode-studio",
      "file-hash-checksum",
      "base64-file-encoder",
      "markdown-to-pdf-html",
      "compress-pdf-to-100kb",
      "compress-pdf-to-200kb",
      "compress-pdf-to-500kb",
      "compress-image-to-20kb",
      "compress-image-to-50kb",
      "compress-image-to-100kb",
      "passport-photo-resizer",
      "heic-to-png",
      "pii-text-redactor",
      "pdf-compare-diff",
      "pdf-editor-annotate",
      "bank-statement-csv-cleaner",
      "bg-remover-chroma",
      "color-palette-brand-extractor",
      "subtitle-srt-vtt-converter",
      "audio-silence-remover-speed",
      "ics-calendar-generator",
      "vcard-contact-qr",
      "html-svg-og-card-maker",
      "unit-batch-file-renamer",
      "json-jwt-formatter",
      "text-code-diff-checker",
      "word-byte-token-counter",
      "secret-password-key-generator",
      "bates-stamp-pdf",
      "csv-pii-anonymizer",
      "har-secret-sanitizer",
      "ecommerce-product-photo-studio",
      "guides",
      "vs",
      "vs/ilovepdf",
      "vs/smallpdf",
      "vs/adobe-acrobat",
      "vs/ezpzfile",
      "vs/tinypng",
      "vs/cloudconvert",`n      "vs/sejda",`n      "vs/remove-bg",`n      "vs/photoroom",`n      "vs/jwt-io",
    ].flatMap((slug) => {
      const s = slug ? `${slug}/` : "";
      const langs = {
        en: `${base}/files/${s}`,
        ko: `${base}/files/ko/${s}`,
        ja: `${base}/files/ja/${s}`,
        it: `${base}/files/it/${s}`,
        fr: `${base}/files/fr/${s}`,
        "zh-Hant": `${base}/files/zh-tw/${s}`,
        pl: `${base}/files/pl/${s}`,
        es: `${base}/files/es/${s}`,
        de: `${base}/files/de/${s}`,
        pt: `${base}/files/pt/${s}`,
        "x-default": `${base}/files/${s}`,
      };
      return [
        {
          url: `${base}/files/${s}`,
          lastModified: now,
          changeFrequency: "weekly" as const,
          priority: slug ? 0.85 : 0.95,
          alternates: { languages: langs },
        },
        {
          url: `${base}/files/ko/${s}`,
          lastModified: now,
          changeFrequency: "weekly" as const,
          priority: slug ? 0.8 : 0.9,
          alternates: { languages: langs },
        },
        ...(!slug
          ? ["ja", "it", "fr", "de", "zh-tw", "pl", "es", "pt"].map((lc) => ({
              url: `${base}/files/${lc}/`,
              lastModified: now,
              changeFrequency: "weekly" as const,
              priority: 0.9,
              alternates: { languages: langs },
            }))
          : []),
      ];
    }),
  ];
}
