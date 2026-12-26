import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";

export const metadata: Metadata = {
  title: "자주 묻는 질문(FAQ) — 뚝딱 (ddukkit)",
  description:
    "파일금고(VaultFile) 무업로드 보안 원리, 무료 손글씨 폰트 상업적 사용, 인스타 폰트·카오모지 깨짐 방지, 별그물 고양이단·서몬펫·FleetAI Console 구매 및 지원까지 자주 묻는 질문을 정리했습니다.",
  alternates: { canonical: "/faq" },
};

const wrap: CSSProperties = { maxWidth: 800, margin: "0 auto", padding: "36px 20px 76px", lineHeight: 1.85 };
const nav: CSSProperties = { display: "flex", gap: 14, flexWrap: "wrap", margin: "8px 0 28px", fontSize: ".95rem" };
const qStyle: CSSProperties = { marginTop: 26, fontSize: "1.12rem", fontWeight: 700 };

const FAQ_DATA = [
  {
    q: "뚝딱(ddukkit.com)의 웹 도구를 쓰려면 회원가입이나 결제가 필요한가요?",
    a: "아니요. 파일금고(VaultFile) 52종 파일 도구, 인스타 폰트 42종·카오모지 300+·특수기호·공백 특수문자 허브, 내 손글씨 TTF 폰트공방, 글꾸미, 광클대전, 냉비서의 모든 핵심 기능은 회원가입과 설치 없이 무료로 바로 사용할 수 있습니다.",
  },
  {
    q: "파일금고(VaultFile)에 여권 PDF나 은행 거래내역·개인 사진을 올려도 정말 안전한가요?",
    a: "네. 파일금고의 52종 도구는 서버로 파일을 전송하지 않고 100% 사용자 기기의 브라우저 메모리(WebAssembly·Canvas·WebCrypto·WebAudio) 내부에서만 연산합니다. 브라우저 개발자도구(F12)의 Network 탭을 열거나 인터넷 연결을 끊은(오프라인) 상태에서도 동일하게 동작하는 것을 직접 검증할 수 있습니다.",
  },
  {
    q: "직접 만든 손글씨 폰트(TTF/WOFF)를 유튜브·블로그·인쇄물 등 상업 용도로 써도 되나요?",
    a: "네. 폰트공방(/font)에서 사용자가 직접 그린 획으로 생성된 글자 영역의 권리는 전적으로 제작자 본인에게 있으며, 개인·상업적 용도 모두 자유롭게 활용할 수 있습니다. 그리지 않고 비워 둔 칸을 채우는 기본 글꼴 영역은 오픈 폰트 라이선스(OFL) 기반입니다.",
  },
  {
    q: "인스타 폰트·카오모지·특수문자가 아이폰이나 게임에서 네모(□□)로 깨지지는 않나요?",
    a: "뚝딱의 /k/insta-font, /k/kaomoji, /k/nickname-maker 도구는 iOS·안드로이드·카카오톡·게임 환경별 호환 배지와 ‘게임 안전(Game Safe)’ 필터를 제공합니다. 확장 4바이트 수학 기호를 지원하지 않는 게임에서는 게임 안전 필터를 켜면 깨짐 없는 문자만 골라 복사할 수 있습니다.",
  },
  {
    q: "별그물 고양이단, 서몬펫, FleetAI Console은 무료인가요, 유료인가요?",
    a: "유료 제품과 무료·프리미엄 제품을 명확하게 구분해 운영합니다. 별그물 고양이단(Startrawl Cats)은 Microsoft Store 정식 출시된 오프라인 유료 게임(₩5,900, iOS 심사중)이며, 서몬펫(SummonPet)과 FleetAI Console은 무료 버전으로 먼저 체험한 뒤 필요 시 평생 Pro 라이선스를 구매할 수 있습니다. 각 제품 카드에 가격과 공식 스토어 링크가 투명하게 표시되어 있습니다.",
  },
  {
    q: "광고는 어떤 방식으로 운영되나요?",
    a: "작업 버튼이나 복사·다운로드 동선을 방해하는 강제 팝업이나 낚시성 배너는 배치하지 않습니다. 서비스 서버와 유지보수 비용을 충당하기 위해 콘텐츠 하단 등 비침해적 영역 위주로 Google AdSense 정책에 맞춘 광고만 운영하며, 이용자는 Google 광고 설정에서 언제든 맞춤형 광고를 끌 수 있습니다.",
  },
  {
    q: "광클대전·냉비서 데이터는 어디에 저장되나요?",
    a: "최고 기록, 즐겨찾기, 냉장고 재료 목록 같은 개인 이용 데이터는 기본적으로 사용자 브라우저 로컬 저장소(LocalStorage/IndexedDB)에 보관됩니다. 광클대전 전국 실시간 집계처럼 함께 보는 진영 점수만 익명으로 합산되며, 이름·전화번호 등 개인식별정보는 수집하지 않습니다.",
  },
  {
    q: "오류 제보, 새 도구 제안, 스토어 구매 지원 및 제휴 문의는 어디로 하나요?",
    a: "contact@ddukkit.com 또는 yonggunyoung@gmail.com 으로 내용을 보내 주시면 영업일 기준 3일 이내 직접 확인 후 답변드립니다.",
  },
];

function QA({ question, children }: { question: string; children: ReactNode }) {
  return (
    <section>
      <h2 style={qStyle}>{question}</h2>
      <div>{children}</div>
    </section>
  );
}

export default function FaqPage() {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_DATA.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <main style={wrap}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <p style={nav}>
        <a href="/">← 뚝딱 홈</a>
        <a href="/about">스튜디오 소개</a>
        <a href="/files/ko/">파일금고 52종</a>
        <a href="/files/ko/vs/">타사 비교</a>
        <a href="/files/ko/guides/">실전 가이드</a>
        <a href="/k/insta-font">인스타 폰트·카오모지</a>
        <a href="/stories">실전 가이드</a>
      </p>
      <h1 className="display" style={{ fontSize: "2.05rem" }}>자주 묻는 질문 (FAQ)</h1>
      <p style={{ marginTop: 10, opacity: 0.85 }}>
        뚝딱(ddukkit.com)의 52종 무업로드 파일 도구(10개국 733페이지), 폰트·특수문자·카오모지 공방, 그리고 SummonPet Studio의 게임·원격 유틸리티 이용 시 자주 물어보시는 내용을 정리했습니다.
      </p>

      {FAQ_DATA.map((item) => (
        <QA key={item.q} question={item.q}>
          <p style={{ marginTop: 6 }}>{item.a}</p>
        </QA>
      ))}
    </main>
  );
}
