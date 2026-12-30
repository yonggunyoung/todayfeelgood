import { htmlLang, siteUrl, webApplicationJsonLd } from "@webapp/seo";
import { AdSlot } from "@webapp/ui";
import type { Locale } from "../lib/i18n";
import { getDictionary, homePath, neogulPath, legalPath, guidePath } from "../lib/i18n";
import { APPS, type AppEntry } from "../lib/appsRegistry";
import { LanguageToggle } from "./LanguageToggle";
import { ThemeToggle } from "./ThemeToggle";
import { HubCarousel } from "./HubCarousel";
import { HubMenu } from "./HubMenu";
import { HubSearch } from "./HubSearch";
import { AppThumb } from "./AppMarks";
import { Glyph, HubBadge, HubLogo, type GlyphName } from "./HubIcons";
import styles from "../app/hub.module.css";

function priceBadgeClass(pricing?: AppEntry["pricing"]): string {
  if (pricing === "paid") return styles.pricePaid ?? "";
  if (pricing === "freemium") return styles.priceFreemium ?? "";
  return styles.priceFree ?? "";
}

function ProductCard({
  app,
  locale,
  filesHref,
  liveLabel,
}: {
  app: AppEntry;
  locale: Locale;
  filesHref: string;
  liveLabel: string;
}) {
  const href = app.id === "files" ? filesHref : app.id === "font" && locale === "en" ? "/font/en" : app.path;
  const isExternal = /^https?:\/\//.test(href);
  const priceLabel = locale === "ko" ? app.priceKo ?? "무료" : app.priceEn ?? "Free";

  return (
    <a
      className={`${styles.card} ${styles.cardLive}`}
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      data-card
    >
      <AppThumb app={app} locale={locale} liveLabel={liveLabel} />
      <div className={styles.foot}>
        <span className={styles.appicon}><HubBadge id={app.id} /></span>
        <div className={styles.meta}>
          <b>{locale === "ko" ? app.nameKo : app.nameEn}</b>
          <span>{locale === "ko" ? app.descKo : app.descEn}</span>
          <div className={styles.priceRow}>
            <span className={priceBadgeClass(app.pricing)}>{priceLabel}</span>
            {app.platforms && app.platforms.length > 0 ? (
              <span className={styles.platTag}>{app.platforms.slice(0, 2).join(" · ")}</span>
            ) : null}
          </div>
        </div>
      </div>
    </a>
  );
}

/** 통합 스튜디오 허브 홈 — 대형 6대 바로가기 런처 + 3대 카테고리 + 애드센스 승인 친화 심층 콘텐츠/FAQ. */
export function HubView({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const h = t.hub;
  const isKo = locale === "ko";
  const neogul = neogulPath(locale);
  const filesHref = isKo ? "/files/ko/" : "/files/";
  const base = siteUrl();

  const homeFaqs = isKo
    ? [
        {
          q: "뚝딱(ddukkit.com)의 파일 변환·폰트·특수문자 도구는 정말 무료인가요?",
          a: "네. 파일금고(VaultFile) 52종 도구(10개국 733페이지), 손글씨 폰트공방, 이모티콘·카오모지·인스타 폰트 변환기, 글꾸미, 냉비서, 광클대전의 핵심 기능은 가입·워터마크 없이 무료로 이용할 수 있습니다. 별그물 고양이단·FleetAI Pro·VaultFile Pro 등 별도 패키징된 PC 게임·프로 패스는 투명하게 가격을 표기해 제공합니다.",
        },
        {
          q: "PDF·사진·은행 CSV 파일을 넣으면 외부 서버에 저장되나요?",
          a: "아니요. VaultFile(파일금고)의 52종 도구는 100% 브라우저 내부 메모리(WebAssembly·Canvas·WebCrypto·WebAudio)에서만 실행되며 외부 서버로 파일이 단 1바이트도 전송되지 않습니다. 페이지를 연 뒤 오프라인(비행기 모드)으로 바꿔도 동일하게 작동합니다.",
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
          a: "모든 기술 지원, 오류 제보, 비즈니스 제휴 문의는 공식 이메일(yonggunyoung@gmail.com 또는 contact@ddukkit.com)로 보내 주시면 영업일 기준 3일 이내 답변드립니다.",
        },
      ]
    : [
        {
          q: "Are VaultFile, Font Workshop, and Kaomoji/Fancy Text tools really free?",
          a: "Yes. All 52 zero-upload file tools (733 pages across 10 languages), handwriting font creation, Instagram fancy text, kaomoji, blank characters, and web utilities run free with no signup or watermarks. Paid desktop games (Startrawl Cats) and Pro passes (FleetAI Pro / VaultFile Pro) are clearly labeled with transparent pricing.",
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
          a: "Click any flagship spotlight card at the top of this page to jump directly to Microsoft Store, Chrome/Edge extensions, or our official product & Gumroad Pro pages.",
        },
        {
          q: "How can I contact the studio for support or partnership inquiries?",
          a: "Reach us directly at contact@ddukkit.com or yonggunyoung@gmail.com. We review every inquiry within 3 business days.",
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
        { icon: "count", label: "글자수·바이트·LLM 토큰 계산기", href: "/files/ko/word-byte-token-counter/", kws: ["글자수 세기", "바이트 계산기", "자소서 글자수", "llm 토큰"] },
        { icon: "diff", label: "텍스트·계약서 Diff 비교기", href: "/files/ko/text-code-diff-checker/", kws: ["텍스트 비교", "코드 diff", "계약서 비교"] },
        { icon: "code", label: "로컬 JWT·JSON·YAML 포맷터", href: "/files/ko/json-jwt-formatter/", kws: ["jwt 디코더", "json 포맷터", "yaml 변환"] },
        { icon: "key", label: "암호학 비밀번호·UUID 생성기", href: "/files/ko/secret-password-key-generator/", kws: ["비밀번호 생성기", "uuid v7", "시크릿키"] },
        { icon: "lock", label: "ChatGPT 개인정보·API키 마스킹", href: "/files/ko/pii-text-redactor/", kws: ["chatgpt 개인정보", "pii", "api키 마스킹"] },
        { icon: "scale", label: "iLovePDF·Smallpdf 비교 (vs)", href: "/files/ko/vs/", kws: ["ilovepdf 대체", "smallpdf 대체", "무료 pdf 비교"] },
        { icon: "book", label: "무업로드 실전 가이드 12편", href: "/files/ko/guides/", kws: ["pdf 100kb 방법", "exif 삭제 가이드", "실전 가이드"] },
      ]
    : [
        { icon: "type", label: "Fancy Text & IG Fonts (40+)", href: "/k/fancy-text-en", kws: ["fancy text", "instagram font", "cursive", "aesthetic fonts"] },
        { icon: "face", label: "Cute Kaomoji Copy Paste", href: "/k/kaomoji-en", kws: ["kaomoji", "text emoticons", "lenny face", "shrug"] },
        { icon: "space", label: "Invisible & Blank Text Copy", href: "/k/invisible-text-en", kws: ["invisible text", "blank character", "empty text"] },
        { icon: "pen", label: "Free Handwriting Font Maker", href: "/k/handwriting-font-en", kws: ["handwriting font", "make your own font", "calligraphr alternative"] },
        { icon: "count", label: "Word, Byte & LLM Token Counter", href: "/files/word-byte-token-counter/", kws: ["word counter", "token counter", "utf8 byte counter"] },
        { icon: "diff", label: "Offline Text & Code Diff", href: "/files/text-code-diff-checker/", kws: ["diff checker", "compare text offline", "contract diff"] },
        { icon: "code", label: "Offline JSON/YAML & JWT Decoder", href: "/files/json-jwt-formatter/", kws: ["jwt decoder offline", "json formatter", "json to yaml"] },
        { icon: "key", label: "WebCrypto Password & UUID v7", href: "/files/secret-password-key-generator/", kws: ["password generator", "uuid v7", "256-bit secret"] },
        { icon: "lock", label: "AI Prompt PII & Key Scrubber", href: "/files/pii-text-redactor/", kws: ["pii", "chatgpt privacy", "redact ssn"] },
        { icon: "pdf", label: "Compress PDF to 100KB", href: "/files/compress-pdf-to-100kb/", kws: ["compress pdf 100kb", "shrink pdf"] },
        { icon: "scale", label: "VaultFile vs iLovePDF / Smallpdf", href: "/files/vs/", kws: ["ilovepdf alternative", "smallpdf alternative", "zero upload comparison"] },
        { icon: "book", label: "10-Language Zero-Upload Guides", href: "/files/guides/", kws: ["pdf compression guide", "exif guide", "privacy playbook"] },
      ];

  const toolMap = new Map<string, { name: string; href: string; keywords: string[] }>();
  function addTool(name: string, href: string, keywords: string[]) {
    const existing = toolMap.get(href);
    toolMap.set(href, {
      name: existing?.name ?? name,
      href,
      keywords: Array.from(new Set([...(existing?.keywords ?? []), name, ...keywords])),
    });
  }
  for (const x of h.search.tools) addTool(x.name, x.href, x.keywords);
  for (const k of keywordQuickLinks) addTool(k.label, k.href, k.kws);
  for (const a of APPS) {
    if (a.status !== "live") continue;
    const href = a.id === "files" ? filesHref : a.id === "font" && !isKo ? "/font/en" : a.path;
    addTool(isKo ? a.nameKo : a.nameEn, href, [a.nameEn, a.nameKo, ...a.keywords]);
  }
  const directory = isKo ? "/discover/ko.html" : "/discover/en.html";
  addTool(isKo ? "앱과 게임 전체 보기" : "Apps and downloads", directory,
    ["설치", "다운로드", "전체", "앱스토어", "즐겨찾기", "install", "Android", "iOS", "download", "favorites"]);
  const searchTools = [...toolMap.values()];

  const liveApps = APPS.filter((a) => !a.featured && a.status === "live");
  const utilityApps = liveApps.filter((a) => (a.category ?? "webapp") === "utility");
  const gameApps = liveApps.filter((a) => a.category === "game");
  const webApps = liveApps.filter((a) => (a.category ?? "webapp") === "webapp");

  // 최상단 초대형 바로가기 6대 플래그십 카드 데이터
  const spotlights = [
    {
      id: "files",
      href: filesHref,
      external: false,
      pricing: "freemium" as const,
      price: isKo ? "52종 무료 · Pro $29" : "52 Free Tools · Pro $29",
      title: isKo ? "파일금고" : "VaultFile Studio",
      desc: isKo
        ? "PDF 압축부터 계약서 비교, 사진 위치 정보 삭제까지 내 기기에서 처리합니다."
        : "Compress PDFs, compare contracts, and remove photo locations without uploading your files.",
      cta: isKo ? "52종 도구 바로 실행" : "Open tools",
      platforms: isKo ? "웹 · 10개 언어" : "Web · 10 languages",
    },
    {
      id: "startrawl",
      href: "https://yonggunyoung.github.io/startrawl/",
      external: true,
      pricing: "paid" as const,
      price: isKo ? "₩5,900 · Microsoft Store" : "Paid · MS Store Live",
      title: isKo ? "별그물 고양이단" : "Startrawl Cats",
      desc: isKo
        ? "고양이 선단을 이끌고 여섯 행성을 누비며 우주 물고기를 잡고 거래하는 오프라인 낚시 게임입니다."
        : "Captain a crew of cats, fish across six planets and trade your catch in this offline pixel game.",
      cta: isKo ? "게임 보기" : "View game",
      platforms: "Windows",
    },
    {
      id: "fleetai",
      href: "https://yonggunyoung.github.io/fleetai-console/",
      external: true,
      pricing: "freemium" as const,
      price: isKo ? "PC 2대 무료 · Pro 평생 $29.99" : "Free (2 PCs) · Pro $29.99",
      title: "FleetAI Console",
      desc: isKo
        ? "휴대폰에서 여러 Windows PC와 AI 코딩 도구를 제어하세요. 원격 화면은 30fps를 지원합니다."
        : "Control your Windows PCs and AI coding tools from your phone with a 30fps remote desktop.",
      cta: isKo ? "다운로드" : "Download",
      platforms: isKo ? "Windows · 모바일 웹" : "Windows · Mobile web",
    },
    {
      id: "summonpet",
      href: "https://yonggunyoung.github.io/summonpet/",
      external: true,
      pricing: "freemium" as const,
      price: isKo ? "무료 · Pro ₩6,300~" : "Free · Pro $4.99+",
      title: isKo ? "서몬펫" : "SummonPet",
      desc: isKo
        ? "바탕화면과 휴대폰, OBS 방송에 나만의 픽셀 반려동물을 불러오세요."
        : "Bring your own pixel pet to your desktop, phone or OBS stream. Try it in your browser.",
      cta: isKo ? "설치하기" : "Get the app",
      platforms: "Android · iOS · Windows · Chrome · Edge",
    },
    {
      id: "geulkkumi",
      href: isKo ? "/k/insta-font" : "/k/fancy-text-en",
      external: false,
      pricing: "free" as const,
      price: isKo ? "무료 · 바로 복사" : "Free · 1-Tap Copy & Combiner",
      title: isKo ? "인스타 폰트와 이모티콘" : "Fonts & Kaomoji",
      desc: isKo
        ? "글씨체 40종과 카오모지 300여 개, 특수문자를 조합하고 프로필에 어떻게 보일지 확인하세요."
        : "Mix 40+ text styles, 300+ kaomoji and symbols, then preview your profile before copying.",
      cta: isKo ? "꾸미기" : "Start styling",
      platforms: "iOS · Android · Web",
    },
    {
      id: "handwriting",
      href: isKo ? "/k/handwriting-font" : "/k/handwriting-font-en",
      external: false,
      pricing: "free" as const,
      price: isKo ? "무료 · TTF 및 WOFF" : "Free · Real TTF & WOFF",
      title: isKo ? "손글씨 폰트공방" : "Handwriting Workshop",
      desc: isKo
        ? "손가락이나 마우스로 한글 자모와 영문을 그려 직접 설치할 수 있는 글꼴 파일을 만드세요."
        : "Draw Korean and Latin letters with a finger or mouse and download your own installable font.",
      cta: isKo ? "폰트 만들기" : "Create a font",
      platforms: "TTF · WOFF",
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className={styles.hub}>
        <div className="container">
          {/* ── 상단 바 ── */}
          <nav className={styles.nav} aria-label={h.nav.apps}>
            <a className={styles.brand} href={homePath(locale)}>
              <HubLogo />
              {h.brand}
            </a>
            <HubMenu label={isKo ? "메뉴" : "Menu"}>
              <a href="#spotlight">{isKo ? "대표 서비스" : "Flagship"}</a>
              <a href="#utilities">{isKo ? "유틸·원격" : "Utilities"}</a>
              <a href="#games">{isKo ? "게임" : "Games"}</a>
              <a href="#webapps">{isKo ? "웹앱" : "Web Apps"}</a>
              <a href={isKo ? "/stories" : "/files/guides/"}>{isKo ? "가이드·읽을거리" : "Guides"}</a>
            </HubMenu>
            <div className={styles.navright}>
              <LanguageToggle
                current={locale}
                hrefKo={homePath("ko")}
                hrefEn={homePath("en")}
                label={t.langToggle.label}
                koLabel={t.langToggle.ko}
                enLabel={t.langToggle.en}
              />
              <ThemeToggle labels={{ toLight: h.theme.toLight, toDark: h.theme.toDark }} />
              <a className={styles.navCta} href="#partner">
                {h.nav.partnerCta}
              </a>
            </div>
          </nav>

          {/* ── 히어로(중앙) ── */}
          <header className={styles.hero}>
            <span className={styles.kick}>DDUKKIT × SUMMONPET STUDIO</span>
            <h1 className={`display ${styles.title}`}>
              {h.hero.titleA}
              <br />
              <span className={styles.grad}>{h.hero.titleB}</span>
            </h1>
            <p className={styles.lede}>{isKo
              ? "파일을 압축하고 내 손글씨로 폰트를 만들어 보세요. 잠깐 쉴 때는 고양이 선단과 우주로 낚시를 떠나도 좋아요."
              : "Shrink a PDF, turn your handwriting into a font, or take a break and go fishing in space with a crew of cats."}</p>
            <HubSearch
              locale={locale}
              placeholder={isKo ? "PDF 압축, 손글씨, 서몬펫" : "PDF, fonts, SummonPet"}
              tools={searchTools}
              labels={{ feature: h.search.feature, web: h.search.web, webGo: h.search.webGo }}
            />
          </header>

          {/* ── 최상단 초대형 바로가기 6대 플래그십 벤토 그리드 ── */}
          <section id="spotlight" className={styles.spotlightWrap} aria-label={isKo ? "대표 서비스 바로가기" : "Flagship Quick Launcher"}>
            <div className={styles.spotlightHead}>
              <h2 className={styles.spotlightTitle}>
                {isKo ? "대표 서비스" : "Featured apps"}
              </h2>
              <a href={directory} className={styles.discoverLink}>
                {isKo ? "앱 15개 전체 보기 · 설치" : "All 15 apps & downloads"}
                <Glyph name="arrow" size={17} />
              </a>
            </div>
            <div className={styles.spotlightGrid}>
              {spotlights.map((s) => (
                <a
                  key={s.id}
                  href={s.href}
                  target={s.external ? "_blank" : undefined}
                  rel={s.external ? "noopener noreferrer" : undefined}
                  className={styles.spotCard}
                >
                  <div className={styles.spotTop}>
                    <span className={styles.spotIcon}>
                      <HubBadge id={s.id} />
                    </span>
                    <div className={styles.spotBody}>
                      <h3>{s.title}</h3>
                      <span className={priceBadgeClass(s.pricing)}>{s.price}</span>
                    </div>
                  </div>
                  <p className={styles.spotDescription}>{s.desc}</p>
                  <div className={styles.spotFoot}>
                    <span className={styles.platTag}>{s.platforms}</span>
                    <span className={styles.spotCta}>{s.cta}<Glyph name={s.external ? "external" : "arrow"} size={16} /></span>
                  </div>
                </a>
              ))}
            </div>

            {/* 인기 세부 키워드 원클릭 바로가기 바 */}
            <div className={styles.kwStrip}>
              <div className={styles.kwStripLabel}>
                {isKo ? "자주 쓰는 도구 · 가입 없이 무료" : "Popular tools · Free without sign-up"}
              </div>
              <div className={styles.kwChips}>
                {keywordQuickLinks.map((k) => (
                  <a key={k.href} href={k.href} className={styles.kwChip}>
                    <Glyph name={k.icon} size={16} />{k.label}
                  </a>
                ))}
              </div>
            </div>
          </section>

          {/* ── Shelf 1: 원격 · AI · 파일 프로 유틸리티 ── */}
          <section id="utilities" aria-label={isKo ? "원격 · AI · 파일 프로 유틸리티" : "Remote, AI & File Utilities"}>
            <HubCarousel
              title={isKo ? "원격 · AI · 파일 프로 유틸리티" : "Remote, AI & File Utilities"}
              sub={isKo ? "서버 업로드 0% 파일금고 52종(733페이지) · 30fps 멀티PC 원격 · 로컬 MCP · 기어 진단" : "Zero-upload 52 file tools (733 pages), 30fps remote desktop + AI fleet & open-source MCP"}
              prevLabel={h.apps.prev}
              nextLabel={h.apps.next}
            >
              {utilityApps.map((a) => (
                <ProductCard key={a.id} app={a} locale={locale} filesHref={filesHref} liveLabel={h.apps.live} />
              ))}
            </HubCarousel>
          </section>

          {/* ── Shelf 2: 유료 & 인디 게임 (SummonPet Studio) ── */}
          <section id="games" aria-label={isKo ? "직접 제작한 유료 & 인디 게임" : "Games by SummonPet Studio"}>
            <HubCarousel
              title={isKo ? "유료 & 인디 게임 (SummonPet Studio)" : "Paid & Indie Games (SummonPet Studio)"}
              sub={isKo ? "광고·구독 없는 오프라인 도트 게임, 데스크톱 펫 & 웹 미니게임" : "Zero-ad offline pixel games, desktop pets & instant browser games"}
              prevLabel={h.apps.prev}
              nextLabel={h.apps.next}
            >
              {gameApps.map((a) => (
                <ProductCard key={a.id} app={a} locale={locale} filesHref={filesHref} liveLabel={h.apps.live} />
              ))}
            </HubCarousel>
          </section>

          {/* ── Shelf 3: 설치 없는 창작 · 생활 웹앱 ── */}
          <section id="webapps" aria-label={h.apps.sectionTitle}>
            <HubCarousel
              title={isKo ? "설치 없는 창작 · 생활 웹앱" : "Instant Browser Web Apps"}
              sub={h.apps.sectionSub}
              prevLabel={h.apps.prev}
              nextLabel={h.apps.next}
            >
              {/* 서비스 중 — 너굴이의 작은 도구 공방 */}
              <a className={`${styles.card} ${styles.cardLive}`} href={neogul} data-card>
                <div className={`${styles.thumb} ${styles.thumbCraft}`}>
                  <span className={styles.eyebrow}>{h.apps.neogul.eyebrow}</span>
                  <span className={styles.badge}>{h.apps.live}</span>
                  <span className={styles.craftPortrait}><HubBadge id="neogul" /></span>
                  <div className={styles.specimen}>
                    <div className={styles.specimenWord}>{h.apps.neogul.sampleWord}</div>
                    <div className={styles.chips}>
                      {h.apps.neogul.chips.map((c) => (
                        <span key={c} className={styles.chip}>
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className={styles.foot}>
                  <span className={styles.appicon}>
                    <HubBadge id="neogul" />
                  </span>
                  <div className={styles.meta}>
                    <b>{h.apps.neogul.name}</b>
                    <span>{h.apps.neogul.desc}</span>
                    <div className={styles.priceRow}>
                      <span className={styles.priceFree}>{isKo ? "무료" : "Free"}</span>
                      <span className={styles.platTag}>Web</span>
                    </div>
                  </div>
                </div>
              </a>

              {webApps.map((a) => (
                <ProductCard key={a.id} app={a} locale={locale} filesHref={filesHref} liveLabel={h.apps.live} />
              ))}
            </HubCarousel>
            <a
              className={styles.offlineLink}
              href="https://github.com/yonggunyoung/todayfeelgood/releases/tag/ddukkit-offline-v1.1.0"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Glyph name="download" />
              {isKo ? "오프라인 앱 4종 무료 다운로드 (ZIP)" : "Download 4 free offline apps (ZIP)"}
              <Glyph name="external" size={15} />
            </a>
          </section>

          {/* ── 스튜디오 철학 · 로컬 보안 아키텍처 & FAQ (검색 노출 및 애드센스 고품질 원본 본문) ── */}
          <section className={styles.editorialSection} aria-label={isKo ? "뚝딱 스튜디오 소개 및 자주 묻는 질문" : "About DDUkkit Studio & FAQ"}>
            <h2>{isKo ? "왜 뚝딱(ddukkit.com)의 도구와 게임은 다른가요?" : "Why DDUkkit Tools & Games Are Built Differently"}</h2>
            <p className={styles.editorialLead}>
              {isKo
                ? "뚝딱(ddukkit.com)과 SummonPet Studio는 무거운 회원가입, 강제 구독 결제, 개인정보를 수집하는 외부 클라우드 업로드를 철저히 배제합니다. 브라우저에서 바로 동작하는 52종 무업로드 파일 스튜디오(VaultFile · 10개국 733페이지), 손글씨 폰트·특수문자·카오모지 공방부터 비행기 모드에서도 쾌적하게 돌아가는 오프라인 유료 도트 게임과 자체 호스팅 원격 데스크톱까지, 사용자가 온전히 소유하고 통제할 수 있는 실용 소프트웨어를 직접 설계·운영합니다."
                : "DDUkkit × SummonPet Studio builds practical web utilities, offline games, and self-hosted remote tools without forced signups, recurring subscription traps, or silent cloud file uploads. From 52 zero-upload browser file engines (VaultFile · 733 pages across 10 languages) and handwriting TTF font makers to offline pixel games and 30fps self-hosted remote desktop software, every tool is crafted for speed, privacy, and transparent ownership."}
            </p>
            <div className={styles.editorialGrid}>
              <div className={styles.editorialBox}>
                <h3><Glyph name="lock" />{isKo ? "서버 전송 0바이트 프라이버시 설계" : "Verifiable 0-Byte Upload Privacy"}</h3>
                <p>
                  {isKo
                    ? "여권·계약서 PDF, 아이폰 GPS 사진, 은행 QBO/OFX 거래내역, ChatGPT 프롬프트 개인정보까지 모든 변환이 사용자 기기 RAM 안에서 완결됩니다."
                    : "Passports, legal PDFs, iPhone GPS photos, bank QBO statements, and AI prompts are processed strictly in local browser memory — verifiable in DevTools Offline Mode."}
                </p>
              </div>
              <div className={styles.editorialBox}>
                <h3><Glyph name="pen" />{isKo ? "아이폰·카톡 깨짐 없는 폰트·이모티콘" : "Zero-Breakage Fonts & Kaomoji"}</h3>
                <p>
                  {isKo
                    ? "내 손글씨를 직접 TTF/WOFF 폰트로 굽는 폰트공방과, iOS·안드로이드·인스타·게임 닉네임 호환성을 검증한 40종 인싸폰트·300+ 카오모지 조합함을 무료 제공합니다."
                    : "Create real installable TTF/WOFF fonts from your own handwriting, or copy 40+ Unicode styles, 300+ iOS-safe kaomojis, and invisible characters with a live bio preview."}
                </p>
              </div>
              <div className={styles.editorialBox}>
                <h3><Glyph name="game" />{isKo ? "구독 없는 오프라인 게임 & 원격 유틸" : "Buy-Once Games & Self-Hosted Remote"}</h3>
                <p>
                  {isKo
                    ? "30초 강제 광고 없는 상용 도트 게임(별그물 고양이단·서몬펫)과 월 구독 없는 30fps 원격·멀티PC AI 허브(FleetAI Console)를 투명한 가격으로 제공합니다."
                    : "Enjoy zero-ad offline pixel games (Startrawl Cats, SummonPet) and zero-subscription 30fps multi-PC remote desktop + AI hub (FleetAI Console)."}
                </p>
              </div>
            </div>

            <h2 style={{ fontSize: 19, marginBottom: 14 }}>
              {isKo ? "자주 묻는 질문 (FAQ)" : "Frequently Asked Questions"}
            </h2>
            <div className={styles.homeFaqList}>
              {homeFaqs.map((item, idx) => (
                <details key={idx} className={styles.homeFaqItem} open={idx < 2}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </section>

          {/* ── 제휴/입점 ── */}
          <section id="partner" className={styles.partner}>
            <div className={styles.partnerText}>
              <h2 className={`display ${styles.partnerTitle}`}>{h.partner.title}</h2>
              <p className={styles.partnerBody}>{h.partner.body}</p>
            </div>
            <a className={styles.pbtn} href={`mailto:${h.partner.email}?subject=${encodeURIComponent(h.partner.cta)}`}>
              {h.partner.cta} →
            </a>
          </section>

          {/* 광고(웹 전용) — env 설정 시에만 노출. 작업 화면이 아닌 랜딩 하단. */}
          <AdSlot />

          {/* ── 푸터 ── */}
          <footer className={styles.footer}>
            <p>{h.footer.copyright}</p>
            <nav className={styles.footerNav} aria-label={t.legal.navAria}>
              <a href={directory}>{isKo ? "앱 설치와 즐겨찾기" : "Apps & favorites"}</a>
              <a href={isKo ? "/about" : "/en/guide"}>{isKo ? "스튜디오 소개" : "About & Guide"}</a>
              <span aria-hidden>·</span>
              <a href={isKo ? "/files/ko/vs/" : "/files/vs/"}>{isKo ? "타사 비교 (vs)" : "Compare (vs)"}</a>
              <span aria-hidden>·</span>
              <a href={isKo ? "/files/ko/guides/" : "/files/guides/"}>{isKo ? "파일금고 가이드" : "VaultFile Guides"}</a>
              <span aria-hidden>·</span>
              <a href={isKo ? "/stories" : "/files/global-hub/"}>{isKo ? "읽을거리" : "Global Hub"}</a>
              <span aria-hidden>·</span>
              <a href={guidePath(locale)}>{t.guide.linkLabel}</a>
              <span aria-hidden>·</span>
              <a href={legalPath(locale, "privacy")}>{h.footer.privacy}</a>
              <span aria-hidden>·</span>
              <a href={legalPath(locale, "terms")}>{h.footer.terms}</a>
            </nav>
          </footer>
        </div>
      </div>
    </>
  );
}
