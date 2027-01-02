import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMeta, siteUrl, webApplicationJsonLd } from "@webapp/seo";
import { AdSlot } from "@webapp/ui";
import { getKeywordHub, KEYWORD_HUBS } from "../../../../lib/keywordHubData";
import { KeywordWorkbench } from "../../../../components/KeywordWorkbench";
import styles from "../../../../components/KeywordWorkbench.module.css";

export function generateStaticParams() {
  return KEYWORD_HUBS.map((h) => ({ slug: h.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const hub = getKeywordHub(params.slug);
  if (!hub) return { title: "뚝딱 도구 허브" };

  const alternates: Partial<Record<"ko" | "en", string>> = {};
  if (hub.locale === "ko") {
    alternates.ko = `/k/${hub.slug}`;
    if (hub.altSlug) alternates.en = `/k/${hub.altSlug}`;
  } else {
    alternates.en = `/k/${hub.slug}`;
    if (hub.altSlug) alternates.ko = `/k/${hub.altSlug}`;
  }

  return buildMeta({
    title: hub.seoTitle,
    description: hub.seoDesc,
    keywords: hub.keywords,
    path: `/k/${hub.slug}`,
    locale: hub.locale,
    ogImage: "/og",
    alternates,
  });
}

export default function KeywordHubPage({ params }: { params: { slug: string } }) {
  const hub = getKeywordHub(params.slug);
  if (!hub) notFound();

  const isKo = hub.locale === "ko";
  const base = siteUrl();

  const jsonLd = [
    webApplicationJsonLd({
      name: hub.h1,
      description: hub.seoDesc,
      path: `/k/${hub.slug}`,
      category: "UtilitiesApplication",
      inLanguage: isKo ? "ko-KR" : "en-US",
    }),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: isKo ? "뚝딱 홈" : "ddukkit Home", item: isKo ? base : `${base}/en` },
        { "@type": "ListItem", position: 2, name: hub.badge, item: `${base}/k/${hub.slug}` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: hub.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  const relatedHubs = hub.relatedSlugs
    .map((s) => getKeywordHub(s))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <main className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 상단 내비게이션 */}
      <nav className={styles.topNav} aria-label="breadcrumb">
        <div className={styles.crumbs}>
          <a href={isKo ? "/" : "/en"}>← {isKo ? "뚝딱 홈" : "ddukkit Home"}</a>
          <span>/</span>
          <a href={isKo ? "/files/ko/" : "/files/"}>{isKo ? "파일금고 52종" : "VaultFile 52"}</a>
          <span>·</span>
          <a href={isKo ? "/files/ko/word-byte-token-counter/" : "/files/word-byte-token-counter/"}>{isKo ? "글자수·토큰" : "Word/Token"}</a>
          <span>·</span>
          <a href={isKo ? "/files/ko/vs/" : "/files/vs/"}>{isKo ? "타사 비교" : "Compare (vs)"}</a>
          <span>·</span>
          <a href={isKo ? "/files/ko/pro/" : "/files/pro/"}>{isKo ? "Pro ($29)" : "Pro ($29)"}</a>
          <span>·</span>
          <a href="/font">{isKo ? "폰트공방" : "Font Studio"}</a>
          <span>·</span>
          <a href="/textmoji">{isKo ? "이모티콘공방" : "Textmoji"}</a>
          <span>·</span>
          <a href="/geulkkumi/">{isKo ? "글꾸미" : "Geulkkumi"}</a>
        </div>
        {hub.altSlug ? (
          <a className={styles.langLink} href={`/k/${hub.altSlug}`}>
            {isKo ? "🌐 English Version" : "🌐 한국어 버전"}
          </a>
        ) : null}
      </nav>

      {/* 히어로 */}
      <header className={styles.hero}>
        <span className={styles.badge}>{hub.badge}</span>
        <h1 className={`display ${styles.h1}`}>{hub.h1}</h1>
        <p className={styles.lead}>{hub.lead}</p>
      </header>

      {/* 인터랙티브 실시간 작업대 */}
      <KeywordWorkbench mode={hub.mode} locale={hub.locale} defaultInput={hub.defaultInput} />

      {/* 전용 스튜디오 연결 CTA */}
      <section className={styles.ctaGrid} aria-label={isKo ? "연관 스튜디오 바로가기" : "Connected Studios"}>
        <a className={styles.ctaCard} href={hub.ctaPrimary.href}>
          <strong>{hub.ctaPrimary.label} →</strong>
          <span>{hub.ctaPrimary.desc}</span>
        </a>
        <a className={styles.ctaCard} href={hub.ctaSecondary.href}>
          <strong>{hub.ctaSecondary.label} →</strong>
          <span>{hub.ctaSecondary.desc}</span>
        </a>
      </section>

      {/* 왜 뚝딱이 다른 사이트보다 나은가 */}
      <section className={styles.highlights} aria-label={isKo ? "핵심 장점" : "Key Advantages"}>
        {hub.highlights.map((hl) => (
          <div key={hl.title} className={styles.hlBox}>
            <h3>
              {hl.icon} {hl.title}
            </h3>
            <p>{hl.body}</p>
          </div>
        ))}
      </section>

      {/* 경쟁 사이트 비교표 */}
      <section className={styles.guideSec}>
        <h2>{isKo ? "📊 기존 특수문자·폰트 사이트와 무엇이 다른가요?" : "📊 How DDUkkit Compares to Other Sites"}</h2>
        <div className={styles.tableWrap}>
          <table className={styles.compTable}>
            <thead>
              <tr>
                <th>{isKo ? "비교 항목" : "Feature"}</th>
                <th>{isKo ? "뚝딱 (ddukkit.com)" : "ddukkit.com"}</th>
                <th>{isKo ? "일반 폰트·특수문자 사이트" : "Typical Font/Symbol Sites"}</th>
              </tr>
            </thead>
            <tbody>
              {hub.comparison.map((row) => (
                <tr key={row.feature}>
                  <td>{row.feature}</td>
                  <td className={styles.ddukCell}>{row.ddukkit}</td>
                  <td>{row.others}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 실전 가이드 본문 */}
      <article className={styles.guideSec}>
        {hub.guideSections.map((sec) => (
          <section key={sec.h}>
            <h2>{sec.h}</h2>
            {sec.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {sec.bullets && sec.bullets.length > 0 ? (
              <ul>
                {sec.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </article>

      {/* FAQ */}
      <section>
        <h2 style={{ fontSize: "1.32rem", marginBottom: 14 }}>
          {isKo ? "❓ 자주 묻는 질문 (FAQ)" : "❓ Frequently Asked Questions"}
        </h2>
        <div className={styles.faqList}>
          {hub.faqs.map((f, i) => (
            <details key={f.q} className={styles.faqItem} open={i < 2}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 광고 슬롯 (작업대 밖, 하단 본문 아래 배치) */}
      <AdSlot />

      {/* 연관 키워드 허브 교차 링크 */}
      <section style={{ marginTop: 32 }}>
        <h2 style={{ fontSize: "1.12rem", marginBottom: 10 }}>
          {isKo ? "🔗 함께 쓰면 좋은 뚝딱 도구" : "🔗 Related Free Tools on ddukkit"}
        </h2>
        <div className={styles.relatedGrid}>
          {relatedHubs.map((rh) => (
            <a key={rh.slug} href={`/k/${rh.slug}`} className={styles.relatedChip}>
              {rh.badge}
            </a>
          ))}
          <a href={isKo ? "/files/ko/" : "/files/"} className={styles.relatedChip}>
            {isKo ? "🔒 파일금고 52종 (10개국 · 743페이지)" : "🔒 VaultFile 52 Tools (10 Langs · 743 Pages)"}
          </a>
          <a href={isKo ? "/files/ko/pro/" : "/files/pro/"} className={styles.relatedChip}>
            {isKo ? "⚡ VaultFile Pro 평생 패스 ($29 · 500개 일괄·무광고)" : "⚡ VaultFile Pro Lifetime Pass ($29 · No Sub)"}
          </a>
          <a href={isKo ? "/files/ko/word-byte-token-counter/" : "/files/word-byte-token-counter/"} className={styles.relatedChip}>
            {isKo ? "🔢 글자수·바이트·LLM 토큰 계산기" : "🔢 Word, Byte & LLM Token Counter"}
          </a>
          <a href={isKo ? "/files/ko/text-code-diff-checker/" : "/files/text-code-diff-checker/"} className={styles.relatedChip}>
            {isKo ? "🔀 텍스트·계약서 Diff 비교기" : "🔀 Visual Text & Code Diff"}
          </a>
          <a href={isKo ? "/files/ko/json-jwt-formatter/" : "/files/json-jwt-formatter/"} className={styles.relatedChip}>
            {isKo ? "🧩 로컬 JWT·JSON·YAML 포맷터" : "🧩 Offline JSON/YAML & JWT Decoder"}
          </a>
          <a href={isKo ? "/files/ko/vs/" : "/files/vs/"} className={styles.relatedChip}>
            {isKo ? "⚖️ iLovePDF·Smallpdf 비교 (vs)" : "⚖️ VaultFile vs iLovePDF / Smallpdf"}
          </a>
          <a href={isKo ? "/files/ko/guides/" : "/files/guides/"} className={styles.relatedChip}>
            {isKo ? "📚 무업로드 실전 가이드 12편" : "📚 Zero-Upload Practical Guides"}
          </a>
          <a href={isKo ? "/" : "/en"} className={styles.relatedChip}>
            {isKo ? "🏠 뚝딱 전체 서비스 보기" : "🏠 All ddukkit Apps & Games"}
          </a>
        </div>
      </section>
    </main>
  );
}
