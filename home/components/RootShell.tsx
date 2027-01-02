import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Noto_Sans_KR, Quicksand, Nanum_Pen_Script, Caveat } from "next/font/google";
import { siteUrl, htmlLang, siteVerification } from "@webapp/seo";
import { SiteScripts } from "@webapp/ui";
import type { Locale } from "../lib/i18n";
import { getDictionary } from "../lib/i18n";
import { SafeEmail } from "./SafeEmail";
import "../app/globals.css";

// 폰트앱과 동일한 타이포(self-host): 본문/UI=Noto Sans KR, 디스플레이=Quicksand(둥근 산세리프).
const sansKr = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-sans",
});
const display = Quicksand({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-display",
});
// 썸네일 전용 손글씨체 — "내 글씨가 이렇게 나와요"를 진짜처럼 보여주려고.
// 한글 손글씨(나눔손글씨 펜) + 라틴 필기체(Caveat). 본문엔 안 쓰고 썸네일에만.
const penKr = Nanum_Pen_Script({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  variable: "--font-hand-kr",
});
const scriptLatin = Caveat({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  variable: "--font-hand-latin",
});

/** 로케일별 루트 레이아웃 메타데이터(title 템플릿·description). */
export function rootMetadata(locale: Locale): Metadata {
  const t = getDictionary(locale);
  const template = locale === "ko" ? "%s · 뚝딱 (ddukkit)" : "%s · ddukkit";
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: t.hub.seo.title, template },
    description: t.hub.seo.description,
    // 검색엔진 소유확인 메타(환경변수 있을 때만 출력) + AdSense 게시자 메타 선언.
    verification: siteVerification(),
    other: {
      "google-adsense-account": "ca-pub-9828999554814217",
    },
  };
}

const FALLBACK_ADS_CLIENT = "ca-pub-9828999554814217";
const FALLBACK_GA_ID = "G-PL3FR4TCB9";

/** `<html lang>`를 로케일에 맞춰 렌더하는 공용 루트 셸. ko/en 그룹이 공유. */
export function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const hasEnvAds = /^ca-pub-\d+$/.test((process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "").trim());
  const hasEnvGa = /^[A-Za-z0-9-]+$/.test((process.env.NEXT_PUBLIC_GA_ID || "").trim());
  return (
    <html
      lang={htmlLang(locale)}
      className={`${sansKr.variable} ${display.variable} ${penKr.variable} ${scriptLatin.variable}`}
      suppressHydrationWarning
    >
      <body>
        {/* 테마 부트 — hydration 전에 저장된 수동 테마(data-theme)를 선반영해 깜빡임 방지. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('ddukkit-theme');if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();",
          }}
        />
        {/* 광고·분석 스크립트 — env 설정 시 SiteScripts 사용, 웹 루트(home)에서 env 누락 시 공식 공개 ID로 자동 보완(중복 로드 방지). */}
        <SiteScripts />
        {!hasEnvGa ? (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${FALLBACK_GA_ID}`} />
            <script
              dangerouslySetInnerHTML={{
                __html:
                  "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}" +
                  `gtag('js',new Date());gtag('config','${FALLBACK_GA_ID}');`,
              }}
            />
          </>
        ) : null}
        {!hasEnvAds ? (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${FALLBACK_ADS_CLIENT}`}
            crossOrigin="anonymous"
          />
        ) : null}
        {children}
        {/* 사이트 전역 푸터 — 읽을 수 있는 콘텐츠/정책 페이지로 내부 링크(발견성·SEO). */}
        <footer
          style={{
            borderTop: "1px solid rgba(128,128,128,.18)",
            marginTop: 56,
            padding: "26px 20px 40px",
            fontSize: ".9rem",
            textAlign: "center",
            opacity: 0.9,
          }}
        >
          <nav
            aria-label="footer"
            style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center", marginBottom: 10 }}
          >
            <a href={locale === "ko" ? "/" : "/en"}>{locale === "ko" ? "홈" : "Home"}</a>
            <a href={locale === "ko" ? "/files/ko/" : "/files/"}>{locale === "ko" ? "파일금고 (52종)" : "VaultFile (52 Tools)"}</a>
            <a href={locale === "ko" ? "/files/ko/pro/" : "/files/pro/"}>Pro ($29)</a>
            <a href={locale === "ko" ? "/k/insta-font" : "/k/fancy-text-en"}>{locale === "ko" ? "인스타 폰트" : "Fancy Fonts"}</a>
            <a href={locale === "ko" ? "/k/kaomoji" : "/k/kaomoji-en"}>{locale === "ko" ? "카오모지" : "Kaomoji"}</a>
            <a href={locale === "ko" ? "/k/handwriting-font" : "/k/handwriting-font-en"}>{locale === "ko" ? "손글씨 폰트" : "Handwriting Font"}</a>
            <a href={locale === "ko" ? "/files/ko/guides/" : "/files/guides/"}>{locale === "ko" ? "파일 가이드" : "Guides"}</a>
            <a href="/files/mcp/">AI MCP</a>
            <a href="/about">{locale === "ko" ? "소개" : "About"}</a>
            <a href="/faq">FAQ</a>
            <a href="/stories">{locale === "ko" ? "읽을거리" : "Stories"}</a>
            <a href={locale === "ko" ? "/privacy" : "/en/privacy"}>{locale === "ko" ? "개인정보처리방침" : "Privacy"}</a>
            <a href={locale === "ko" ? "/terms" : "/en/terms"}>{locale === "ko" ? "이용약관" : "Terms"}</a>
          </nav>
          <div style={{ opacity: 0.65 }}>© ddukkit · {locale === "ko" ? "문의" : "Contact"} <SafeEmail user="contact" domain="ddukkit.com" /></div>
        </footer>
      </body>
    </html>
  );
}
