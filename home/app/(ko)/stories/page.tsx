import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { ARTICLES } from "./articles";
import { Cover } from "./cover";

export const metadata: Metadata = {
  title: "실전 가이드 & 읽을거리 — 폰트·특수문자·무업로드 보안·원격·게임 노트",
  description:
    "인스타 폰트·카오모지 깨짐 방지, 공백 특수문자(U+3164·U+2800), 무료 손글씨 TTF 제작, 무업로드 PDF 보안, 30fps 원격 제어, 오프라인 도트 게임 개발기부터 밸런스 게임·클릭 속도 테스트까지 뚝딱의 원본 실용 가이드 모음.",
  keywords: [
    "인스타 폰트 깨짐", "공백 특수문자", "손글씨 폰트 만들기", "PDF 100KB 압축",
    "클릭속도테스트", "밸런스게임 질문", "윈도우 원격 데스크톱", "오프라인 도트 게임",
  ],
  alternates: { canonical: "/stories" },
};

const wrap: CSSProperties = { maxWidth: 760, margin: "0 auto", padding: "36px 20px 72px", lineHeight: 1.8 };
const nav: CSSProperties = { display: "flex", gap: 14, flexWrap: "wrap", margin: "8px 0 28px", fontSize: ".95rem" };
const card: CSSProperties = {
  display: "block", border: "1px solid rgba(128,128,128,.2)", borderRadius: 14,
  padding: "16px 18px", margin: "12px 0", textDecoration: "none", color: "inherit",
};
const badge: CSSProperties = {
  display: "inline-block", fontSize: ".72rem", fontWeight: 700, padding: "2px 8px",
  borderRadius: 999, background: "rgba(128,128,128,.14)", marginBottom: 8,
};
const h2: CSSProperties = { fontSize: "1.2rem", marginTop: 34 };

// 실용 가이드(검색 유입용)와 떡밥 문화 에세이를 분리해 보여 준다.
function Card({ a }: { a: (typeof ARTICLES)[number] }) {
  return (
    <a href={`/stories/${a.slug}`} style={card}>
      <Cover emoji={a.emoji} color={a.color} id={a.slug} height={110} />
      <span style={{ ...badge, marginTop: 12 }}>{a.tag ?? "떡밥 문화"}</span>
      <div style={{ fontSize: "1.12rem", fontWeight: 700 }}>{a.title}</div>
      <div style={{ opacity: 0.8, marginTop: 6 }}>{a.desc}</div>
      <div style={{ opacity: 0.55, fontSize: ".82rem", marginTop: 6 }}>읽는 데 {a.read}</div>
    </a>
  );
}

export default function StoriesIndex() {
  // 최신 2026-12 심층 실용 가이드를 상단에 우선 배치
  const guides = [...ARTICLES.filter((a) => a.tag === "실용 가이드")].reverse();
  const culture = ARTICLES.filter((a) => a.tag !== "실용 가이드");
  return (
    <main style={wrap}>
      <p style={nav}>
        <a href="/">← 뚝딱 홈</a><a href="/files/ko/">파일금고 52종</a><a href="/files/ko/vs/">타사 비교</a><a href="/files/ko/guides/">실전 가이드</a><a href="/k/insta-font">인스타 폰트·카오모지</a><a href="/about">스튜디오 소개</a><a href="/faq">FAQ</a>
      </p>
      <h1 className="display" style={{ fontSize: "2rem" }}>실전 가이드 &amp; 읽을거리</h1>
      <p>인스타 폰트·카오모지 깨짐 방지, 공백 특수문자 원리, 무료 손글씨 TTF 제작, 무업로드 PDF·AI 보안, 자체 호스팅 원격과 게임 개발 노트까지 바로 써먹는 실용 가이드를 모았습니다.</p>

      {guides.length > 0 && (
        <>
          <h2 style={h2}>🛠️ 실용 가이드 ({guides.length}편)</h2>
          {guides.map((a) => <Card key={a.slug} a={a} />)}
        </>
      )}

      <h2 style={h2}>💬 떡밥 문화 이야기 ({culture.length}편)</h2>
      {culture.map((a) => <Card key={a.slug} a={a} />)}

      <nav aria-label="뚝딱 주요 도구 바로가기" style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}>
        <a href="/files/ko/">🔒 파일금고 52종 →</a>
        <a href="/k/insta-font">✨ 인스타 폰트 42종 →</a>
        <a href="/k/kaomoji">ʕ•ᴥ•ʔ 카오모지 300+ →</a>
        <a href="/k/blank-text">⬜ 공백 특수문자 →</a>
        <a href="/font">✍️ 손글씨 폰트공방 →</a>
        <a href="/gwangclick/">⚡ 광클대전 →</a>
      </nav>
    </main>
  );
}
