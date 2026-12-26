import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { siteUrl } from "@webapp/seo";

export const metadata: Metadata = {
  title: "스튜디오 소개 — 뚝딱 (ddukkit × SummonPet Studio)",
  description:
    "뚝딱(ddukkit.com)과 SummonPet Studio가 직접 설계·운영하는 52종 무업로드 파일금고(VaultFile · 10개국 733페이지), 손글씨 폰트·카오모지·인스타 폰트 허브, 오프라인 유료 도트 게임(별그물 고양이단·서몬펫), 30fps 원격+AI 허브(FleetAI Console)와 운영 철학을 소개합니다.",
  alternates: { canonical: "/about" },
};

const wrap: CSSProperties = { maxWidth: 820, margin: "0 auto", padding: "36px 20px 76px", lineHeight: 1.85 };
const h2: CSSProperties = { marginTop: 38, fontSize: "1.38rem", borderBottom: "1px solid rgba(128,128,128,.2)", paddingBottom: 8 };
const h3: CSSProperties = { marginTop: 22, fontSize: "1.12rem" };
const nav: CSSProperties = { display: "flex", gap: 14, flexWrap: "wrap", margin: "8px 0 28px", fontSize: ".95rem" };
const cardGrid: CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14, margin: "16px 0 24px" };
const box: CSSProperties = { border: "1px solid rgba(128,128,128,.22)", borderRadius: 14, padding: "14px 16px" };

export default function AboutPage() {
  const base = siteUrl();
  const orgLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "뚝딱(ddukkit.com) × SummonPet Studio 소개",
    url: `${base}/about`,
    mainEntity: {
      "@type": "Organization",
      name: "DDUkkit × SummonPet Studio",
      url: base,
      email: "contact@ddukkit.com",
      sameAs: [
        "https://github.com/yonggunyoung/todayfeelgood",
        "https://github.com/yonggunyoung/vaultfile-mcp",
        "https://github.com/yonggunyoung/fleetai-console",
      ],
    },
  };

  return (
    <main style={wrap}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
      <p style={nav}>
        <a href="/">← 뚝딱 홈</a>
        <a href="/files/ko/">파일금고 52종</a>
        <a href="/files/ko/vs/">타사 비교</a>
        <a href="/files/ko/guides/">실전 가이드</a>
        <a href="/k/insta-font">인스타 폰트·카오모지</a>
        <a href="/faq">자주 묻는 질문</a>
        <a href="/stories">실전 가이드</a>
      </p>

      <h1 className="display" style={{ fontSize: "2.1rem", lineHeight: 1.25 }}>
        뚝딱(ddukkit.com) × SummonPet Studio 소개
      </h1>
      <p style={{ marginTop: 14 }}>
        <strong>뚝딱(ddukkit.com)</strong>은 독립 소프트웨어·게임 개발 스튜디오{" "}
        <strong>SummonPet Studio</strong>가 직접 기획·개발·운영하는 통합 웹 유틸리티·창작 도구·게임 허브입니다.
        불필요한 회원가입, 강제 월 구독, 개인 파일을 외부 서버로 전송하는 불안한 클라우드 구조를 배제하고,{" "}
        <strong>브라우저에서 즉시 동작하는 무업로드 실용 도구</strong>와{" "}
        <strong>광고·인터넷 없이 쾌적한 오프라인 유료 게임 및 원격 소프트웨어</strong>를 한곳에서 제공합니다.
      </p>

      <h2 style={h2}>운영 중인 핵심 서비스 라인업</h2>

      <h3 style={h3}>1. 🔒 파일금고 (VaultFile Studio) — 52종 무업로드 파일·프라이버시 도구 (10개국 733페이지)</h3>
      <p>
        여권·계약서 PDF 100KB 정밀 압축, PDF 수정본 시각적 Diff 비교, ChatGPT/Claude 프롬프트 개인정보(주민번호·카드번호·API키) 자동 마스킹,
        아이폰 사진 GPS/EXIF 무손실 삭제, 은행 OFX/QBO → 회계 CSV 변환, 동영상 MP4 → GIF 변환, 배경 제거, 로컬 JWT·Diff·글자수·암호학 키 생성 등 52종 도구를{" "}
        <strong>서버 업로드 0바이트(100% 브라우저 메모리 연산)</strong>로 제공합니다. 페이지를 연 뒤 오프라인 모드에서도 그대로 동작하며
        한국어·영어·일본어·스페인어·독일어·포르투갈어 6개 국어와 오픈소스 로컬 MCP 서버(<code>vaultfile-mcp</code>)까지 지원합니다.{" "}
        <a href="/files/ko/">파일금고 바로가기 →</a>
      </p>

      <h3 style={h3}>2. ✍️ 폰트공방 · 이모티콘공방 · 글꾸미 &amp; 세부 키워드 허브</h3>
      <p>
        마우스나 손가락으로 직접 글자를 그려 진짜 내 손글씨 <strong>TTF·WOFF 폰트 파일</strong>을 무료로 제작하는{" "}
        <a href="/font">폰트공방</a>, iOS·카카오톡·게임 호환성을 검증한 42종{" "}
        <a href="/k/insta-font">인스타 폰트 변환기</a>, 300+{" "}
        <a href="/k/kaomoji">귀여운 카오모지</a>·<a href="/k/special-symbols">특수기호</a>·
        <a href="/k/blank-text">공백 특수문자(U+3164/U+2800)</a>, 그리고 사진을 점자(브라유 ⣿) 도트아트로 바꾸는{" "}
        <a href="/geulkkumi/">글꾸미</a>와 절차적 조합 <a href="/textmoji">이모티콘공방</a>을 운영합니다.
      </p>

      <h3 style={h3}>3. 🛠️ FleetAI Console — 30fps 자체 호스팅 원격 데스크톱 + 멀티PC AI 허브</h3>
      <p>
        포트 개방이나 월 구독료 없이 내 윈도우 PC를 30fps H.264로 원격 제어하고, 스마트폰이나 웹 브라우저에서 여러 PC의
        Claude Code·Codex·Antigravity·Gemini 에이전트를 한 번에 관제하는 프로 유틸리티입니다. 2대까지 무료로 시작할 수 있으며
        평생 라이선스(Pro)를 투명한 정가로 제공합니다.{" "}
        <a href="https://yonggunyoung.github.io/fleetai-console/" target="_blank" rel="noopener noreferrer">
          공식 페이지 보기 →
        </a>
      </p>

      <h3 style={h3}>4. 🎮 SummonPet Studio 오프라인 게임 &amp; 생활 웹앱</h3>
      <p>
        30초 강제 광고나 확률형 과금 없이 비행기 모드에서도 6개 우주 행성을 탐험하는 상용 도트 낚시 게임{" "}
        <a href="https://yonggunyoung.github.io/startrawl/" target="_blank" rel="noopener noreferrer">
          별그물 고양이단 (Startrawl Cats · MS Store)
        </a>
        , 60fps 16-bit 3D 데스크톱·방송 펫 컴패니언{" "}
        <a href="https://yonggunyoung.github.io/summonpet/" target="_blank" rel="noopener noreferrer">
          서몬펫 (SummonPet · Windows/Chrome/Edge)
        </a>
        , 그리고 브라우저에서 링크 하나로 바로 즐기는 <a href="/gwangclick/">광클대전</a>과 영수증 기반 냉장고 관리{" "}
        <a href="/cold-secretary/">냉비서</a>를 함께 운영합니다.
      </p>

      <h2 style={h2}>뚝딱의 4대 설계 및 운영 원칙</h2>
      <div style={cardGrid}>
        <div style={box}>
          <strong>🛡️ 서버 전송 0% 프라이버시</strong>
          <p style={{ marginTop: 6, fontSize: ".93rem", opacity: 0.86 }}>
            파일금고·도트아트·폰트 제작은 사용자 브라우저 메모리에서 완결되며 개인 파일이나 문서를 외부 서버에 저장하지 않습니다.
          </p>
        </div>
        <div style={box}>
          <strong>💎 무료·유료 투명 구분</strong>
          <p style={{ marginTop: 6, fontSize: ".93rem", opacity: 0.86 }}>
            핵심 웹 도구(52종 파일 도구·폰트·특수문자·카오모지)는 무료로 개방하고, 별도 패키징된 유료 게임·Pro 패스는 가격과 플랫폼을 명확히 표시합니다.
          </p>
        </div>
        <div style={box}>
          <strong>📚 검수된 원본 가이드 콘텐츠</strong>
          <p style={{ marginTop: 6, fontSize: ".93rem", opacity: 0.86 }}>
            단순 기능 나열에 그치지 않고, 유니코드 호환성·파일 보안·원격 아키텍처·오프라인 게임 설계 노하우를 직접 집필해 공개합니다.
          </p>
        </div>
        <div style={box}>
          <strong>🚫 비침해형 광고 운영</strong>
          <p style={{ marginTop: 6, fontSize: ".93rem", opacity: 0.86 }}>
            작업 버튼·복사 동선을 가리거나 클릭을 유도하는 팝업·전면 광고를 쓰지 않으며, Google AdSense 정책을 준수하는 콘텐츠 하단 위주로 운영합니다.
          </p>
        </div>
      </div>

      <h2 style={h2}>운영자 정보 및 문의처</h2>
      <ul>
        <li><strong>운영 스튜디오</strong>: 뚝딱 (ddukkit.com) × SummonPet Studio</li>
        <li><strong>공식 지원 및 제휴 이메일</strong>:{" "}
          <a href="mailto:contact@ddukkit.com">contact@ddukkit.com</a> /{" "}
          <a href="mailto:yonggunyoung@gmail.com">yonggunyoung@gmail.com</a>
        </li>
        <li><strong>오픈소스 저장소</strong>:{" "}
          <a href="https://github.com/yonggunyoung" target="_blank" rel="noopener noreferrer">
            github.com/yonggunyoung
          </a>
        </li>
        <li><strong>응답 기준</strong>: 기술 지원·버그 제보·저작권·비즈니스 제휴 문의는 영업일 기준 3일 이내 회신합니다.</li>
      </ul>
    </main>
  );
}
