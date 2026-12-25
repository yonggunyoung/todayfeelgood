import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { buildMeta, webApplicationJsonLd } from "@webapp/seo";
import { localeFromHeaders } from "@webapp/i18n";
import { BrushDivider, Mascot, Sticker } from "@webapp/ui";
import { SiteHeader, SiteFooter } from "../components/SiteChrome";
import { getDict } from "../lib/i18n";
import styles from "./landing.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = localeFromHeaders(headers());
  const t = getDict(locale).meta;
  return buildMeta({
    title: t.landingTitle,
    description: t.landingDescription,
    keywords: t.landingKeywords,
    path: "/textmoji",
    locale,
    alternates: { ko: "/textmoji", en: "/textmoji" },
  });
}

// 정적 미리보기 — "검색엔 없는, 조합으로 만드는 것"을 한눈에.
const SAMPLES = [
  { t: "ʕ•ᴥ•ʔ", p: "var(--candy-coral)" },
  { t: "(◕‿◕✿)", p: "var(--candy-plum)" },
  { t: "(╯°□°)╯", p: "var(--candy-butter)" },
  { t: "( •̀ω•́ )", p: "var(--candy-mint)" },
  { t: "\\(^▽^)/", p: "var(--candy-coral)" },
  { t: "(づ｡◕‿◕｡)づ", p: "var(--candy-mint)" },
];

export default function LandingPage() {
  const locale = localeFromHeaders(headers());
  const dict = getDict(locale);
  const t = dict.landing;
  const isKo = locale === "ko";
  const faqs = isKo
    ? [
        {
          q: "다른 카오모지 사이트와 이모티콘공방은 무엇이 다른가요?",
          a: "고정된 목록만 나열하는 대신 눈·입·볼터치·팔·꾸밈 기호를 절차적으로 조합해 세상에 없는 텍스트 이모티콘을 무한 생성하며, 모든 결과에 iOS·카카오톡·게임 호환성 안전등급(🟢🟡🔴)을 표시합니다.",
        },
        {
          q: "아이폰·카카오톡·인스타그램에서 복사해도 깨지지 않나요?",
          a: "네. 🟢 안전 등급으로 필터링하면 아이폰, 갤럭시, 카카오톡, 인스타그램, 디스코드에서 네모(□) 깨짐 없이 깔끔하게 표시되는 표준 유니코드만 골라 원탭 복사할 수 있습니다.",
        },
        {
          q: "인스타 폰트 변환이나 공백 특수문자도 함께 쓸 수 있나요?",
          a: "네! 스튜디오 내부의 멋글씨·꾸미기 탭뿐만 아니라 뚝딱 세부 허브(/k/insta-font, /k/kaomoji, /k/special-symbols, /k/blank-text)에서 42종 폰트·300+ 기호·공백 문자 조합함까지 무료로 이용할 수 있습니다.",
        },
      ]
    : [
        {
          q: "How is Textmoji Workshop different from static kaomoji lists?",
          a: "Instead of repeating the same old list, Textmoji procedurally combines eyes, mouths, cheeks, and arms to generate fresh emoticons on demand — with automatic iOS/Android/Discord breakage safety grades.",
        },
        {
          q: "Are these text emoticons free for Instagram, Discord & Twitch?",
          a: "Yes — 100% free, zero signup, runs entirely in your browser, and standard Unicode has no copyright restrictions.",
        },
      ];
  const jsonLd = [
    webApplicationJsonLd({
      name: dict.meta.appName,
      description: dict.meta.jsonLdDescription,
      path: "/textmoji",
      category: "DesignApplication",
    }),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader
        dict={dict}
        right={
          <Link href="/studio" className={styles.headerCta}>
            {t.headerCta}
          </Link>
        }
      />

      <main>
        <section className={`container ${styles.hero}`}>
          <div>
            <p className={styles.eyebrow}>
              <Mascot mood="happy" size={28} still label="" />
              <span>{t.eyebrow}</span>
            </p>
            <h1 className={`display ${styles.headline}`}>{t.headline}</h1>
            <p className={styles.lede}>{t.lede}</p>
            <div className={styles.heroActions}>
              <Link href="/studio" className={styles.primary}>
                {t.primaryCta}
              </Link>
              <a href="#how" className={styles.secondary}>
                {t.secondaryCta}
              </a>
            </div>
          </div>

          <div className={styles.previewCard} aria-label={t.previewAria}>
            <Sticker variant="tape" rotate={-4} color="var(--candy-butter)" className={styles.previewTape}>
              {t.previewTape}
            </Sticker>
            <div className={styles.previewGrid}>
              {SAMPLES.map((s, i) => (
                <span
                  key={i}
                  className={styles.face}
                  style={{ ["--paper" as string]: s.p }}
                  aria-hidden
                >
                  {s.t}
                </span>
              ))}
            </div>
            <p className={styles.previewNote}>{t.previewNote}</p>
          </div>
        </section>

        <section className={styles.band} aria-label={t.bandAria}>
          <div className={`container ${styles.bandInner}`}>
            <Sticker variant="sticker" rotate={-3} color="var(--candy-coral)" className={styles.bandSticker}>
              {t.bandSticker}
            </Sticker>
            <div className={styles.steps}>
              <div>
                <span className={styles.stepNum}>{t.step1Num}</span>
                <h3 className={`display ${styles.stepTitle}`}>{t.step1Title}</h3>
                <p className={styles.stepBody}>{t.step1Body}</p>
              </div>
              <div>
                <span className={styles.stepNum}>{t.step2Num}</span>
                <h3 className={`display ${styles.stepTitle}`}>{t.step2Title}</h3>
                <p className={styles.stepBody}>{t.step2Body}</p>
              </div>
              <div>
                <span className={styles.stepNum}>{t.step3Num}</span>
                <h3 className={`display ${styles.stepTitle}`}>{t.step3Title}</h3>
                <p className={styles.stepBody}>{t.step3Body}</p>
              </div>
            </div>
          </div>
        </section>

        <div className={`container ${styles.dividerWrap}`} aria-hidden>
          <BrushDivider />
        </div>

        <section id="how" className={`container ${styles.how}`}>
          <div className={styles.howCard}>
            <Mascot mood="love" size={96} className={styles.howMascot} label="" />
            <div>
              <h2 className={`display ${styles.howTitle}`}>{t.howTitle}</h2>
              <p className={styles.howBody}>{t.howBody}</p>
              <Link href="/studio" className={styles.howCta}>
                {t.howCta}
              </Link>
            </div>
          </div>
        </section>

        <section
          className="container"
          style={{ padding: "12px 0 56px", maxWidth: 860, lineHeight: 1.75 }}
          aria-label={isKo ? "자주 묻는 질문 및 연관 도구" : "FAQ and Related Tools"}
        >
          <h2 className="display" style={{ fontSize: "1.35rem", marginBottom: 14 }}>
            {isKo ? "자주 묻는 질문 & 함께 쓰는 뚝딱 도구" : "FAQ & Related Free Tools"}
          </h2>
          <div style={{ display: "grid", gap: 10, marginBottom: 24 }}>
            {faqs.map((f) => (
              <details
                key={f.q}
                open
                style={{
                  border: "1px solid rgba(128,128,128,.22)",
                  borderRadius: 14,
                  padding: "12px 16px",
                }}
              >
                <summary style={{ fontWeight: 700, cursor: "pointer" }}>{f.q}</summary>
                <p style={{ marginTop: 8, opacity: 0.85, fontSize: ".95rem" }}>{f.a}</p>
              </details>
            ))}
          </div>
          <nav
            aria-label={isKo ? "연관 키워드 허브" : "Related Keyword Hubs"}
            style={{ display: "flex", flexWrap: "wrap", gap: 10, fontSize: ".92rem" }}
          >
            <a href={isKo ? "/k/kaomoji" : "/k/kaomoji-en"} style={{ padding: "7px 13px", borderRadius: 999, border: "1px solid rgba(128,128,128,.25)", textDecoration: "none", color: "inherit", fontWeight: 600 }}>
              {isKo ? "ʕ•ᴥ•ʔ 카오모지 300+ 원탭 복사" : "ʕ•ᴥ•ʔ 300+ Cute Kaomoji"}
            </a>
            <a href={isKo ? "/k/insta-font" : "/k/fancy-text-en"} style={{ padding: "7px 13px", borderRadius: 999, border: "1px solid rgba(128,128,128,.25)", textDecoration: "none", color: "inherit", fontWeight: 600 }}>
              {isKo ? "✨ 인스타 폰트 변환기 42종" : "✨ 40+ Fancy Fonts"}
            </a>
            <a href="/k/special-symbols" style={{ padding: "7px 13px", borderRadius: 999, border: "1px solid rgba(128,128,128,.25)", textDecoration: "none", color: "inherit", fontWeight: 600 }}>
              {isKo ? "♥ 하트·별·리본 특수기호" : "♥ Symbols & Dividers"}
            </a>
            <a href={isKo ? "/k/blank-text" : "/k/invisible-text-en"} style={{ padding: "7px 13px", borderRadius: 999, border: "1px solid rgba(128,128,128,.25)", textDecoration: "none", color: "inherit", fontWeight: 600 }}>
              {isKo ? "⬜ 공백 특수문자" : "⬜ Invisible Text"}
            </a>
            <a href="/geulkkumi/" style={{ padding: "7px 13px", borderRadius: 999, border: "1px solid rgba(128,128,128,.25)", textDecoration: "none", color: "inherit", fontWeight: 600 }}>
              {isKo ? "🎨 사진 도트아트 (글꾸미)" : "🎨 Dot Art (Geulkkumi)"}
            </a>
            <a href="/font" style={{ padding: "7px 13px", borderRadius: 999, border: "1px solid rgba(128,128,128,.25)", textDecoration: "none", color: "inherit", fontWeight: 600 }}>
              {isKo ? "✍️ 손글씨 TTF 폰트공방" : "✍️ Handwriting Font Studio"}
            </a>
            <a href={isKo ? "/" : "/en"} style={{ padding: "7px 13px", borderRadius: 999, border: "1px solid rgba(128,128,128,.25)", textDecoration: "none", color: "inherit", fontWeight: 600 }}>
              {isKo ? "🏠 뚝딱 전체 서비스" : "🏠 ddukkit Home"}
            </a>
          </nav>
        </section>
      </main>

      <SiteFooter dict={dict} />
    </>
  );
}
