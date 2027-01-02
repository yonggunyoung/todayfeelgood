import type { Locale } from "../lib/i18n";
import { getDictionary, homePath, neogulPath, legalPath, guidePath } from "../lib/i18n";
import { AdSlot } from "@webapp/ui";
import { htmlLang, siteUrl, webApplicationJsonLd } from "@webapp/seo";
import { Glyph, type GlyphName } from "./HubIcons";
import { SafeEmail } from "./SafeEmail";
import { Store } from "./Store";
import styles from "./Store.module.css";

export function HubView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const h = t.hub;
  const isKo = locale === "ko";
  const neogul = neogulPath(locale);
  const base = siteUrl();

  const homeFaqs = isKo
    ? [
        {
          q: "뚝딱(ddukkit.com)의 파일 변환·폰트·특수문자 도구는 정말 무료인가요?",
          a: "네. 파일금고(VaultFile) 56종 도구(10개국 863페이지), 손글씨 폰트공방, 이모티콘·카오모지·인스타 폰트 변환기, 글꾸미, 냉비서, 광클대전의 핵심 기능은 가입·워터마크 없이 무료로 이용할 수 있습니다. 별그물 고양이단·FleetAI Pro·VaultFile Pro 등 별도 패키징된 PC 게임·프로 패스는 투명하게 가격을 표기해 제공합니다.",
        },
        {
          q: "PDF·사진·은행 CSV 파일을 넣으면 외부 서버에 저장되나요?",
          a: "아니요. VaultFile(파일금고)의 56종 도구는 100% 브라우저 내부 메모리(WebAssembly·Canvas·WebCrypto·WebAudio)에서만 실행되며 외부 서버로 파일이 단 1바이트도 전송되지 않습니다. 페이지를 연 뒤 오프라인(비행기 모드)으로 바꿔도 동일하게 작동합니다.",
        },
        {
          q: "인스타 폰트·카오모지·특수문자가 아이폰이나 게임에서 □□로 깨지지 않나요?",
          a: "뚝딱의 특수문자·카오모지·닉네임 도구는 iOS, Android, 카카오톡, 인스타그램, 주요 게임 클라이언트 환경에서 호환성이 검증된 유니코드만 선별해 안전등급 배지와 함께 제공합니다.",
        },
        {
          q: "직접 만든 손글씨 폰트(TTF/WOFF)를 유튜브·블로그·상업 디자인에 써도 되나요?",
          a: "직접 그린 획으로 생성된 글꼴 파일은 제작자 본인의 소유이며 개인·상업 프로젝트 모두 자유롭게 활용할 수 있습니다. 비어 있는 칸을 채우는 기본 글꼴 영역도 공개 라이선스(OFL) 기반입니다.",
        },
        {
          q: "별그물 고양이단·서몬펫·FleetAI Console은 어디서 설치·구매하나요?",
          a: "홈 상단 초대형 바로가기 카드에서 Microsoft Store 정식판(별그물 고양이단·서몬펫), Chrome/Edge 확장, 그리고 FleetAI Console 공식 배포 페이지(무료 2PC / Pro 평생 라이선스)로 바로 이동할 수 있습니다.",
        },
        {
          q: "새 도구 제안이나 버그 제보, 광고·제휴 문의는 어디로 보내나요?",
          a: "모든 기술 지원, 오류 제보, 비즈니스 제휴 문의는 공식 이메일(contact@ddukkit.com)로 보내 주시면 영업일 기준 3일 이내 답변드립니다.",
          isContact: true,
        },
      ]
    : [
        {
          q: "Are VaultFile, Font Workshop, and Kaomoji/Fancy Text tools really free?",
          a: "Yes. All 56 zero-upload file tools (863 pages across 10 languages), handwriting font creation, Instagram fancy text, kaomoji, blank characters, and web utilities run free with no signup or watermarks. Paid desktop games (Startrawl Cats) and Pro passes (FleetAI Pro / VaultFile Pro) are clearly labeled with transparent pricing.",
        },
        {
          q: "Do files uploaded to VaultFile ever touch an external server?",
          a: "Never. Every PDF, image, EXIF, audio, GIF, bank QBO/OFX, and AI PII redaction tool executes 100% locally in your browser RAM with 0 bytes uploaded. You can verify this in Chrome DevTools Offline mode.",
        },
        {
          q: "Will generated fancy fonts and kaomojis display cleanly on iPhone, Instagram & Discord?",
          a: "Yes. Our Unicode font converter, kaomoji library, and invisible character generator highlight iOS/Android/Discord compatibility and include a live bio preview before you copy.",
        },
        {
          q: "Can I use my custom handwriting TTF/WOFF font commercially?",
          a: "Yes. Every glyph built from your own hand-drawn strokes belongs 100% to you for personal or commercial use, with OFL open-license fallback glyphs for empty cells.",
        },
        {
          q: "Where can I download Startrawl Cats, SummonPet, and FleetAI Console?",
          a: "Select the app and choose a platform on its detail page. Check the final price in the official store.",
        },
        {
          q: "How can I contact the studio for support or partnership inquiries?",
          a: "Reach us directly at contact@ddukkit.com. We review every inquiry within 3 business days.",
          isContact: true,
        },
      ];

  const jsonLd = [
    webApplicationJsonLd({
      name: h.jsonLd.name,
      description: h.jsonLd.description,
      path: homePath(locale),
      category: "WebApplication",
      inLanguage: htmlLang(locale),
    }),
    {
      "@context": "https://schema.org",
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
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: homeFaqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  // 검색 도구 목록 = 사전(큐레이션) + 세부 키워드 허브(/k/*) + 레지스트리(apps.json) 통합.
  const keywordQuickLinks: { label: string; icon: GlyphName; href: string; kws: string[] }[] = isKo
    ? [
        { icon: "type", label: "인스타 폰트 변환 40종", href: "/k/insta-font", kws: ["인스타 폰트", "인싸 폰트", "영어 필기체", "글씨체 변환"] },
        { icon: "face", label: "귀여운 카오모지 300+", href: "/k/kaomoji", kws: ["카오모지", "귀여운 이모티콘", "텍스트 이모티콘", "특수문자 이모티콘"] },
        { icon: "heart", label: "하트·별·꽃 특수기호 복사", href: "/k/special-symbols", kws: ["특수기호", "특수문자", "하트 특수문자", "별 기호"] },
        { icon: "game", label: "롤·배그·카톡 닉네임 꾸미기", href: "/k/nickname-maker", kws: ["닉네임 꾸미기", "게임 닉네임", "예쁜 닉네임"] },
        { icon: "space", label: "공백 특수문자 · 투명 닉네임", href: "/k/blank-text", kws: ["공백 특수문자", "투명 닉네임", "인스타 줄바꿈 공백"] },
        { icon: "pen", label: "내 손글씨 TTF 폰트 만들기", href: "/k/handwriting-font", kws: ["손글씨 폰트 만들기", "무료 폰트 제작", "ttf 만들기"] },
        { icon: "art", label: "사진 도트·아스키 아트", href: "/k/dot-ascii-art", kws: ["도트아트", "아스키아트", "사진 특수문자"] },
        { icon: "chat", label: "디스코드·스레드 바이오 템플릿", href: "/k/discord-bio", kws: ["디스코드 프로필", "바이오 꾸미기", "구분선 특수문자"] },
        { icon: "pdf", label: "PDF 100KB 무업로드 압축", href: "/files/ko/compress-pdf-to-100kb/", kws: ["pdf 100kb", "pdf 압축"] },
        { icon: "scale", label: "법률 PDF 베이츠 번호 스탬핑 (+CSV)", href: "/files/ko/bates-stamp-pdf/", kws: ["베이츠 번호", "bates", "법률 pdf", "증거 번호"] },
        { icon: "lock", label: "GDPR CSV 개인정보 익명화·가명처리", href: "/files/ko/csv-pii-anonymizer/", kws: ["csv 익명화", "가명처리", "gdpr", "엑셀 개인정보"] },
        { icon: "code", label: "HAR 네트워크·.env 시크릿 세탁기", href: "/files/ko/har-secret-sanitizer/", kws: ["har 파일", "쿠키 제거", ".env 시크릿", "jwt 제거"] },
        { icon: "art", label: "아마존·스마트스토어 순백 상품사진 스튜디오", href: "/files/ko/ecommerce-product-photo-studio/", kws: ["아마존 상품사진", "스마트스토어 흰배경", "쇼피파이 webp"] },
        { icon: "count", label: "글자수·바이트·LLM 토큰 계산기", href: "/files/ko/word-byte-token-counter/", kws: ["글자수 세기", "바이트 계산기", "자소서 글자수", "llm 토큰"] },
        { icon: "diff", label: "텍스트·계약서 Diff 비교기", href: "/files/ko/text-code-diff-checker/", kws: ["텍스트 비교", "코드 diff", "계약서 비교"] },
        { icon: "code", label: "로컬 JWT·JSON·YAML 포맷터", href: "/files/ko/json-jwt-formatter/", kws: ["jwt 디코더", "json 포맷터", "yaml 변환"] },
        { icon: "key", label: "암호학 비밀번호·UUID 생성기", href: "/files/ko/secret-password-key-generator/", kws: ["비밀번호 생성기", "uuid v7", "시크릿키"] },
        { icon: "lock", label: "ChatGPT 개인정보·API키 마스킹", href: "/files/ko/pii-text-redactor/", kws: ["chatgpt 개인정보", "pii", "api키 마스킹"] },
        { icon: "scale", label: "iLovePDF·Smallpdf 비교 (vs)", href: "/files/ko/vs/", kws: ["ilovepdf 대체", "smallpdf 대체", "무료 pdf 비교"] },
        { icon: "key", label: "VaultFile Pro 평생 패스 ($29 · 구독없음)", href: "/files/ko/pro/", kws: ["vaultfile pro", "pdf 구독 대체", "평생 패스", "500개 일괄"] },
        { icon: "book", label: "무업로드 실전 가이드 16편", href: "/files/ko/guides/", kws: ["pdf 100kb 방법", "exif 삭제 가이드", "실전 가이드"] },
      ]
    : [
        { icon: "type", label: "Fancy Text & IG Fonts (40+)", href: "/k/fancy-text-en", kws: ["fancy text", "instagram font", "cursive", "aesthetic fonts"] },
        { icon: "face", label: "Cute Kaomoji Copy Paste", href: "/k/kaomoji-en", kws: ["kaomoji", "text emoticons", "lenny face", "shrug"] },
        { icon: "space", label: "Invisible & Blank Text Copy", href: "/k/invisible-text-en", kws: ["invisible text", "blank character", "empty text"] },
        { icon: "pen", label: "Free Handwriting Font Maker", href: "/k/handwriting-font-en", kws: ["handwriting font", "make your own font", "calligraphr alternative"] },
        { icon: "scale", label: "Legal Bates Numbering PDF (+ CSV)", href: "/files/bates-stamp-pdf/", kws: ["bates numbering", "legal pdf", "exhibit stamp"] },
        { icon: "lock", label: "GDPR / HIPAA CSV PII Anonymizer", href: "/files/csv-pii-anonymizer/", kws: ["anonymize csv", "gdpr", "hipaa", "sha256 pseudonym"] },
        { icon: "code", label: "HAR Network & .env Secret Sanitizer", href: "/files/har-secret-sanitizer/", kws: ["sanitize har", "strip cookies", "env example"] },
        { icon: "art", label: "Amazon / Shopify Pure-White Photo Studio", href: "/files/ecommerce-product-photo-studio/", kws: ["amazon 2000x2000", "shopify webp", "etsy product photo"] },
        { icon: "count", label: "Word, Byte & LLM Token Counter", href: "/files/word-byte-token-counter/", kws: ["word counter", "token counter", "utf8 byte counter"] },
        { icon: "diff", label: "Offline Text & Code Diff", href: "/files/text-code-diff-checker/", kws: ["diff checker", "compare text offline", "contract diff"] },
        { icon: "code", label: "Offline JSON/YAML & JWT Decoder", href: "/files/json-jwt-formatter/", kws: ["jwt decoder offline", "json formatter", "json to yaml"] },
        { icon: "key", label: "WebCrypto Password & UUID v7", href: "/files/secret-password-key-generator/", kws: ["password generator", "uuid v7", "256-bit secret"] },
        { icon: "lock", label: "AI Prompt PII & Key Scrubber", href: "/files/pii-text-redactor/", kws: ["pii", "chatgpt privacy", "redact ssn"] },
        { icon: "pdf", label: "Compress PDF to 100KB", href: "/files/compress-pdf-to-100kb/", kws: ["compress pdf 100kb", "shrink pdf"] },
        { icon: "scale", label: "VaultFile vs iLovePDF / Smallpdf", href: "/files/vs/", kws: ["ilovepdf alternative", "smallpdf alternative", "zero upload comparison"] },
        { icon: "key", label: "VaultFile Pro Lifetime Pass ($29)", href: "/files/pro/", kws: ["vaultfile pro", "pdf lifetime deal", "no subscription pdf", "adobe alternative"] },
        { icon: "book", label: "10-Language Zero-Upload Guides", href: "/files/guides/", kws: ["pdf compression guide", "exif guide", "privacy playbook"] },
      ];
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <Store locale={locale}/>
    <div className={styles.extra}>
      <div className={styles.bottom}>
        <AdSlot/>
        <details><summary>{isKo?"공방과 도구 바로가기":"More tools and workshops"}</summary>
          <nav>{keywordQuickLinks.map(k=><a key={k.href} href={k.href}><Glyph name={k.icon} size={16}/>{k.label}</a>)}</nav>
        </details>
        <details><summary>{isKo?"자주 묻는 질문":"Frequently asked questions"}</summary>
          {homeFaqs.map(x=><div key={x.q}><b>{x.q}</b><p>{"isContact" in x && x.isContact ? (isKo ? <>모든 기술 지원, 오류 제보, 비즈니스 제휴 문의는 공식 이메일(<SafeEmail user="contact" domain="ddukkit.com" />)로 보내 주시면 영업일 기준 3일 이내 답변드립니다.</> : <>Reach us directly at <SafeEmail user="contact" domain="ddukkit.com" />. We review every inquiry within 3 business days.</>) : x.a}</p></div>)}
        </details>
        <nav aria-label={t.legal.navAria}>
          <a href={isKo?"/discover/ko.html":"/discover/en.html"}>{isKo?"앱 설치와 즐겨찾기":"Apps & favorites"}</a>
          <a href={isKo?"/files/ko/pro/":"/files/pro/"}>{isKo?"VaultFile Pro ($29)":"VaultFile Pro ($29)"}</a>
          <a href={neogul}>{isKo?"도구 공방":"Workshops"}</a>
          <a href="https://github.com/yonggunyoung/todayfeelgood/releases/tag/ddukkit-offline-v1.1.0">{isKo?"오프라인 무료판 4종":"Free offline apps"}</a>
          <a href={isKo?"/about":"/en/guide"}>{isKo?"스튜디오 소개":"About"}</a>
          <a href={isKo?"/stories":"/files/global-hub/"}>{isKo?"읽을거리":"Global hub"}</a>
          <a href={guidePath(locale)}>{t.guide.linkLabel}</a>
          <a href={legalPath(locale,"privacy")}>{h.footer.privacy}</a>
          <a href={legalPath(locale,"terms")}>{h.footer.terms}</a>
        </nav>
      </div>
    </div>
  </>;
}
