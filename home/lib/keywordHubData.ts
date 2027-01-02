/**
 * 뚝딱(ddukkit.com) 세부 키워드 SEO 허브 데이터 — /k/[slug] 12종.
 * 경쟁 사이트(snskeyboard, mojibox, kaomojis, fancy-text-generator, mywriting, calligraphr) 대비:
 *  - 40+ 실시간 유니코드 멋글씨 (영문 + 한글 꾸밈 완벽 지원)
 *  - 300+ 카테고리별 iOS/카톡/게임 안전등급 검증 카오모지 & 특수문자
 *  - 공백 특수문자 5종 + 인스타 줄바꿈 원탭 복사
 *  - 실시간 인스타 바이오 / 카카오톡 / 롤·발로란트 닉네임 미리보기 & 다중 조합함(Combine Tray)
 *  - 1,200자+ 실전 가이드, 경쟁 비교표, 5종 FAQ, 구조화 데이터(WebApplication + FAQPage + BreadcrumbList)
 */

export type WorkbenchMode = "fonts" | "kaomoji" | "symbols" | "nickname" | "blank" | "handwriting" | "dotart" | "bio";

export interface KeywordFaq {
  q: string;
  a: string;
}

export interface ComparisonRow {
  feature: string;
  ddukkit: string;
  others: string;
}

export interface KeywordHubSpec {
  slug: string;
  locale: "ko" | "en";
  altSlug?: string;
  mode: WorkbenchMode;
  badge: string;
  h1: string;
  lead: string;
  seoTitle: string;
  seoDesc: string;
  keywords: string[];
  defaultInput: string;
  ctaPrimary: { label: string; href: string; desc: string };
  ctaSecondary: { label: string; href: string; desc: string };
  highlights: { icon: string; title: string; body: string }[];
  comparison: ComparisonRow[];
  guideSections: { h: string; paragraphs: string[]; bullets?: string[] }[];
  faqs: KeywordFaq[];
  relatedSlugs: string[];
}

// ── 1. 40+ 유니코드 멋글씨 변환 엔진 (영문 + 숫자 + 한글 장식 지원) ──────────
function mapAlpha(
  text: string,
  upperStart: number,
  lowerStart: number,
  digitStart?: number,
  exceptions: Record<string, string> = {}
): string {
  let out = "";
  for (const ch of text) {
    if (exceptions[ch]) {
      out += exceptions[ch];
      continue;
    }
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) {
      out += String.fromCodePoint(upperStart + (code - 65));
    } else if (code >= 97 && code <= 122) {
      out += String.fromCodePoint(lowerStart + (code - 97));
    } else if (digitStart !== undefined && code >= 48 && code <= 57) {
      out += String.fromCodePoint(digitStart + (code - 48));
    } else {
      out += ch;
    }
  }
  return out;
}

function mapTable(text: string, upper: string[], lower: string[], digits?: string[]): string {
  let out = "";
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90 && upper[code - 65]) out += upper[code - 65];
    else if (code >= 97 && code <= 122 && lower[code - 97]) out += lower[code - 97];
    else if (digits && code >= 48 && code <= 57 && digits[code - 48]) out += digits[code - 48];
    else out += ch;
  }
  return out;
}

const SMALL_CAPS_L = [..."ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ"];
const CIRCLED_U = [..."ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ"];
const CIRCLED_L = [..."ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ"];
const CIRCLED_D = [..."⓪①②③④⑤⑥⑦⑧⑨"];
const NEG_CIRCLED = [..."🅐🅑🅒🅓🅔🅕🅖🅗🅘🅙🅚🅛🅜🅝🅞🅟🅠🅡🅢🅣🅤🅥🅦🅧🅨🅩"];
const NEG_CIRCLED_D = [..."⓿❶❷❸❹❺❻❼❽❾"];
const SQUARED = [..."🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉"];
const NEG_SQUARED = [..."🅰🅱🅲🅳🅴🅵🅶🅷🅸🅹🅺🅻🅼🅽🅾🅿🆀🆁🆂🆃🆄🆅🆆🆇🆈🆉"];
const PAREN_L = [..."⒜⒝⒞⒟⒠⒡⒢⒣⒤⒥⒦⒧⒨⒩⒪⒫⒬⒭⒮⒯⒰⒱⒲⒳⒴⒵"];
const SUP_L = [..."ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖᑫʳˢᵗᵘᵛʷˣʸᶻ"];
const SUP_D = [..."⁰¹²³⁴⁵⁶⁷⁸⁹"];
const FULL_U = [..."ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺ"];
const FULL_L = [..."ａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ"];
const FULL_D = [..."０１２３４５６７８９"];
const UPSIDE_MAP: Record<string, string> = {
  a: "ɐ", b: "q", c: "ɔ", d: "p", e: "ǝ", f: "ɟ", g: "ƃ", h: "ɥ", i: "ᴉ", j: "ɾ",
  k: "ʞ", l: "l", m: "ɯ", n: "u", o: "o", p: "d", q: "b", r: "ɹ", s: "s", t: "ʇ",
  u: "n", v: "ʌ", w: "ʍ", x: "x", y: "ʎ", z: "z",
  A: "∀", B: "𐐒", C: "Ɔ", D: "◖", E: "Ǝ", F: "Ⅎ", G: "פ", H: "H", I: "I", J: "ſ",
  K: "ʞ", L: "˥", M: "W", N: "N", O: "O", P: "Ԁ", Q: "Q", R: "ᴚ", S: "S", T: "┴",
  U: "∩", V: "Λ", W: "M", X: "X", Y: "⅄", Z: "Z",
};

const SCRIPT_EXC: Record<string, string> = {
  B: "ℬ", E: "ℰ", F: "ℱ", H: "ℋ", I: "ℐ", L: "ℒ", M: "ℳ", R: "ℛ", e: "ℯ", g: "ℊ", o: "ℴ",
};
const FRAKTUR_EXC: Record<string, string> = {
  C: "ℭ", H: "ℌ", I: "ℑ", R: "ℜ", Z: "ℨ",
};
const DOUBLE_EXC: Record<string, string> = {
  C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ",
};

function combineEach(text: string, mark: string): string {
  return [...text].map((ch) => (ch.trim() ? ch + mark : ch)).join("");
}

export interface FontStyleItem {
  id: string;
  nameKo: string;
  nameEn: string;
  tag: "insta" | "cute" | "game" | "ko" | "clean";
  iosSafe: boolean;
  kakaoSafe: boolean;
  gameSafe: boolean;
  transform: (s: string) => string;
}

export const FONT_STYLES: FontStyleItem[] = [
  { id: "bold-script", nameKo: "인스타 필기체 (볼드)", nameEn: "Bold Cursive Script", tag: "insta", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => mapAlpha(s, 0x1d4d0, 0x1d4ea) },
  { id: "script", nameKo: "감성 필기체 (라이트)", nameEn: "Aesthetic Cursive", tag: "insta", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => mapAlpha(s, 0x1d49c, 0x1d4b6, undefined, SCRIPT_EXC) },
  { id: "serif-bold-italic", nameKo: "매거진 세리프 이탤릭", nameEn: "Editorial Bold Italic", tag: "insta", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => mapAlpha(s, 0x1d468, 0x1d482) },
  { id: "serif-bold", nameKo: "클래식 세리프 볼드", nameEn: "Classic Serif Bold", tag: "clean", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => mapAlpha(s, 0x1d400, 0x1d41a, 0x1d7ce) },
  { id: "serif-italic", nameKo: "로맨틱 세리프 기울임", nameEn: "Romantic Serif Italic", tag: "insta", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => mapAlpha(s, 0x1d434, 0x1d44e, undefined, { h: "ℎ" }) },
  { id: "sans-bold", nameKo: "깔끔 고딕 볼드", nameEn: "Modern Sans Bold", tag: "clean", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => mapAlpha(s, 0x1d5d4, 0x1d5ee, 0x1d7ec) },
  { id: "sans-italic", nameKo: "모던 고딕 기울임", nameEn: "Modern Sans Italic", tag: "clean", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => mapAlpha(s, 0x1d608, 0x1d622) },
  { id: "sans-bold-italic", nameKo: "강조 고딕 볼드 기울임", nameEn: "Impact Sans Bold Italic", tag: "insta", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => mapAlpha(s, 0x1d63c, 0x1d656) },
  { id: "small-caps", nameKo: "미니멀 스몰캡스 (인스타 1위)", nameEn: "Minimal Small Caps", tag: "insta", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => mapTable(s, SMALL_CAPS_L, SMALL_CAPS_L) },
  { id: "typewriter", nameKo: "타자기 모노스페이스", nameEn: "Typewriter Monospace", tag: "clean", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => mapAlpha(s, 0x1d670, 0x1d68a, 0x1d7f6) },
  { id: "double-struck", nameKo: "더블 스트럭 윤곽체", nameEn: "Double-Struck Outline", tag: "insta", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => mapAlpha(s, 0x1d538, 0x1d552, 0x1d7d8, DOUBLE_EXC) },
  { id: "fraktur-bold", nameKo: "고딕 블랙레터 (다크)", nameEn: "Gothic Blackletter Bold", tag: "game", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => mapAlpha(s, 0x1d56c, 0x1d586) },
  { id: "fraktur", nameKo: "클래식 고딕체", nameEn: "Classic Fraktur", tag: "game", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => mapAlpha(s, 0x1d504, 0x1d51e, undefined, FRAKTUR_EXC) },
  { id: "bubble", nameKo: "동글동글 버블체", nameEn: "Cute Bubble Circled", tag: "cute", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => mapTable(s, CIRCLED_U, CIRCLED_L, CIRCLED_D) },
  { id: "bubble-dark", nameKo: "블랙 버블 배지체", nameEn: "Dark Bubble Badge", tag: "cute", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => mapTable(s, NEG_CIRCLED, NEG_CIRCLED, NEG_CIRCLED_D) },
  { id: "squared", nameKo: "네모 박스 키캡체", nameEn: "Outlined Keycap Box", tag: "game", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => mapTable(s, SQUARED, SQUARED) },
  { id: "squared-dark", nameKo: "블랙 스퀘어 배지", nameEn: "Solid Dark Square", tag: "game", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => mapTable(s, NEG_SQUARED, NEG_SQUARED) },
  { id: "fullwidth", nameKo: "베이퍼웨이브 전각체", nameEn: "Vaporwave Fullwidth", tag: "insta", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => mapTable(s, FULL_U, FULL_L, FULL_D) },
  { id: "tiny-sup", nameKo: "미니 위첨자 귀요미", nameEn: "Tiny Superscript", tag: "cute", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => mapTable(s, SUP_L, SUP_L, SUP_D) },
  { id: "paren", nameKo: "괄호 포인트체", nameEn: "Parenthesized Cute", tag: "cute", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => mapTable(s, PAREN_L, PAREN_L) },
  { id: "spaced-aesthetic", nameKo: "여백 감성 간격체 (한글 OK)", nameEn: "Aesthetic Spaced", tag: "ko", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => [...s].join(" ") },
  { id: "dot-spaced", nameKo: "가운데점 감성체 (한글 OK)", nameEn: "Middle Dot Aesthetic", tag: "ko", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => [...s].filter((c) => c !== " ").join("·") },
  { id: "sparkle-ko", nameKo: "반짝이 프레임 (한글/영문 OK)", nameEn: "Sparkle Frame", tag: "ko", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => `✧･ﾟ: *✧･ﾟ ${s} ･ﾟ✧*:･ﾟ✧` },
  { id: "ribbon-ko", nameKo: "리본 감성 프레임 (한글 OK)", nameEn: "Coquette Ribbon Frame", tag: "cute", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => `୨୧ ┄ ${s} ┄ ୨୧` },
  { id: "star-bracket", nameKo: "별빛 꺾쇠 닉네임 (한글 OK)", nameEn: "Starlight Brackets", tag: "ko", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => `✦ ˚ ${s} ˚ ✦` },
  { id: "heart-wings", nameKo: "하트 날개 꾸밈 (한글 OK)", nameEn: "Heart Wings Frame", tag: "cute", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => `♡₊˚ 🦢・${s}・🦢 ˚₊♡` },
  { id: "crown-game", nameKo: "왕관 클랜 닉네임 (게임 안전)", nameEn: "Royal Gaming Tag", tag: "game", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => `♛『${s}』♛` },
  { id: "sword-game", nameKo: "전설 길드 닉네임 (게임 안전)", nameEn: "Pro Clan Bracket", tag: "game", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => `メ ${s} ツ` },
  { id: "corner-clean", nameKo: "미니멀 코너 괄호 (한글 OK)", nameEn: "Minimal Corner Frame", tag: "ko", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => `「 ${s} 」` },
  { id: "double-corner", nameKo: "겹꺾쇠 스튜디오 태그 (한글 OK)", nameEn: "Double Corner Tag", tag: "ko", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => `『 ${s} 』` },
  { id: "flower-ko", nameKo: "벚꽃 봄 감성 (한글 OK)", nameEn: "Sakura Blossom Frame", tag: "cute", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => `✿ ˖° ${s} °˖ ✿` },
  { id: "moon-ko", nameKo: "초승달 새벽 감성 (한글 OK)", nameEn: "Moonlight Aesthetic", tag: "insta", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => `☾ ⋆*･ﾟ ${s} ･ﾟ*⋆ ☽` },
  { id: "angel-wings", nameKo: "천사 날개 프레임 (한글 OK)", nameEn: "Angel Wings", tag: "cute", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => `༺ ${s} ༻` },
  { id: "bar-minimal", nameKo: "세로선 바이오 헤더 (한글 OK)", nameEn: "Editorial Pipe Header", tag: "clean", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => `▎ ${s} ▕` },
  { id: "note-music", nameKo: "플레이리스트 음표체 (한글 OK)", nameEn: "Music Note Tag", tag: "cute", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => `♪ ₊˚ ${s} ˚₊ ♫` },
  { id: "strike", nameKo: "취소선 레트로체 (한글 OK)", nameEn: "Strikethrough Retro", tag: "clean", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => combineEach(s, "\u0336") },
  { id: "underline", nameKo: "밑줄 강조체 (한글 OK)", nameEn: "Underline Emphasis", tag: "clean", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => combineEach(s, "\u0332") },
  { id: "double-underline", nameKo: "이중 밑줄체 (한글 OK)", nameEn: "Double Underline", tag: "clean", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => combineEach(s, "\u0333") },
  { id: "slash", nameKo: "사선 크로스체", nameEn: "Slash Through", tag: "game", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => combineEach(s, "\u0338") },
  { id: "upside", nameKo: "거꾸로 반전체", nameEn: "Upside Down Flip", tag: "game", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => [...s].reverse().map((c) => UPSIDE_MAP[c] ?? c).join("") },
  { id: "script-ribbon", nameKo: "필기체 + 리본 콤보", nameEn: "Cursive + Coquette Ribbon", tag: "insta", iosSafe: true, kakaoSafe: true, gameSafe: false, transform: (s) => `୨୧ ${mapAlpha(s, 0x1d4d0, 0x1d4ea)} ୨୧` },
  { id: "smallcaps-sparkle", nameKo: "스몰캡스 + 별빛 콤보", nameEn: "Small Caps + Sparkle", tag: "insta", iosSafe: true, kakaoSafe: true, gameSafe: true, transform: (s) => `✦ ${mapTable(s, SMALL_CAPS_L, SMALL_CAPS_L)} ✦` },
];

// ── 2. 300+ 카테고리별 iOS/카톡/게임 호환 카오모지 & 특수기호 DB ───────────────
export interface SymbolItem {
  text: string;
  cat: "cute" | "love" | "happy" | "sad" | "angry" | "animal" | "hearts" | "stars" | "ribbons" | "dividers" | "gaming" | "numbers";
  tags: string[];
  ios: boolean;
  kakao: boolean;
  game: boolean;
}

const RAW_GROUPS: { cat: SymbolItem["cat"]; tags: string[]; game?: boolean; items: string[] }[] = [
  {
    cat: "cute",
    tags: ["귀여운", "애교", "큐트", "cute", "kawaii"],
    game: true,
    items: [
      "(◕‿◕✿)", "(｡•̀ᴗ-)✧", "( ˘ ³˘)♥", "(づ｡◕‿◕｡)づ", "(っ´ω`c)", "(●´ω｀●)", "(*ฅ́˘ฅ̀*)♡",
      "( ⁎ᵕᴗᵕ⁎ )❤︎", "(๑˃̵ᴗ˂̵)و", "(｡･ω･｡)ﾉ♡", "( ˘͈ ᵕ ˘͈♡)", "(*ˊᵕˋ*)੭ ੈ❤︎", "(๑>ᴗ<๑)",
      "(◍•ᴗ•◍)❤", "( ´͈ ᵕ `͈ )♡", "(*˘︶˘*).｡.:*♡", "(ᕑᗢᓫ∗)˒", "( ՞ ᴗ ̫ ᴗ՞)", "(˶ᵔ ᵕ ᵔ˶)",
      "( ˊᵕˋ )♡", "꒰ ˶• ༝ •˶꒱", "꒰ঌ( ˊ˘ˋ)໒꒱", "(՞ . .՞)♡", "(⸝⸝•ᴗ•⸝⸝)♡", "(*ᴗ͈ˬᴗ͈)ꕤ*.ﾟ",
      "( っ˶´ ˘ `)っ", "( ˘ ³˘)♡", "(✿╹◡╹)", "(●ˇ∀ˇ●)", "(｡♥‿♥｡)",
    ],
  },
  {
    cat: "animal",
    tags: ["고양이", "곰돌이", "토끼", "강아지", "cat", "bear", "bunny"],
    game: true,
    items: [
      "ʕ•ᴥ•ʔ", "ʕ •́؈•̀ ʔ", "ʕっ•ᴥ•ʔっ", "ʕ♡˙ᴥ˙♡ʔ", "(=^･ω･^=)", "(=^･ｪ･^=)", "(=①ω①=)",
      "(=｀ω´=)", "(^・ω・^ )", "ฅ^•ﻌ•^ฅ", "ฅ(＾・ω・＾ฅ)", "(/^・ω・)/", "(\\_/)\n( •_•)\n/ >♥",
      "( •⌄• )◞♡", "૮₍ ´• ˕ •` ₎ა", "૮꒰ ˶• ༝ •˶꒱ა", "૮ ˶ᵔ ᵕ ᵔ˶ ა", "₍ᐢ.ˬ.ᐢ₎", "₍ᐢ•ﻌ•ᐢ₎*･ﾟ｡",
      "ᘛ⁐̤ᕐᐷ", "(・∀・)ノ", "U・ᴥ・U", "▽･ｪ･▽", "ʕ ᵔᴥᵔ ʔ", "ʕ •̀ o •́ ʔ", "ฅ(•ㅅ•❀)ฅ",
    ],
  },
  {
    cat: "happy",
    tags: ["기쁨", "신남", "웃음", "축하", "happy", "joy", "excited"],
    game: true,
    items: [
      "\\(^▽^)/", "٩(ˊᗜˋ*)و", "ヽ(✿ﾟ▽ﾟ)ノ", "(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧", "☆*:.｡.o(≧▽≦)o.｡.:*☆",
      "(★^O^★)", "(*≧▽≦)", "ヽ(*⌒▽⌒*)ﾉ", "♪(┌・。・)┌", "└(￣▽￣*)┐", "(*^▽^*)",
      "ヾ(＠⌒ー⌒＠)ノ", "o(*￣▽￣*)ブ", "(☆▽☆)", "(✧ω✧)", "٩(◕‿◕｡)۶", "╰(*°▽°*)╯",
      "(/≧▽≦)/", "＼(＾▽＾)／", "(*^‿^*)", "(⌒▽⌒)☆", "ヽ(・∀・)ﾉ", "(*≧ω≦*)", "٩(｡•́‿•̀｡)۶",
      "(((o(*ﾟ▽ﾟ*)o)))", "✧٩(•́⌄•́๑)و ✧",
    ],
  },
  {
    cat: "love",
    tags: ["사랑", "하트", "고백", "좋아", "love", "heart", "kiss"],
    game: true,
    items: [
      "(♥ω♥*)", "(♡˙︶˙♡)", "(´∀｀)♡", "( ˘ ³˘)♥", "(´ε｀ )♡", "♡(ŐωŐ人)", "(●♡∀♡)",
      "(๑♡3♡๑)", "( ˘ ³˘)ノ°ﾟº❍｡", "(｡’▽’｡)♡", "(*˘︶˘*).｡*♡", "(♡μ_μ)", "(´,,•ω•,,)♡",
      "(ʃƪ＾3＾）", "♡( ◡‿◡ )", "( ˘ ³˘)❤", "♥(ˆ⌣ˆԅ)", "(´▽`ʃ♡ƪ)", "(♥_♥)", "ლ(́◉◞౪◟◉‵ლ)",
      "(づ￣ ³￣)づ", "ヽ(♡‿♡)ノ", "(๑・ω-)～♥", "♡(˃͈ દ ˂͈ ༶ )",
    ],
  },
  {
    cat: "sad",
    tags: ["슬픔", "눈물", "우울", "피곤", "sad", "cry", "tired"],
    game: true,
    items: [
      "(╥﹏╥)", "(T_T)", "(;_;)", "(ಥ﹏ಥ)", "(ノД`)・゜・。", "(っ- ‸ – ς)", "(´；ω；`)",
      "(｡•́︿•̀｡)", "(｡ŏ﹏ŏ)", "( p_q)", "(个_个)", "(っ˘̩╭╮˘̩)っ", "｡ﾟ(ﾟ´Д｀ﾟ)ﾟ｡",
      "(´°̥̥̥̥̥̥̥̥ω°̥̥̥̥̥̥̥̥｀)", "(｡╯︵╰｡)", "(っ˘̩⌒˘̩)っ", "( ；∀；)", "(´-﹏-`；)", "(-_-;)",
      "(×_×)", "(:3[▓▓]", "(¦3[▓▓]", "(-.-)Zzz", "(－_－) zzZ", "(´-ωก`)",
    ],
  },
  {
    cat: "angry",
    tags: ["화남", "빡침", "책상", "어이없음", "angry", "shrug", "tableflip", "lenny"],
    game: true,
    items: [
      "(╯°□°)╯︵ ┻━┻", "┬─┬ノ( º _ ºノ)", "¯\\_(ツ)_/¯", "( ͡° ͜ʖ ͡°)", "(¬_¬)", "(눈_눈)",
      "ಠ_ಠ", "(╬ Ò﹏Ó)", "(ง •̀_•́)ง", "凸(｀0´)凸", "(҂ `з´ )", "( `ε´ )", "(ノಠ益ಠ)ノ彡┻━┻",
      "( ˘•ω•˘ )", "( ﾟдﾟ)", "(⊙_⊙;)", "(°ロ°) !", "Σ(°△°|||)", "＼(º □ º l|l)/",
      "(￣ヘ￣)", "( •̀ω•́ )✧", "(ง'̀-'́)ง", "ᕙ(⇀‸↼‶)ᕗ", "ᕦ(ò_óˇ)ᕤ",
    ],
  },
  {
    cat: "hearts",
    tags: ["하트", "사랑", "기호", "특수기호", "heart", "love"],
    game: true,
    items: [
      "♡", "♥", "❤", "❥", "❣", "ღ", "დ", "❦", "❧", "ෆ", "♡︎", "♥︎", "❤︎",
      "˚₊· ͟͟͞͞➳❥", "♡₊˚", "˚₊♡", "‧₊˚♡˚₊‧", "˗ˋˏ ♡ ˎˊ˗", "♡̷̷̷", "♡⸝⸝", "⊹♡⊹",
      "ᥫ᭡", "ꨄ", "ଓ", "♥︎·♡", "♡‧₊˚",
    ],
  },
  {
    cat: "stars",
    tags: ["별", "반짝", "달", "우주", "특수문자", "star", "sparkle", "moon"],
    game: true,
    items: [
      "✦", "✧", "★", "☆", "✩", "✪", "✫", "✬", "✭", "✮", "✯", "✰", "✴", "✵", "✶", "✷", "✸", "✹",
      "✺", "✻", "✼", "✽", "✾", "✿", "❀", "❁", "❂", "❃", "❄", "❅", "❆", "❇", "❈", "❉", "❊", "❋",
      "⋆", "｡", "°", "˖", "⊹", "☾", "☽", "☼", "☀", "☁", "☂", "☃", "☄",
      "˚ ༘✶ ⋆｡˚", "✧･ﾟ: *✧･ﾟ:*", "⋆⁺₊⋆ ☾ ⋆⁺₊⋆", "｡･:*:･ﾟ★", "‧͙⁺˚*･༓☾",
    ],
  },
  {
    cat: "ribbons",
    tags: ["리본", "꽃", "화살표", "꾸미기", "인스타", "ribbon", "bow", "arrow", "flower"],
    game: true,
    items: [
      "୨୧", "୨♡୧", "꒰", "꒱", "꒰ঌ", "໒꒱", "˚₊‧꒰ა", "໒꒱‧₊˚", "ꕤ", "𖡼", "⚘", "❁", "❀", "✿",
      "→", "←", "↑", "↓", "↗", "↘", "➜", "➤", "➥", "➦", "➳", "➴", "➵", "➸", "➼", "➽",
      "✎", "✐", "✑", "✒", "✓", "✔", "✕", "✖", "✗", "✘", "♪", "♫", "♬", "♭", "♯",
      "☕", "✉", "☎", "⌘", "⌥", "⇧", "⏎", "∞", "§", "¶", "†", "‡",
    ],
  },
  {
    cat: "dividers",
    tags: ["구분선", "선", "인스타", "바이오", "디스코드", "divider", "line", "border"],
    game: true,
    items: [
      "━━━━━━━━━━", "──────────", "┈┈┈┈┈┈┈┈┈┈", "┄┄┄┄┄┄┄┄┄┄", "══════════",
      "━━━━━━ ◦ ❖ ◦ ━━━━━━", "───── ⋆⋅☆⋅⋆ ─────", "─── ･ ｡ﾟ☆: *.☽ .* :☆ﾟ. ───",
      "୨୧ ┈┈┈┈┈┈┈┈┈┈ ୨୧", "‧₊˚ ☁️⋅♡𓂃 ࣪ ִֶָ☾.", "✧･ﾟ: *✧･ﾟ:* 　　 *:･ﾟ✧*:･ﾟ✧",
      "╭──────────.★..─╮", "╰─..★.──────────╯", "╔═══════ ≪ °❈° ≫ ═══════╗",
      "╚═══════ ≪ °❈° ≫ ═══════╝", "· · ─────── ·𖥸· ─────── · ·",
      "︵‿︵‿୨♡୧‿︵‿︵", "⋆｡ﾟ☁︎｡⋆｡ ﾟ☾ ﾟ｡⋆", "• ────── ✾ ────── •",
      "✁┈┈┈┈┈┈┈┈┈┈┈┈",
    ],
  },
  {
    cat: "gaming",
    tags: ["게임", "롤", "발로란트", "배그", "클랜", "왕관", "칼", "gaming", "clan", "crown"],
    game: true,
    items: [
      "♛", "♚", "♕", "♔", "♜", "♝", "♞", "♟", "⚔", "🛡", "☠", "☢", "☣", "⚡", "🔥", "❄",
      "『』", "「」", "【】", "《》", "〈〉", "༺༻", "꧁꧂", "乂", "メ", "ツ", "乡", "么", "卍",
      "亗", "〆", "々", "彡", "★彡", "°•", "•°", "◈", "◇", "◆", "❖", "⬢", "⬡", "▲", "▼", "◀", "▶",
      "☤", "☥", "☧", "☨", "☩", "☪", "☫", "☬", "☭", "☮", "☯",
    ],
  },
  {
    cat: "numbers",
    tags: ["숫자", "번호", "원문자", "체크", "배지", "number", "bullet"],
    game: true,
    items: [
      "①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩", "⑪", "⑫", "⑬", "⑭", "⑮",
      "❶", "❷", "❸", "❹", "❺", "❻", "❼", "❽", "❾", "❿",
      "Ⅰ", "Ⅱ", "Ⅲ", "Ⅳ", "Ⅴ", "Ⅵ", "Ⅶ", "Ⅷ", "Ⅸ", "Ⅹ",
      "ⅰ", "ⅱ", "ⅲ", "ⅳ", "ⅴ", "▪", "▫", "◼", "◻", "●", "○", "◉", "◎", "◌", "‣", "⁃",
    ],
  },
];

export const SYMBOL_DB: SymbolItem[] = RAW_GROUPS.flatMap((g) =>
  g.items.map((text) => ({
    text,
    cat: g.cat,
    tags: g.tags,
    ios: true,
    kakao: true,
    game: g.game ?? true,
  }))
);

// ── 3. 공백 / 투명 특수문자 5종 DB ───────────────────────────────────────────
export interface BlankCharSpec {
  id: string;
  code: string;
  char: string;
  nameKo: string;
  nameEn: string;
  useKo: string;
  useEn: string;
  compat: string;
}

export const BLANK_CHARS: BlankCharSpec[] = [
  {
    id: "hangul-filler",
    code: "U+3164",
    char: "\u3164",
    nameKo: "한글 채움 문자 (가장 많이 쓰이는 공백)",
    nameEn: "Hangul Filler (Most Compatible Blank)",
    useKo: "카카오톡 투명 닉네임, 배그/롤/어몽어스 빈 이름, 디스코드 빈 메시지, 인스타 공백",
    useEn: "Discord empty messages, Among Us / gaming invisible names, WhatsApp & bio spacers",
    compat: "iOS ✅ · Android ✅ · 카톡 ✅ · Discord ✅",
  },
  {
    id: "braille-blank",
    code: "U+2800",
    char: "\u2800",
    nameKo: "점자 공백 문자 (인스타 줄바꿈 필수)",
    nameEn: "Braille Pattern Blank (Instagram Line Break)",
    useKo: "인스타그램 피드·프로필 바이오 빈 줄바꿈 유지, 트위터/스레드 들여쓰기",
    useEn: "Instagram captions & bio line breaks that never collapse, Threads & X indentation",
    compat: "iOS ✅ · Android ✅ · Instagram ✅ · Threads ✅",
  },
  {
    id: "zero-width",
    code: "U+200B",
    char: "\u200b",
    nameKo: "폭 없는 공백 (제로 위드스 스페이스)",
    nameEn: "Zero-Width Space (Invisible Marker)",
    useKo: "글자 폭을 차지하지 않는 투명 구분자, 중복 닉네임 우회, 링크 자동 변환 방지",
    useEn: "Zero-width invisible separator, preventing auto-links or duplicate text detection",
    compat: "Web ✅ · Discord ✅ · Markdown ✅",
  },
  {
    id: "half-hangul",
    code: "U+FFA0",
    char: "\uffa0",
    nameKo: "반각 한글 채움 문자 (게임 대체용)",
    nameEn: "Halfwidth Hangul Filler (Game Fallback)",
    useKo: "U+3164가 차단된 일부 게임 클라이언트·커뮤니티 닉네임용 대체 공백",
    useEn: "Fallback invisible character when U+3164 is filtered in specific game lobbies",
    compat: "Windows ✅ · Web ✅ · Game Fallback ✅",
  },
  {
    id: "em-space",
    code: "U+2003",
    char: "\u2003",
    nameKo: "전각 넓은 공백 (정렬·가운데 맞춤)",
    nameEn: "Em Space (Clean Center Alignment)",
    useKo: "인스타 바이오·노션·블로그에서 글자 가운데 정렬 및 여백 디자인",
    useEn: "Clean wide visual indentation for Instagram bios, captions & Notion layouts",
    compat: "iOS ✅ · Android ✅ · 모든 OS ✅",
  },
];

// ── 4. 인스타 · 디스코드 · 스레드 바이오 템플릿 ──────────────────────────────
export interface BioTemplate {
  id: string;
  labelKo: string;
  labelEn: string;
  platform: string;
  content: string;
}

export const BIO_TEMPLATES: BioTemplate[] = [
  {
    id: "ig-minimal",
    labelKo: "인스타 미니멀 감성 바이오",
    labelEn: "Minimal Aesthetic Instagram Bio",
    platform: "Instagram",
    content: "✦ 𝚍𝚊𝚒𝚕𝚢 𝚕𝚘𝚐 · 𝚜𝚎𝚘𝚞𝚕\n\u2800\n♡ coffee · design · tiny tools\n✎ contact ↴\nddukkit.com",
  },
  {
    id: "ig-coquette",
    labelKo: "리본 큐트 감성 프로필",
    labelEn: "Coquette Ribbon Bio",
    platform: "Instagram / Threads",
    content: "୨୧ ┄ 𝒘𝒆𝒍𝒄𝒐𝒎𝒆 ┄ ୨୧\n˚₊· ͟͟͞͞➳❥ 00' · visual diary\n✿ dm for collab\n╰─..★.──────────╯",
  },
  {
    id: "discord-dev",
    labelKo: "디스코드 개발자·게이머 프로필",
    labelEn: "Discord Dev & Gamer Bio",
    platform: "Discord",
    content: "『 𝗣𝗟𝗔𝗬𝗘𝗥 / 𝗕𝗨𝗜𝗟𝗗𝗘𝗥 』\n━━━━━━━━━━\n⚡ Main: Valorant · Indie Games\n🛠️ Tools: ddukkit.com/files\n💬 Status: ( •̀ω•́ )✧ Online",
  },
  {
    id: "kakao-clean",
    labelKo: "카카오톡 깔끔 상태메시지",
    labelEn: "Clean Messaging Status",
    platform: "KakaoTalk",
    content: "☾ ⋆*･ﾟ 오늘도 천천히, 단단하게 ･ﾟ*⋆ ☽",
  },
  {
    id: "ig-linebreak",
    labelKo: "인스타 빈 줄바꿈 완벽 틀 (복사 후 수정)",
    labelEn: "Instagram Clean Line-Break Template",
    platform: "Instagram Caption",
    content: "첫 번째 문장을 여기에 적으세요 ✨\n\u2800\n두 번째 문단 (위 빈 줄이 절대 사라지지 않아요)\n\u2800\n#일상 #기록 #뚝딱",
  },
  {
    id: "game-clan",
    labelKo: "롤·발로란트·배그 클랜 소개문",
    labelEn: "Esports Clan Intro Card",
    platform: "LoL / Valorant / Discord",
    content: "♛『 CLAN RECRUIT 』♛\n───── ⋆⋅☆⋅⋆ ─────\n⚔️ 티어 무관 · 매너 필수\n🎧 디스코드 음성 채널 상시 운영\nメ 가입 문의 DM ツ",
  },
];

// ── 5. 12개 세부 키워드 SEO 허브 페이지 정의 ─────────────────────────────────
export const KEYWORD_HUBS: KeywordHubSpec[] = [
  {
    slug: "insta-font",
    locale: "ko",
    altSlug: "fancy-text-en",
    mode: "fonts",
    badge: "인스타 폰트 · 40+ 유니코드 멋글씨",
    h1: "인스타 폰트 변환기 (40종+ 영어 필기체 · 인싸 폰트 · 한글 꾸밈)",
    lead: "입력 한 번으로 40가지 이상 인스타 필기체·스몰캡스·버블체·고딕체·한글 감성 프레임을 실시간 생성하고, 인스타 바이오 미리보기 확인 후 원탭 복사하세요. 가입·광고 팝업 없이 아이폰·안드로이드 깨짐 안전 배지까지 제공합니다.",
    seoTitle: "인스타 폰트 변환기 40종+ — 영어 필기체·인싸 폰트·한글 꾸밈 원탭 복사",
    seoDesc: "인스타그램 프로필·스토리·카톡·게임에 바로 붙여넣는 40종+ 인스타 폰트 변환기. 영어 필기체·스몰캡스·버블체부터 한글 감성 프레임, 실시간 바이오 미리보기, 조합함까지 무료 제공.",
    keywords: ["인스타 폰트", "인스타 폰트 변환", "영어 필기체 변환", "인싸 폰트", "글씨체 변환기", "인스타그램 글씨체", "예쁜 영어 폰트"],
    defaultInput: "Ddukkit Studio · 뚝딱",
    ctaPrimary: { label: "🎨 사진 도트아트 · 확장 멋글씨 (글꾸미)", href: "/geulkkumi/", desc: "사진을 브라유 점자·아스키아트로 바꾸고 즐겨찾기 슬롯 저장까지" },
    ctaSecondary: { label: "✍️ 진짜 내 손글씨 TTF 폰트 만들기", href: "/font/studio", desc: "유니코드가 아닌 진짜 한글·영문 TTF/WOFF 설치용 폰트 무료 제작" },
    highlights: [
      { icon: "📱", title: "실시간 인스타 바이오·카톡·게임 미리보기", body: "복사 전에 내 프로필 화면에서 실제로 어떻게 보이는지 3가지 목업으로 바로 확인합니다." },
      { icon: "🇰🇷", title: "한글 입력해도 완벽 변환", body: "영문만 바뀌고 한글은 그대로 방치하는 해외 사이트와 달리, 한글 전용 감성 프레임·여백·밑줄·리본 스타일을 함께 제공합니다." },
      { icon: "🧺", title: "조합함(Combine Tray) 원클릭 조립", body: "멋글씨 + 카오모지 + 하트 특수기호를 한 줄에 조립해 바이오·닉네임을 한 번에 복사합니다." },
    ],
    comparison: [
      { feature: "변환 스타일 수 & 한글 지원", ddukkit: "42종 (영문 20+ · 한글 꾸밈 20+)", others: "영문 전용 10~20종 (한글 미지원)" },
      { feature: "실시간 SNS 프로필 미리보기", ddukkit: "인스타 · 카톡 · 게임 3종 목업 내장", others: "텍스트 줄 나열만 제공" },
      { feature: "iOS / 카톡 / 게임 깨짐 표시", ddukkit: "환경별 호환 배지 & 필터 제공", others: "복사 후 깨짐 직접 확인 필요" },
      { feature: "특수기호 + 카오모지 다중 조합함", ddukkit: "무료 조합함 내장 (1클릭 복사)", others: "여러 사이트 오가며 따로 복사" },
    ],
    guideSections: [
      {
        h: "인스타 폰트 변환의 원리 — 왜 설치 없이 붙여넣기가 될까?",
        paragraphs: [
          "인스타그램 프로필(바이오)이나 카카오톡 상태메시지, 유튜브 댓글에는 일반 TTF 폰트 파일을 설치할 수 없습니다. 대신 우리가 변환기에서 복사하는 글씨는 유니코드(Unicode) 표준에 등록된 ‘수학용 알파벳 기호(Mathematical Alphanumeric Symbols)’와 ‘원문자·전각 문자’입니다.",
          "겉보기에는 필기체(𝓑𝓸𝓵𝓭 𝓢𝓬𝓻𝓲𝓹𝓽)나 세리프 이탤릭(𝑺𝒆𝒓𝒊𝒇 𝑰𝒕𝒂𝒍𝒊𝒄) 폰트처럼 보이지만 실제로는 표준 텍스트 문자이기 때문에, 인스타그램·스레드·틱톡·카카오톡·디스코드 등 어디에 붙여넣어도 스타일이 그대로 유지됩니다.",
        ],
      },
      {
        h: "아이폰(iOS)·갤럭시에서 글자가 □□로 깨지지 않게 고르는 팁",
        paragraphs: [
          "일부 오래된 안드로이드 기기나 국내 온라인 게임 클라이언트는 4바이트 확장 유니코드(예: 1D4xx 영역의 필기체)를 지원하지 않아 네모 상자(□□, 일명 두부 현상)로 표시할 수 있습니다.",
          "뚝딱 인스타 폰트 변환기는 모든 스타일 카드에 ‘iOS / 카톡 / 게임’ 호환 배지를 표기합니다. 게임 닉네임이나 범용 프로필에는 ‘게임 안전’ 필터를 켜서 스몰캡스(ꜱᴍᴀʟʟ ᴄᴀᴘꜱ), 동글 버블체(ⓑⓤⓑⓑⓛⓔ), 전각체(ＡＢＣ), 별빛·리본 프레임처럼 100% 안전한 스타일을 고르세요.",
        ],
        bullets: [
          "인스타그램·스레드 바이오 추천: 매거진 세리프 이탤릭, 미니멀 스몰캡스, 볼드 필기체 + 리본 콤보",
          "카카오톡 프로필·상태메시지 추천: 한글 여백 감성체, 초승달·벚꽃 프레임, 동글 버블체",
          "스크린리더 접근성 팁: 이름 전체보다 포인트 단어나 한 줄 헤더에만 멋글씨를 쓰면 검색 노출과 가독성이 모두 좋아집니다.",
        ],
      },
    ],
    faqs: [
      { q: "한글도 인스타 필기체로 바꿀 수 있나요?", a: "유니코드 표준에는 한글용 수학 필기체 코드가 존재하지 않아 모든 웹사이트에서 한글 필기체 유니코드 변환은 불가능합니다. 대신 뚝딱에서는 한글에 어울리는 여백체·가운데점·리본·별빛·밑줄 꾸밈을 제공하며, 진짜 한글 손글씨 폰트 파일(TTF)이 필요하면 무료 폰트공방(/font)에서 직접 만들 수 있습니다." },
      { q: "인스타그램 닉네임(사용자 이름)에도 넣을 수 있나요?", a: "인스타 아이디(@username)는 영문 소문자·숫자·밑줄·마침표만 허용하므로 멋글씨를 넣을 수 없습니다. 대신 ‘이름(Name)’ 칸과 ‘소개(Bio)’ 칸, 게시물 본문, 댓글에는 자유롭게 붙여넣을 수 있습니다." },
      { q: "복사한 글씨가 카카오톡이나 게임에서 깨져요.", a: "상단 필터에서 ‘게임 안전’ 또는 ‘카톡 안전’ 옵션을 켜 보세요. 확장 수학 기호 대신 전각 문자·스몰캡스·기본 유니코드 프레임으로 자동 걸러 드립니다." },
      { q: "여러 기호랑 폰트를 섞어서 한 번에 복사할 수 있나요?", a: "네! 각 스타일 카드 옆의 ‘+ 조합함’ 버튼을 누른 뒤 아래 특수기호·카오모지도 함께 담으면 화면 하단 조합함에서 완성된 문장을 1클릭으로 복사할 수 있습니다." },
      { q: "인스타 바이오 줄바꿈이 자꾸 붙어 버려요.", a: "인스타그램은 일반 엔터 빈 줄을 자동 삭제합니다. ‘공백 특수문자’ 탭(/k/blank-text)에서 점자 공백(U+2800) 또는 인스타 줄바꿈 템플릿을 복사해 쓰시면 여백이 깔끔하게 유지됩니다." },
    ],
    relatedSlugs: ["kaomoji", "special-symbols", "blank-text", "nickname-maker", "discord-bio", "handwriting-font"],
  },
  {
    slug: "kaomoji",
    locale: "ko",
    altSlug: "kaomoji-en",
    mode: "kaomoji",
    badge: "카오모지 300+ · 텍스트 이모티콘",
    h1: "귀여운 카오모지 · 텍스트 이모티콘 모음 (300+ 원탭 복사)",
    lead: "고양이·곰돌이·토끼·기쁨·사랑·슬픔·화남·책상 뒤집기까지 300개 이상의 감성 카오모지를 아이폰·카카오톡 깨짐 없이 원탭 복사하세요. 마음에 드는 카오모지 여러 개를 조합함에 담아 나만의 시그니처 텍대도 바로 만들 수 있습니다.",
    seoTitle: "귀여운 카오모지 · 텍스트 이모티콘 모음 300+ — 아이폰·카톡 깨짐 없이 원탭 복사",
    seoDesc: "고양이 ʕ•ᴥ•ʔ, 애교 (◕‿◕✿), 책상 뒤집기 (╯°□°)╯︵ ┻━┻ 등 300+ 인기 카오모지와 텍스트 이모티콘을 감정별·동물별로 검색해 1초 복사. 나만의 커스텀 조합 공방까지 무료.",
    keywords: ["카오모지", "귀여운 이모티콘", "텍스트 이모티콘", "특수문자 이모티콘", "고양이 카오모지", "이모티콘 복사", "텍대 모음"],
    defaultInput: "오늘도 힘내자",
    ctaPrimary: { label: "🧪 세상에 없는 나만의 카오모지 조립 (이모티콘공방)", href: "/textmoji/studio", desc: "눈·입·팔·볼터치를 직접 조합하고 호환성 🟢🟡🔴 등급까지 자동 판정" },
    ctaSecondary: { label: "✨ 인스타 폰트 변환기 40종", href: "/k/insta-font", desc: "카오모지와 찰떡인 영어 필기체·스몰캡스·리본 프레임" },
    highlights: [
      { icon: "⚡", title: "클릭 1번 즉시 클립보드 복사", body: "드래그할 필요 없이 카오모지 카드를 한 번만 탭하면 바로 복사되어 카톡·인스타·댓글에 붙여넣을 수 있습니다." },
      { icon: "🐱", title: "감정·동물 6대 카테고리 + 키워드 검색", body: "‘고양이’, ‘곰돌이’, ‘사랑’, ‘눈물’, ‘책상’처럼 한국어·영어 키워드로 원하는 표정을 1초 만에 찾습니다." },
      { icon: "🧩", title: "무한 절차적 생성 공방 직결", body: "남들과 똑같은 카오모지가 지겹다면 뚝딱 이모티콘공방(/textmoji)에서 눈·입·팔을 직접 조립해 보세요." },
    ],
    comparison: [
      { feature: "검색 & 카테고리 분류", ddukkit: "한국어·영어 통합 실시간 검색 + 6대 감정/동물 탭", others: "긴 페이지 스크롤로 직접 탐색" },
      { feature: "iOS / 카톡 깨짐 검증", ddukkit: "검증된 표준 유니코드만 엄선", others: "구형/특수 글꼴 기호 혼재로 □□ 발생" },
      { feature: "다중 조합함 & SNS 미리보기", ddukkit: "문구 + 카오모지 + 특수기호 결합 후 즉시 미리보기", others: "단일 복사만 지원" },
      { feature: "커스텀 카오모지 제작기 연계", ddukkit: "/textmoji 스튜디오에서 무한 조합 가능", others: "고정 리스트만 제공" },
    ],
    guideSections: [
      {
        h: "카오모지(Kaomoji)가 이모지보다 여전히 사랑받는 이유",
        paragraphs: [
          "스마트폰 기본 그림 이모지(😀🔥❤️)는 운영체제(애플·삼성·윈도우)마다 디자인이 다르고 감정 표현이 고정되어 있습니다. 반면 카오모지(顔文字, 텍스트 이모티콘)는 괄호와 특수문자만으로 미묘한 애교(˶ᵔ ᵕ ᵔ˶), 당황(⊙_⊙;), 무심한 어깨 으쓱(¯\\_(ツ)_/¯), 고양이 발(ฅ^•ﻌ•^ฅ)까지 입체적인 뉘앙스를 담아낼 수 있습니다.",
          "특히 인스타그램 바이오, 블로그 소제목, 유튜브 댓글, 디스코드 상태메시지, 게임 채팅에서는 그림 이모지보다 텍스트 이모티콘이 훨씬 깔끔하고 개성 있는 분위기를 만들어 줍니다.",
        ],
      },
      {
        h: "아이폰·갤럭시 ‘텍스트 대치(텍대)’ 등록해서 0.5초 만에 쓰기",
        paragraphs: [
          "자주 쓰는 카오모지 3~5개는 매번 웹사이트에 들어오지 않아도 스마트폰 키보드 단축어에 등록해 두면 훨씬 편합니다.",
        ],
        bullets: [
          "아이폰(iOS): 설정 → 일반 → 키보드 → 텍스트 대치 → (+) → 문구에 카오모지 붙여넣기, 단축키에 ‘ㅇㅇㄱㅇ’(응원고양이) 등 입력",
          "갤럭시(삼성 키보드): 설정 → 일반 → 삼성 키보드 설정 → 자주 쓰는 문구 → (+) 버튼으로 등록",
          "팁: 단축어 앞에 마침표나 ㅋ을 붙이면(예: .고양이, .하트) 평소 타이핑과 겹치지 않고 정확하게 변환됩니다.",
        ],
      },
    ],
    faqs: [
      { q: "아이폰에서 복사한 카오모지가 갤럭시 친구에게 깨져 보일 수 있나요?", a: "티베트 문자나 희귀 태국 문자를 쓴 카오모지는 기기마다 깨질 수 있습니다. 뚝딱의 기본 카오모지 목록은 iOS·안드로이드·윈도우·맥 모두에서 정상 표시되는 안전한 유니코드 중심으로 선별했습니다." },
      { q: "내가 직접 눈·입·팔을 조합해서 새 카오모지를 만들 수 있나요?", a: "네! 상단 ‘이모티콘공방(/textmoji/studio)’ 버튼을 누르면 감정과 스타일(동물·대칭·꾸밈)을 골라 세상에 하나뿐인 카오모지를 무한 조합하고 호환 등급(🟢🟡🔴)까지 확인할 수 있습니다." },
      { q: "카오모지와 인스타 폰트를 한 번에 묶어서 복사하고 싶어요.", a: "각 카드의 ‘+’ 버튼으로 조합함에 담은 뒤 상단 입력창의 멋글씨와 합쳐 1클릭으로 복사하세요." },
      { q: "디스코드나 롤 채팅에서도 카오모지가 잘 보이나요?", a: "디스코드는 거의 모든 카오모지가 완벽하게 보입니다. 롤(LoL)·발로란트 등 일부 게임은 ASCII/전각 기호 위주(`ʕ•ᴥ•ʔ`, `\\(^▽^)/`, `¯\\_(ツ)_/¯`)를 사용하면 깨짐이 없습니다." },
      { q: "카카오톡 오픈채팅 공지나 블로그에 써도 저작권 문제가 없나요?", a: "네, 표준 유니코드 문자의 조합이므로 개인·블로그·유튜브·SNS·상업 홍보물 어디든 자유롭게 사용하실 수 있습니다." },
    ],
    relatedSlugs: ["special-symbols", "insta-font", "nickname-maker", "discord-bio", "blank-text", "dot-ascii-art"],
  },
  {
    slug: "special-symbols",
    locale: "ko",
    altSlug: "kaomoji-en",
    mode: "symbols",
    badge: "특수기호 · 하트·별·리본·구분선",
    h1: "예쁜 특수문자 · 특수기호 모음 복사 (하트 ♥ · 별 ✦ · 리본 ୨୧ · 구분선)",
    lead: "인스타그램·블로그·노션·카카오톡·게임 닉네임에 바로 쓰는 하트, 별빛, 리본, 꽃, 화살표, 원문자 숫자, 감성 구분선을 카테고리별로 모아 원탭 복사할 수 있습니다. 자주 쓰는 기호를 조합함에 모아 나만의 꾸밈 세트를 만들어 보세요.",
    seoTitle: "특수문자·특수기호 모음 복사 — 하트 ♥ 별 ✦ 리본 ୨୧ 화살표 구분선 원탭 복사",
    seoDesc: "윈도우 미음(ㅁ)+한자 키로 안 나오는 예쁜 특수기호(✦ ✧ ୨୧ ♡₊˚ ♛ ━━━)를 한곳에서 1초 복사. 인스타·카톡·노션·블로그·게임 호환 검증 완료.",
    keywords: ["특수문자", "특수기호", "하트 특수문자", "별 특수문자", "리본 특수문자", "구분선 특수문자", "특수문자 모음 복사", "예쁜 기호"],
    defaultInput: "오늘의 기록",
    ctaPrimary: { label: "✨ 인스타 폰트 변환기 40종", href: "/k/insta-font", desc: "특수기호와 함께 쓰면 완성도가 확 올라가는 영어 필기체·스몰캡스" },
    ctaSecondary: { label: "💬 인스타·디스코드 바이오 템플릿", href: "/k/discord-bio", desc: "구분선·리본·별빛이 이미 세팅된 프로필 틀 1초 복사" },
    highlights: [
      { icon: "♥", title: "한자키에 없는 감성 특수기호 총집합", body: "윈도우 ‘ㅁ+한자’로는 찾을 수 없는 ✦, ୨୧, ꒰ঌ໒꒱, ᥫ᭡, ˚₊· ͟͟͞͞➳❥ 같은 최신 SNS 트렌드 기호를 한눈에 고릅니다." },
      { icon: "📏", title: "노션·블로그·인스타 구분선 20종", body: "글 단락을 세련되게 나눠 주는 점선·별빛선·리본선·박스 테두리를 1탭으로 복사합니다." },
      { icon: "🔢", title: "원문자 숫자·로마숫자·화살표 완비", body: "①~⑮, ❶~❿, Ⅰ~Ⅹ, ➔➤➳ 등 문서 정리와 유튜브 타임스탬프에 꼭 필요한 실무 기호까지 갖췄습니다." },
    ],
    comparison: [
      { feature: "최신 트렌드 기호 (리본·코켓·별빛)", ddukkit: "୨୧ · ✦ · ᥫ᭡ · ˚₊♡ 등 SNS 최신 기호 완비", others: "구형 KS 완성형 기호 위주" },
      { feature: "구분선 & 프로필 프레임", ddukkit: "복사 즉시 쓸 수 있는 완성형 구분선 20종", others: "단일 기호만 나열" },
      { feature: "다중 기호 조합함", ddukkit: "여러 기호를 한 줄에 이어 붙여 1번에 복사", others: "한 번에 1글자씩 복사" },
      { feature: "모바일 원탭 UX & 광고 방해", ddukkit: "모바일 엄지 최적화 · 팝업 광고 0개", others: "클릭마다 전면 팝업 노출" },
    ],
    guideSections: [
      {
        h: "윈도우·맥 단축키보다 웹 특수기호 모음이 훨씬 빠른 이유",
        paragraphs: [
          "PC에서 한글 자음(ㅁ, ㄴ, ㄷ, ㄹ)을 누르고 한자 키를 누르면 기본 특수문자(★, ♥, →)는 입력할 수 있지만, 인스타그램·블로그에서 가장 많이 쓰이는 4각 별(✦, ✧), 리본(୨୧), 미니 하트(♡₊˚), 코너 괄호(『 』), 감성 구분선(─── ･ ｡ﾟ☆)은 키보드 목록에 아예 들어있지 않습니다.",
          "뚝딱 특수기호 허브는 이 페이지를 북마크해 두기만 하면 PC·아이폰·갤럭시 어디서든 1초 만에 원하는 기호를 찾아 복사하고, 여러 기호를 조합함에 붙여 완성 문장까지 바로 뽑아낼 수 있게 설계했습니다.",
        ],
      },
      {
        h: "용도별 가장 반응 좋은 특수기호 조합 공식",
        paragraphs: [
          "특수기호는 너무 많이 섞기보다 ‘대표 기호 1개 + 여백’ 공식을 지키면 훨씬 고급스러워집니다.",
        ],
        bullets: [
          "인스타그램·스레드 바이오: ✦ 또는 ✿ 하나만 통일해 불릿 포인트로 사용",
          "네이버 블로그·티스토리 소제목: ▎제목 ▕ 또는 『 핵심 정리 』 스타일이 가독성 최고",
          "카카오톡 오픈채팅 공지: ━━━━━━━━━━ 구분선 + ❶❷❸ 검정 원숫자 조합이 모바일에서 가장 잘 읽힘",
        ],
      },
    ],
    faqs: [
      { q: "하트 특수문자(♡, ♥, ❤︎)가 왜 어떤 곳에선 빨간 이모지로 바뀌나요?", a: "유니코드 문자 뒤에 텍스트 변형 선택자(U+FE0E)가 붙은 ❤︎·♥︎·♡︎는 검정/단색 텍스트로 유지되고, 일반 ❤는 OS가 컬러 이모지로 자동 치환하는 경우가 있습니다. 뚝딱 하트 탭에 텍스트 전용(♡︎ ♥︎ ❤︎) 버전을 따로 넣어 두었습니다." },
      { q: "노션(Notion)이나 네이버 블로그 제목에 써도 검색에 문제없나요?", a: "문장 앞뒤 장식(✦, 『』)은 검색 색인에 문제가 없지만, 핵심 키워드 단어 한가운데에 특수기호를 넣으면 검색엔진이 단어를 끊어 읽을 수 있으니 키워드 앞뒤에만 배치하세요." },
      { q: "게임 닉네임에 특수기호를 넣으려는데 금지 문자라고 떠요.", a: "게임사마다 허용 유니코드 범위가 다릅니다. 아래 ‘게임/클랜’ 탭의 기호나 ‘닉네임 꾸미기(/k/nickname-maker)’ 페이지에서 게임 호환성이 높은 기호를 골라 테스트해 보세요." },
      { q: "자주 쓰는 특수기호를 여러 개 합쳐 복사하려면 어떻게 하나요?", a: "원하는 기호 아래의 ‘+’ 버튼을 차례로 누르면 하단 조합함에 자동으로 이어 붙습니다. 완성 후 ‘조합 복사’를 누르면 끝입니다." },
      { q: "모바일에서 복사 버튼을 눌렀는데 잘 복사됐는지 알 수 있나요?", a: "네, 누르는 즉시 화면 하단에 ‘복사 완료’ 알림 토스트가 표시되며 클립보드에 바로 저장됩니다." },
    ],
    relatedSlugs: ["insta-font", "kaomoji", "discord-bio", "nickname-maker", "blank-text", "dot-ascii-art"],
  },
  {
    slug: "nickname-maker",
    locale: "ko",
    altSlug: "fancy-text-en",
    mode: "nickname",
    badge: "게임 · 카톡 · SNS 닉네임 꾸미기",
    h1: "예쁜 닉네임 꾸미기 생성기 (롤 · 발로란트 · 배그 · 카톡 · 인스타)",
    lead: "원하는 닉네임을 입력하면 왕관·클랜 태그·별빛 괄호·스몰캡스·리본·투명 공백까지 40종+ 스타일로 즉시 꾸며 드립니다. 게임 로비·카카오톡 프로필 미리보기로 길이와 깨짐을 확인한 뒤 1초 만에 복사하세요.",
    seoTitle: "닉네임 꾸미기 생성기 — 롤·발로란트·배그·카톡 예쁜 닉네임 특수문자 변환",
    seoDesc: "롤, 발로란트, 배그, 로블록스, 카카오톡, 인스타그램에 바로 쓰는 예쁜 닉네임 꾸미기 생성기. 게임 호환 필터, 클랜 기호(♛『』メツ), 공백 투명 닉네임까지 무료.",
    keywords: ["닉네임 꾸미기", "예쁜 닉네임", "게임 닉네임 특수문자", "롤 닉네임 특수문자", "배그 닉네임 꾸미기", "카톡 닉네임 꾸미기", "닉네임 생성기"],
    defaultInput: "StarCat",
    ctaPrimary: { label: "⬜ 투명·공백 닉네임 특수문자", href: "/k/blank-text", desc: "이름 칸을 비워 보이게 하는 U+3164 / U+FFA0 공백 문자 복사" },
    ctaSecondary: { label: "🎮 SummonPet Studio 오프라인 게임 보기", href: "/#games", desc: "별그물 고양이단 · 서몬펫 · 광클대전까지 뚝딱 게임 모아보기" },
    highlights: [
      { icon: "🎮", title: "게임 로비 실시간 미리보기", body: "내가 만든 닉네임이 게임 방·클랜 목록에서 길이가 잘리지 않고 깔끔하게 보이는지 바로 확인합니다." },
      { icon: "🛡️", title: "게임 호환 안전 필터 원클릭", body: "‘게임 안전’ 필터를 켜면 클라이언트에서 네모(□)로 깨지는 확장 기호를 자동으로 제외해 줍니다." },
      { icon: "⚔️", title: "클랜 태그·왕관·날개·기호 50+ 조합", body: "♛『닉네임』♛, メ 닉네임 ツ, ༺ 닉네임 ༻ 같은 프로 게이머·클랜 감성 태그를 원탭으로 만듭니다." },
    ],
    comparison: [
      { feature: "게임 클라이언트 깨짐 방지 필터", ddukkit: "게임 안전(Game Safe) 원클릭 필터 내장", others: "깨지는 기호 무분별 노출" },
      { feature: "게임 로비 · 카톡 실시간 목업", ddukkit: "LoL/Valorant 로비 + 카톡 + 인스타 3종 목업", others: "미리보기 없음" },
      { feature: "한글 + 영문 혼합 닉네임 지원", ddukkit: "한글 프레임 20종 + 영문 폰트 20종 조합", others: "영문만 변환 가능" },
      { feature: "공백 투명 닉네임 연계", ddukkit: "U+3164 / U+FFA0 즉시 결합 가능", others: "별도 검색 필요" },
    ],
    guideSections: [
      {
        h: "게임별 닉네임 특수문자 허용 규칙 한눈에 정리",
        paragraphs: [
          "온라인 게임은 부정 사용자 필터링과 글꼴 렌더링 때문에 허용하는 특수문자 정책이 모두 다릅니다. 닉네임 변경권을 쓰기 전에 아래 기준을 꼭 확인하세요.",
        ],
        bullets: [
          "리그 오브 레전드(LoL) · 발로란트 (Riot ID): Riot ID 전환 이후 태그(#KR1) 덕분에 중복 닉네임 부담이 줄었고, 일부 기본 유니코드 기호·스몰캡스·일본어/한글 조합이 잘 표시됩니다.",
          "배틀그라운드(PUBG) · 모바일 게임: 한글 채움 문자(U+3164)나 반각 채움(U+FFA0), `メ`, `ツ`, `『』`, `★` 같은 기본 BMP 영역 문자가 가장 안전합니다.",
          "카카오톡 · 디스코드 · 스레드: 확장 유니코드(필기체, 버블체, 리본, 카오모지) 대부분이 99% 완벽하게 렌더링됩니다.",
        ],
      },
      {
        h: "촌스럽지 않고 기억에 남는 닉네임 꾸미기 3원칙",
        paragraphs: [
          "양옆에 기호를 5~6개씩 덕지덕지 붙이면 채팅창에서 닉네임이 잘려 오히려 가독성이 떨어집니다. 2~8글자의 짧은 핵심 단어에 앞뒤 1개씩만 대칭 기호(`✦ 닉네임 ✦`, `「 닉네임 」`, `♛ 닉네임`)를 얹는 것이 요즘 가장 세련된 스타일입니다.",
        ],
      },
    ],
    faqs: [
      { q: "복사한 닉네임을 게임에 넣었는데 ‘사용할 수 없는 문자’라고 나와요.", a: "상단의 ‘게임 안전’ 토글을 켜 보세요. 4바이트 확장 수학 기호 대신 전각·괄호·기본 기호만 남기므로 대부분 게임에서 통과됩니다." },
      { q: "중복 닉네임을 피하려고 안 보이는 공백을 넣을 수 있나요?", a: "네, 공백 특수문자 페이지(/k/blank-text)에서 U+3164(한글 채움) 또는 U+200B(폭 없는 공백)를 닉네임 뒤에 붙여 시도해 볼 수 있습니다. 단, 게임사 약관상 투명 공백이 차단된 경우 다른 기호를 써야 합니다." },
      { q: "한글 닉네임도 예쁘게 꾸밀 수 있나요?", a: "네! 한글을 입력하면 ‘한글 OK’ 배지가 붙은 여백체, 가운데점, 별빛 꺾쇠, 리본, 왕관, 겹꺾쇠 20종이 자동으로 꾸며집니다." },
      { q: "클랜원끼리 통일된 태그를 만들고 싶어요.", a: "입력창에 `CLAN · 이름`처럼 입력한 뒤 조합함에서 클랜 공통 기호(`♛`, `メ`, `『』`)를 앞뒤에 붙여 단체로 복사해 보세요." },
      { q: "무료로 몇 번이든 바꿀 수 있나요?", a: "네, 뚝딱의 모든 닉네임·특수문자 도구는 가입 없이 100% 무료·무제한입니다." },
    ],
    relatedSlugs: ["blank-text", "special-symbols", "insta-font", "kaomoji", "discord-bio", "dot-ascii-art"],
  },
  {
    slug: "blank-text",
    locale: "ko",
    altSlug: "invisible-text-en",
    mode: "blank",
    badge: "공백 특수문자 · 투명 닉네임 · 인스타 줄바꿈",
    h1: "공백 특수문자 · 투명 닉네임 · 인스타 줄바꿈 공백 복사 (U+3164 / U+2800)",
    lead: "일반 스페이스바는 지워져 버리는 카카오톡 투명 닉네임, 인스타그램 빈 줄바꿈, 디스코드 빈 메시지, 게임 빈 이름에 쓰는 공백 특수문자 5종을 1·3·5·10칸 단위로 1초 만에 복사하세요. 복사 전 공백 개수를 눈으로 확인하는 테스트 박스도 내장했습니다.",
    seoTitle: "공백 특수문자 복사 (U+3164 · U+2800) — 투명 닉네임·인스타 줄바꿈 공백",
    seoDesc: "카톡 투명 닉네임, 인스타 피드·바이오 줄바꿈 공백, 디스코드 빈 메시지, 게임 빈 이름용 공백 특수문자 5종(U+3164, U+2800, U+200B, U+FFA0, U+2003) 원탭 복사.",
    keywords: ["공백 특수문자", "투명 닉네임", "공백 문자 복사", "인스타 줄바꿈 공백", "카톡 빈 닉네임", "빈 문자", "U+3164", "U+2800"],
    defaultInput: "",
    ctaPrimary: { label: "🎮 게임·카톡 닉네임 꾸미기", href: "/k/nickname-maker", desc: "공백과 특수기호를 조합해 깔끔한 닉네임 완성하기" },
    ctaSecondary: { label: "✨ 인스타 폰트 · 바이오 꾸미기", href: "/k/insta-font", desc: "줄바꿈 공백과 함께 쓰는 40종 인스타 필기체·스몰캡스" },
    highlights: [
      { icon: "⬜", title: "용도별 공백 문자 5종 완벽 구분", body: "카톡·게임용 U+3164, 인스타 줄바꿈용 U+2800, 폭 없는 U+200B, 게임 대체용 U+FFA0, 정렬용 U+2003을 용도별로 바로 복사합니다." },
      { icon: "🔢", title: "1칸 · 3칸 · 5칸 · 10칸 원탭 복사", body: "여러 번 붙여넣을 필요 없이 원하는 길이의 공백 문자열을 버튼 한 번으로 클립보드에 담습니다." },
      { icon: "👁️", title: "눈에 보이는 실시간 테스트 박스", body: "복사한 투명 문자가 진짜로 몇 글자 들어갔는지 점선 표시기로 즉시 검증해 볼 수 있습니다." },
    ],
    comparison: [
      { feature: "제공 공백 유니코드 종류", ddukkit: "5종 완비 (U+3164 · U+2800 · U+200B · U+FFA0 · U+2003)", others: "U+3164 1종만 제공" },
      { feature: "인스타 줄바꿈 전용 템플릿", ddukkit: "빈 줄 유지 완성 템플릿 1탭 복사", others: "직접 조합해야 함" },
      { feature: "길이 선택 (1/3/5/10칸)", ddukkit: "버튼 1번으로 원하는 칸수 즉시 복사", others: "1칸 복사 후 반복 붙여넣기" },
      { feature: "복사 확인 테스트창", ddukkit: "실제 유니코드 포인트 & 글자수 시각화", others: "복사 성공 여부 확인 불가" },
    ],
    guideSections: [
      {
        h: "스페이스바(Space)와 공백 특수문자는 무엇이 다를까?",
        paragraphs: [
          "일반 키보드의 스페이스바(`U+0020`)는 대부분의 앱과 웹사이트가 ‘앞뒤 빈칸 제거(trim)’ 규칙으로 자동 삭제합니다. 그래서 인스타그램 피드에서 엔터를 두 번 쳐도 빈 줄이 사라져 글이 빽빽하게 붙어 버리고, 카카오톡·게임 닉네임에 스페이스만 입력하면 저장이 거부됩니다.",
          "반면 **한글 채움 문자(`U+3164`)**나 **점자 공백(`U+2800`)**은 컴퓨터가 ‘글자’로 인식하지만 화면에는 잉크가 찍히지 않는 투명 유니코드입니다. 이 원리를 활용하면 인스타 캡션의 깔끔한 문단 여백, 노션·블로그 가운데 정렬, 카카오톡·디스코드 투명 메시지까지 깔끔하게 구현할 수 있습니다.",
        ],
      },
      {
        h: "상황별로 어떤 공백 문자를 골라야 실패가 없을까?",
        paragraphs: [
          "한 가지 문자만 쓰다 안 된다고 포기할 필요 없이, 플랫폼 특성에 맞는 코드를 고르면 99% 해결됩니다.",
        ],
        bullets: [
          "인스타그램 캡션·프로필 빈 줄바꿈: 점자 공백(U+2800)이 가장 안정적입니다. 빈 줄에 U+2800 하나만 넣으면 문단 간격이 절대 사라지지 않습니다.",
          "카카오톡 투명 닉네임 · 디스코드 빈 메시지: 한글 채움 문자(U+3164)가 표준입니다.",
          "U+3164가 막힌 일부 게임/커뮤니티: 반각 한글 채움(U+FFA0) 또는 폭 없는 공백(U+200B)을 대체로 사용해 보세요.",
        ],
      },
    ],
    faqs: [
      { q: "복사 버튼을 눌렀는데 아무것도 안 보이는 게 정상인가요?", a: "네! 눈에는 보이지 않지만 실제로 클립보드에 투명 유니코드가 복사된 상태입니다. 페이지 안의 ‘공백 테스트 박스’에 붙여넣기(Ctrl+V) 해 보시면 `[U+3164]` 배지와 글자 수로 정상 복사 여부를 즉시 눈으로 확인할 수 있습니다." },
      { q: "인스타그램 글 줄바꿈할 때 어떻게 쓰나요?", a: "줄을 띄우고 싶은 빈 줄에 커서를 두고 U+2800(점자 공백) 1칸을 붙여넣기만 하면 됩니다. 또는 하단의 ‘인스타 빈 줄바꿈 완벽 틀’을 복사해 문장만 고쳐 쓰세요." },
      { q: "아이폰 사파리·크롬에서도 정상 복사되나요?", a: "네, 최신 Clipboard API와 iOS 폴백 복사 엔진을 모두 내장해 아이폰·아이패드·갤럭시 어디서나 1탭으로 복사됩니다." },
      { q: "카카오톡 이름이나 오픈채팅 닉네임에 써도 정지되지 않나요?", a: "단순 여백·꾸밈 용도로는 일반 유니코드 입력과 동일합니다. 다만 사칭이나 스팸 도배 목적의 빈 메시지 연발은 플랫폼 운영 정책에 위반될 수 있으니 건전하게 사용해 주세요." },
      { q: "공백 문자를 여러 칸 한 번에 복사할 수 있나요?", a: "네! 각 문자 카드마다 [1칸] [3칸] [5칸] [10칸] 버튼이 따로 있어 원하는 만큼 바로 복사됩니다." },
    ],
    relatedSlugs: ["insta-font", "nickname-maker", "special-symbols", "discord-bio", "kaomoji", "handwriting-font"],
  },
  {
    slug: "handwriting-font",
    locale: "ko",
    altSlug: "handwriting-font-en",
    mode: "handwriting",
    badge: "무료 손글씨 TTF · WOFF 폰트 제작",
    h1: "무료 내 손글씨 폰트 만들기 — 한글 자모 24자 조합 · TTF/WOFF 즉시 다운로드",
    lead: "남의 글씨를 흉내 내는 AI 폰트나 10만 원대 유료 외주 대신, 브라우저에서 마우스·애플펜슬·손가락으로 직접 글자를 그려 진짜 내 손글씨 TTF·WOFF 폰트 파일을 무료로 만드세요. 한글 자모 조합 + 영문 A-Z + 숫자까지 가입 없이 5분 완성!",
    seoTitle: "무료 내 손글씨 폰트 만들기 — 한글 TTF·WOFF 글씨체 제작 (가입 없음)",
    seoDesc: "가입·결제 없이 내 손글씨를 진짜 TTF·WOFF 폰트 파일로 무료 제작! 한글 자모 24자 조합 지원, 아이패드·모바일 터치 호환, 유튜브·블로그·굿노트 상업적 사용 가능.",
    keywords: ["손글씨 폰트 만들기", "내 손글씨 폰트", "무료 폰트 제작", "글씨체 만들기", "한글 폰트 만들기", "TTF 만들기", "굿노트 폰트 만들기"],
    defaultInput: "안녕, 내 손글씨!",
    ctaPrimary: { label: "✍️ 폰트공방 스튜디오 바로 열기 (무료 제작)", href: "/font/studio", desc: "지금 바로 칸에 글자를 그리고 굵기·기울기 다듬어 TTF/WOFF 다운로드" },
    ctaSecondary: { label: "✨ 설치 없이 쓰는 인스타 멋글씨 40종", href: "/k/insta-font", desc: "폰트 설치가 안 되는 인스타·카톡용 유니코드 멋글씨 변환" },
    highlights: [
      { icon: "🇰🇷", title: "영문 전용 해외 툴(Calligraphr)을 넘는 한글 지원", body: "기본 자음 14자 + 모음 10자만 그려도 한글 음절을 조합해 진짜 한글 폰트(.ttf/.woff)로 구워 줍니다." },
      { icon: "💎", title: "100% 무료 · 가입 없음 · 상업적 활용 가능", body: "직접 그린 획으로 만든 폰트 파일은 워터마크·구독료 없이 유튜브 자막, 블로그, 굿노트, 인쇄물에 자유롭게 쓰세요." },
      { icon: "📱", title: "아이패드·태블릿·스마트폰·PC 모두 OK", body: "종이에 인쇄해서 스캔할 필요 없이 화면에 바로 그리고 손떨림 다듬기 슬라이더로 매끈하게 보정합니다." },
    ],
    comparison: [
      { feature: "한글 손글씨 폰트 제작", ddukkit: "자모 24자 조합 무료 지원 (한글+영문)", others: "해외 툴(Calligraphr 등) 영문 중심 / 한글 유료" },
      { feature: "종이 인쇄·스캔 필요 여부", ddukkit: "불필요 — 화면에서 바로 그리고 즉시 미리보기", others: "템플릿 PDF 인쇄 → 필기 → 스캔 업로드 필요" },
      { feature: "가격 & 글자 수 제한", ddukkit: "100% 무료 · TTF/WOFF 즉시 다운로드", others: "무료 75자 제한 또는 월 구독/건당 수만 원" },
      { feature: "폰트 설치 불가 앱(카톡/인스타) 대응", ddukkit: "투명 PNG 손글씨 이미지 내보내기 동시 지원", others: "폰트 파일만 제공" },
    ],
    guideSections: [
      {
        h: "유니코드 ‘인스타 폰트’와 진짜 ‘손글씨 TTF 폰트’의 차이",
        paragraphs: [
          "검색창에 ‘폰트 만들기’를 치면 두 가지가 섞여 나옵니다. 첫째는 글자를 특수기호로 치환해 인스타·카톡에 복사하는 **유니코드 멋글씨**이고, 둘째는 윈도우·맥·아이패드(굿노트)·프리미어 프로·캡컷에 실제 글꼴로 설치하는 **TTF / WOFF 폰트 파일**입니다.",
          "뚝딱은 두 가지를 모두 무료로 제공합니다. 지금 보고 계신 페이지에서 실시간 문구 테스트를 해 보시고, 진짜 내 글씨체 파일을 만들고 싶다면 ‘폰트공방 스튜디오(/font/studio)’로 바로 들어가 5분 만에 TTF 파일을 받아 보세요.",
        ],
      },
      {
        h: "초보자도 예쁘게 뽑는 내 손글씨 폰트 제작 4단계 팁",
        paragraphs: [
          "한글 2,350자를 처음부터 다 그릴 필요는 없습니다. 뚝딱 폰트공방의 자모 조합과 다듬기 기능을 활용하면 5~10분 만에 놀라울 정도로 자연스러운 글씨체가 완성됩니다.",
        ],
        bullets: [
          "1단계 — 기준선 맞추기: 각 글자 칸의 중앙 가이드를 기준으로 글자 크기를 일정하게 맞추면 문장을 썼을 때 들쭉날쭉하지 않습니다.",
          "2단계 — 자음·모음 개성 살리기: ㅇ(이응)의 동그라미 모양과 ㅅ·ㅈ의 삐침 각도가 손글씨의 인상을 결정합니다.",
          "3단계 — 다듬기·굵기·기울기 슬라이더: 마우스로 그려 살짝 떨린 선도 ‘다듬기’ 슬라이더를 올리면 펜으로 쓴 듯 매끄러워집니다.",
          "4단계 — 굿노트·캡컷·윈도우 설치: 내려받은 `.ttf` 파일을 PC에선 더블클릭 → 설치, 아이패드에선 iFont 앱으로 설치하면 굿노트·키노트·캡컷에서 바로 내 글씨체를 쓸 수 있습니다.",
        ],
      },
    ],
    faqs: [
      { q: "직접 만든 손글씨 폰트를 유튜브 자막이나 상업 디자인에 써도 되나요?", a: "네! 내가 직접 그린 획으로 생성된 글자 영역의 권리는 100% 본인에게 있어 개인·상업적 용도 모두 자유롭게 쓸 수 있습니다. 비워 둔 칸을 채우는 기본 글꼴 영역도 오픈 폰트 라이선스(OFL) 기반입니다." },
      { q: "아이패드 굿노트(GoodNotes)에서도 사용할 수 있나요?", a: "네. 뚝딱 폰트공방에서 `.ttf` 파일을 다운로드한 뒤 아이패드 무료 앱(iFont 등)으로 프로파일 설치하면 굿노트·프로크리에이트·캡컷 글꼴 목록에 내 손글씨가 바로 나타납니다." },
      { q: "마우스만 있는데 손글씨를 예쁘게 그릴 수 있을까요?", a: "가능합니다! 손떨림 보정(다듬기) 슬라이더와 굵기 조절 기능이 있어 마우스로 그려도 깔끔해집니다. 스마트폰이나 태블릿에서 손가락/터치펜으로 그리면 더 자연스럽습니다." },
      { q: "내가 그린 글씨가 서버에 저장되거나 AI 학습에 쓰이나요?", a: "절대 그렇지 않습니다. 폰트 파일 생성 즉시 브라우저로 반환되며 서버에 보관하거나 AI 모델 학습에 사용하지 않습니다." },
      { q: "글자 몇 개만 그려도 폰트가 만들어지나요?", a: "네! 원하는 글자만 골라 그려도 빈 칸은 기본 글꼴로 자동 채워져 바로 테스트하고 다운로드할 수 있습니다." },
    ],
    relatedSlugs: ["insta-font", "kaomoji", "special-symbols", "dot-ascii-art", "discord-bio", "blank-text"],
  },
  {
    slug: "dot-ascii-art",
    locale: "ko",
    altSlug: "kaomoji-en",
    mode: "dotart",
    badge: "사진 도트아트 · 점자 아스키아트",
    h1: "사진 도트아트 · 브라유 점자 아스키아트 만들기 (인스타·카톡·디스코드 복사)",
    lead: "내 사진·캐릭터·그림을 텍스트만으로 이루어진 점자(브라유 ⣿) 도트아트, ASCII 문자아트, 이모지 아트로 1초 만에 변환해 카카오톡·디스코드·댓글에 그대로 붙여넣으세요. 서버 업로드 0%로 브라우저에서 바로 처리됩니다.",
    seoTitle: "사진 도트아트 · 아스키아트 변환기 — 브라유 점자 텍스트 그림 무료 만들기",
    seoDesc: "사진이나 직접 그린 그림을 카톡·디스코드·댓글에 붙여넣을 수 있는 점자 도트아트(⣿)와 아스키아트로 무료 변환. 서버 업로드 없이 브라우저에서 즉시 복사.",
    keywords: ["도트아트 변환", "아스키아트 만들기", "사진 특수문자 변환", "점자 아트", "브라유 아트", "텍스트 그림", "카톡 도트아트"],
    defaultInput: "PIXEL ART",
    ctaPrimary: { label: "🖼️ 사진 → 도트아트 변환기 바로 열기 (글꾸미)", href: "/geulkkumi/#photo", desc: "사진 선택 한 번으로 점자(브라유)·문자·이모지 아트 변환 및 폭/대비 조절" },
    ctaSecondary: { label: "✏️ 손으로 직접 도트아트 그리기", href: "/geulkkumi/#draw", desc: "픽셀 캔버스에 직접 그림을 그려 카톡·디스코드 텍스트로 복사" },
    highlights: [
      { icon: "⣿", title: "초고밀도 브라유(점자) 도트 변환", body: "1글자당 2×4=8개 도트를 찍는 유니코드 점자(U+2800~U+28FF) 엔진으로 사진 윤곽을 선명하게 재현합니다." },
      { icon: "🔒", title: "사진 서버 업로드 0바이트", body: "얼굴 사진이나 캐릭터 이미지를 올려도 외부 서버로 전송되지 않고 기기 Canvas 메모리에서 즉시 변환됩니다." },
      { icon: "💬", title: "디스코드·카톡 폭 맞춤 프리셋", body: "모바일 화면에서 줄이 어긋나 깨지지 않도록 채팅창 폭에 맞는 가로 글자 수(18~40자)와 반전 옵션을 제공합니다." },
    ],
    comparison: [
      { feature: "변환 모드 (점자·아스키·이모지)", ddukkit: "브라유 점자 + ASCII + 이모지 + 직접 그리기", others: "단순 흑백 ASCII만 지원" },
      { feature: "사진 프라이버시", ddukkit: "100% 브라우저 로컬 변환 (업로드 0)", others: "해외 서버 업로드 후 처리" },
      { feature: "카톡·디스코드 줄바꿈 깨짐 보정", ddukkit: "모바일 폭 최적화 & 투명 공백 처리", others: "폭 과다로 모바일에서 찌그러짐" },
      { feature: "PNG 이미지 저장 연계", ddukkit: "도트아트 텍스트 복사 + PNG 카드 저장", others: "텍스트 복사만 지원" },
    ],
    guideSections: [
      {
        h: "사진을 브라유(점자) 도트아트로 깔끔하게 뽑는 황금 세팅",
        paragraphs: [
          "모든 사진을 그대로 넣으면 배경 노이즈 때문에 무엇인지 알아보기 어려워집니다. 점자 아트는 명암 대비(Contrast)가 뚜렷할수록 압도적으로 선명해집니다.",
        ],
        bullets: [
          "배경이 복잡한 사진이라면? 먼저 뚝딱 파일금고의 ‘배경 제거(누끼) 도구(/files/ko/bg-remover-chroma/)’로 배경을 날린 뒤 글꾸미에 넣으면 프로급 도트아트가 나옵니다.",
          "카카오톡 채팅창 추천 가로 폭: 16~22글자 (모바일 화면에서 자동 줄바꿈이 일어나지 않는 안전 폭)",
          "디스코드·유튜브 댓글 추천 가로 폭: 28~38글자 (디스코드에서는 백틱 3개 ``` 코드블록으로 감싸면 고정폭 글꼴로 완벽 정렬됩니다)",
        ],
      },
    ],
    faqs: [
      { q: "복사한 도트아트가 카카오톡에서 옆으로 밀려 찌그러져요.", a: "가로 글자 수가 너무 길어 모바일 창에서 강제 줄바꿈이 일어났기 때문입니다. 글꾸미(/geulkkumi/#photo)에서 폭 슬라이더를 18~20 이하로 낮추면 깔끔하게 나옵니다." },
      { q: "다크모드와 라이트모드에서 그림이 반대로 보여요.", a: "배경색이 어두운 디스코드·다크모드에서는 ‘흑백 반전(Invert)’ 스위치를 켜면 밝은 부분이 점으로 찍혀 훨씬 또렷합니다." },
      { q: "사진을 넣으면 서버에 저장되나요?", a: "아니요, 100% 브라우저 내부 Canvas에서만 픽셀을 계산하므로 서버에 단 1바이트도 저장되지 않습니다." },
      { q: "사진 말고 직접 그림을 그려서 텍스트 아트로 바꿀 수도 있나요?", a: "네! 글꾸미의 ‘그리기(/geulkkumi/#draw)’ 탭에서 손가락이나 마우스로 그림을 그리면 실시간 점자 텍스트로 변환됩니다." },
      { q: "무료로 횟수 제한 없이 변환할 수 있나요?", a: "네, 가입·결제·워터마크 없이 무제한 무료입니다." },
    ],
    relatedSlugs: ["kaomoji", "special-symbols", "discord-bio", "insta-font", "nickname-maker", "blank-text"],
  },
  {
    slug: "discord-bio",
    locale: "ko",
    altSlug: "fancy-text-en",
    mode: "bio",
    badge: "디스코드 · 인스타 · 스레드 바이오",
    h1: "디스코드 · 인스타 · 스레드 프로필 바이오 템플릿 & 감성 구분선 모음",
    lead: "예쁜 프로필을 처음부터 고민할 필요 없이, 감성 미니멀·코켓 리본·게이머 클랜·개발자·카톡 상태메시지 바이오 템플릿을 1초 만에 복사하고 내 이름과 링크만 바꿔 쓰세요. 실시간 프로필 미리보기와 구분선 20종까지 무료 제공합니다.",
    seoTitle: "디스코드·인스타 프로필 바이오 템플릿 & 감성 구분선 복사 (무료)",
    seoDesc: "디스코드 내 소개(About Me), 인스타그램 바이오, 스레드 프로필, 카카오톡 상태메시지를 10초 만에 꾸미는 감성 템플릿과 구분선·특수기호·줄바꿈 공백 무료 모음.",
    keywords: ["디스코드 프로필 꾸미기", "인스타 바이오 꾸미기", "프로필 바이오 템플릿", "구분선 특수문자", "디스코드 내 소개", "스레드 프로필 꾸미기"],
    defaultInput: "Ddukkit · Creator",
    ctaPrimary: { label: "✨ 인스타 폰트 변환기 40종", href: "/k/insta-font", desc: "템플릿 안의 영어 제목을 필기체·스몰캡스로 바꿔 넣기" },
    ctaSecondary: { label: "⬜ 인스타 줄바꿈 공백(U+2800)", href: "/k/blank-text", desc: "프로필 문단 사이 빈 줄이 붙지 않게 유지하는 공백 복사" },
    highlights: [
      { icon: "📋", title: "복사 후 3초 수정 완성 바이오 틀", body: "미니멀 인스타, 코켓 리본, 디스코드 게이머/개발자, 클랜 모집, 카톡 상태메시지 템플릿을 원탭 복사합니다." },
      { icon: "📏", title: "프로필 전용 감성 구분선 20종", body: "SNS 바이오 폭에 딱 맞게 길이를 조절한 점선·별빛·리본·박스 테두리를 바로 조합할 수 있습니다." },
      { icon: "👀", title: "복사 전 실시간 바이오 목업 검증", body: "조합함에서 완성한 바이오가 모바일 프로필 화면에서 몇 줄로 보이는지 즉시 미리봅니다." },
    ],
    comparison: [
      { feature: "완성형 프로필 템플릿", ddukkit: "인스타·디스코드·카톡·클랜 6종 즉시 편집·복사", others: "단편 기호만 제공" },
      { feature: "줄바꿈 공백(U+2800) 자동 포함", ddukkit: "인스타 빈 줄 유지 공백 내장", others: "붙여넣으면 줄바꿈 붕괴" },
      { feature: "폰트 + 기호 + 카오모지 통합 편집", ddukkit: "한 화면 조합함에서 바로 조립", others: "메모장에 따로 복사해 편집" },
      { feature: "글자 수 제한 실시간 카운트", ddukkit: "인스타 150자 · 디스코드 190자 실시간 체크", others: "글자 수 확인 불가" },
    ],
    guideSections: [
      {
        h: "플랫폼별 프로필(바이오) 글자 수 제한 & 꾸미기 공식",
        paragraphs: [
          "프로필을 정성껏 꾸몄는데 저장할 때 뒷부분이 잘린 경험이 있으실 겁니다. 각 플랫폼의 글자 수 제한을 알고 맞추면 훨씬 깔끔합니다.",
        ],
        bullets: [
          "인스타그램 바이오: 최대 150자 / 4줄 이내로 구성해야 ‘더 보기’에 가리지 않고 첫 화면에 한눈에 들어옵니다.",
          "디스코드 내 소개(About Me): 최대 190자 / 마크다운(`**굵게**`, `*기울임*`, `> 인용`, `[링크](url)`)을 지원하므로 특수기호 구분선과 조합하면 효과가 극대화됩니다.",
          "스레드(Threads) · X(트위터): 최대 150~160자 / 핵심 키워드 2~3개 + 한 줄 링크 배치가 팔로우 전환율을 높입니다.",
        ],
      },
    ],
    faqs: [
      { q: "인스타그램 바이오에 빈 줄을 넣었는데 자꾸 사라져요.", a: "인스타그램은 공백 없는 엔터 줄을 자동 제거합니다. 이 페이지의 템플릿에는 이미 점자 공백(U+2800)이 들어있어 그대로 복사해 문장만 바꾸면 빈 줄이 유지됩니다." },
      { q: "디스코드 내 소개(About Me)에 넣은 구분선이 두 줄로 꺾여요.", a: "디스코드 모바일 프로필 카드는 가로 폭이 좁습니다. 구분선 기호를 10~12칸 이내(`━━━━━━━━━━`)로 쓰시면 PC와 모바일 양쪽에서 깔끔하게 한 줄로 유지됩니다." },
      { q: "템플릿 문구를 여기서 바로 고쳐서 복사할 수 있나요?", a: "네! 마음에 드는 템플릿의 ‘조합함에 불러오기’를 누르면 아래 편집창에서 내 이름·링크로 수정한 뒤 실시간 프로필 미리보기까지 확인하고 복사할 수 있습니다." },
      { q: "카카오톡 상태메시지에도 쓸 수 있나요?", a: "네, 카카오톡은 한 줄 상태메시지가 가장 깔끔하므로 ‘카톡 깔끔 상태메시지’ 템플릿이나 초승달·별빛 프레임을 추천합니다." },
      { q: "외부 링크가 여러 개일 때 어떻게 정리하면 좋을까요?", a: "인스타·디스코드 바이오에는 대표 링크 1개(예: 내 포트폴리오나 ddukkit.com)만 두고 화살표 기호(`↴`, `↳`)로 시선을 유도하면 클릭률이 높아집니다." },
    ],
    relatedSlugs: ["insta-font", "special-symbols", "blank-text", "kaomoji", "nickname-maker", "handwriting-font"],
  },
  // ── Global English SEO Hubs (4 pages) ─────────────────────────────────────
  {
    slug: "fancy-text-en",
    locale: "en",
    altSlug: "insta-font",
    mode: "fonts",
    badge: "40+ Fancy Fonts · Live Bio Preview",
    h1: "Fancy Text & Instagram Font Generator (40+ Aesthetic Styles — Copy & Paste)",
    lead: "Type once to transform your text into 40+ Unicode cursive, bold italic, aesthetic small caps, bubble, gothic blackletter, and coquette ribbon frames. Preview live inside an Instagram bio, messaging profile, or gaming lobby before copying in one tap.",
    seoTitle: "Fancy Text & Instagram Font Generator — 40+ Aesthetic Copy & Paste Fonts",
    seoDesc: "Free 40+ Unicode fancy text generator for Instagram bios, TikTok, Discord, Threads & gaming nicknames. Live profile mockup preview, iOS-safe badges & multi-symbol combine tray.",
    keywords: ["fancy text generator", "instagram font generator", "aesthetic fonts copy paste", "cursive text generator", "small caps generator", "cool fonts for bio"],
    defaultInput: "Ddukkit Studio",
    ctaPrimary: { label: "✍️ Draw Your Own Real TTF Font (Free)", href: "/k/handwriting-font-en", desc: "Need an installable TTF/WOFF font from your actual handwriting? 100% free." },
    ctaSecondary: { label: "🔒 VaultFile — 56 Zero-Upload File Tools", href: "/files/", desc: "PDF 100KB compressor, Legal Bates PDF, GDPR CSV anonymizer, HAR/.env sanitizer, Word/LLM token counter, Diff, JWT & EXIF remover." },
    highlights: [
      { icon: "📱", title: "Live Instagram, Messaging & Gaming Preview", body: "Stop guessing how fonts look after pasting — preview your styled name directly in realistic mockups." },
      { icon: "🧺", title: "Built-In Combine Tray", body: "Mix fancy cursive text + coquette ribbons + cute kaomojis into one bio line and copy everything in a single click." },
      { icon: "✅", title: "iOS / Android / Game Safety Badges", body: "Filter out Unicode blocks that break into empty boxes (□□) on older phones or game lobbies." },
    ],
    comparison: [
      { feature: "Live Social Bio & Game Preview", ddukkit: "3 built-in mockups (IG, Chat, Game)", others: "Plain text list only" },
      { feature: "Multi-Item Bio Combine Tray", ddukkit: "Combine fonts + symbols + kaomojis in 1 click", others: "Copy one fragment at a time" },
      { feature: "iOS / Game Tofu-Box Safety Filter", ddukkit: "Instant 1-click Game-Safe filter", others: "Trial & error after pasting" },
      { feature: "Zero Intrusive Popups", ddukkit: "Clean instant workspace, zero signup", others: "Heavy popup ads on copy" },
    ],
    guideSections: [
      {
        h: "How Copy-and-Paste Fancy Fonts Work Across Instagram, TikTok & Discord",
        paragraphs: [
          "Social platforms like Instagram, TikTok, X, Threads, and Discord do not let users upload custom font files to their bio fields. Instead, our generator maps standard ASCII letters to official Unicode Mathematical Alphanumeric Symbols, Small Caps, Enclosed Alphanumerics, and decorative frames.",
          "Because every character is valid Unicode text rather than CSS styling, your bold cursive, serif italic, or vaporwave fullwidth text stays intact everywhere you paste it — across iPhone, Android, Windows, and macOS.",
        ],
      },
      {
        h: "Best Practices for Aesthetic Bios Without Breaking Screen Readers",
        paragraphs: [
          "Using stylized Unicode sparingly makes your profile stand out while remaining readable and searchable.",
        ],
        bullets: [
          "Highlight your display header or 1–2 tagline words in Small Caps (ꜱᴍᴀʟʟ ᴄᴀᴘꜱ) or Bold Script, while keeping searchable keywords in clean standard text.",
          "For clean blank lines in Instagram captions and bios, pair your styled header with our Invisible Character tool (/k/invisible-text-en) using Braille Blank U+2800.",
          "Want a real installable font file (.ttf / .woff) for Canva, GoodNotes, Premiere, or web design? Try our free Handwriting Font Workshop (/font/en).",
        ],
      },
    ],
    faqs: [
      { q: "Are these Instagram fonts completely free to copy and paste?", a: "Yes — 100% free with zero signup, no limits, and instant 1-tap clipboard copy on mobile and desktop." },
      { q: "Why do some fancy fonts show as boxes (□□) in certain video games?", a: "Many game engines only bundle Basic Multilingual Plane (BMP) glyphs and skip 4-byte Mathematical Unicode symbols. Toggle the 'Game Safe' filter above to only display styles verified for gaming lobbies." },
      { q: "Can I use fancy fonts in my Instagram @username?", a: "Instagram restricts @handles to plain lowercase letters, numbers, dots, and underscores. You can paste fancy fonts freely in your Display Name, Bio, Captions, Stories, and Comments." },
      { q: "How do I combine cursive text with ribbons and cute kaomojis?", a: "Click the '+ Add' button on any font card and any symbol/kaomoji below. Your combined text appears in the bottom Combine Tray for 1-tap copying and live bio preview." },
      { q: "Can I download an actual TTF font file here too?", a: "Yes! Visit our free Handwriting Font Workshop (/font/en) to draw your own letters and download real TTF & WOFF files." },
    ],
    relatedSlugs: ["kaomoji-en", "invisible-text-en", "handwriting-font-en", "insta-font"],
  },
  {
    slug: "kaomoji-en",
    locale: "en",
    altSlug: "kaomoji",
    mode: "kaomoji",
    badge: "300+ Cute Kaomojis & Symbols",
    h1: "300+ Cute Kaomoji, Text Emoticons & Aesthetic Symbols — 1-Tap Copy",
    lead: "Copy cute bears ʕ•ᴥ•ʔ, cats (=^･ω･^=), sparkles (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧, shrugs ¯\\_(ツ)_/¯, table flips, coquette ribbons ୨୧, and bio dividers with one click. iOS & Discord safe, searchable, and paired with a multi-item combine tray.",
    seoTitle: "300+ Cute Kaomoji & Text Emoticons Copy Paste — iPhone & Discord Safe",
    seoDesc: "Search and 1-tap copy 300+ cute Japanese kaomojis, bears, cats, Lenny faces, table flips, coquette ribbons & aesthetic bio dividers. Zero popups, custom combiner included.",
    keywords: ["kaomoji copy paste", "cute kaomoji", "text emoticons", "shrug emoticon", "lenny face", "aesthetic symbols", "coquette bow symbol"],
    defaultInput: "hello world",
    ctaPrimary: { label: "🧪 Build Custom Procedural Kaomojis (/textmoji)", href: "/textmoji/studio", desc: "Mix eyes, mouths, cheeks & arms with live Unicode compatibility grades." },
    ctaSecondary: { label: "✨ 40+ Fancy Instagram Font Generator", href: "/k/fancy-text-en", desc: "Pair your favorite kaomoji with aesthetic cursive & small caps." },
    highlights: [
      { icon: "🐻", title: "300+ Curated Across 12 Categories", body: "Cute, Animals, Happy, Love, Sad, Angry/Shrug/Lenny, Hearts, Stars, Coquette Ribbons, Dividers, Gaming & Numbers." },
      { icon: "⚡", title: "True 1-Tap Copy + Combine Tray", body: "Tap any kaomoji to copy instantly, or add several symbols into the Combine Tray to build a complete Discord/IG bio." },
      { icon: "🎨", title: "Custom Emoticon Workshop Linked", body: "Need a unique face nobody else has? Launch our procedural Emoticon Workshop (/textmoji/studio) free." },
    ],
    comparison: [
      { feature: "Instant Search + 12 Categories", ddukkit: "Real-time keyword search across 300+ verified items", others: "Endless scrolling walls" },
      { feature: "Coquette Ribbons & Bio Dividers", ddukkit: "Built-in ୨୧, ꒰ঌ໒꒱, dividers & frames", others: "Kaomoji only" },
      { feature: "Custom Combiner + Live Mockup", ddukkit: "Combine text + kaomoji + symbols in 1 line", others: "Single-click copy only" },
      { feature: "Procedural Kaomoji Builder", ddukkit: "Direct integration with /textmoji/studio", others: "Static lists only" },
    ],
    guideSections: [
      {
        h: "Why Japanese Kaomojis Express More Emotion Than Standard Emojis",
        paragraphs: [
          "Unlike colorful graphic emojis that look completely different across Apple, Google, Samsung, and Windows devices, text kaomojis use pure Unicode punctuation and character geometry. You read them upright without tilting your head, and subtle shifts in eyes or arms convey exact moods from cozy warmth (˶ᵔ ᵕ ᵔ˶) to dramatic table flips (╯°□°)╯︵ ┻━┻.",
          "Tip: Save your top 3 kaomojis in iOS Text Replacement (Settings → General → Keyboard → Text Replacement) or Android Personal Dictionary so typing `.bear` expands into `ʕ•ᴥ•ʔ` anywhere.",
        ],
      },
    ],
    faqs: [
      { q: "Will these kaomojis display properly on iPhone, Android, and Discord?", a: "Yes. Every item in our curated library is checked for clean rendering on iOS, Android, Discord, Instagram, and desktop browsers." },
      { q: "How do I create my own original kaomoji?", a: "Click 'Build Custom Procedural Kaomojis' above to open /textmoji/studio, where you can mix eyes, mouths, and poses and verify breakage safety automatically." },
      { q: "Can I copy multiple symbols and text together?", a: "Yes! Tap the '+' button on any kaomoji or symbol to append it to the Combine Tray at the bottom, then copy the entire string in one tap." },
      { q: "Where can I find the coquette bow / ribbon symbol?", a: "Open the 'Ribbons' category tab right below — you will find `୨୧`, `୨♡୧`, `꒰ঌ໒꒱`, and full ribbon divider bars ready for 1-tap copy." },
      { q: "Are kaomojis free for commercial social accounts and streams?", a: "Yes, standard Unicode character sequences have zero licensing restrictions." },
    ],
    relatedSlugs: ["fancy-text-en", "invisible-text-en", "handwriting-font-en", "kaomoji"],
  },
  {
    slug: "invisible-text-en",
    locale: "en",
    altSlug: "blank-text",
    mode: "blank",
    badge: "Invisible Text · U+3164 & U+2800",
    h1: "Invisible Text & Blank Character Copy Paste (U+3164 · U+2800 · U+200B)",
    lead: "Copy verified invisible characters for blank Discord/WhatsApp messages, clean Instagram bio line breaks, and invisible gaming names. Pick 1, 3, 5, or 10 blank characters in one tap and inspect hidden code points in our live visualizer.",
    seoTitle: "Invisible Text & Blank Character Generator — Copy U+3164, U+2800 & Empty Space",
    seoDesc: "1-tap copy invisible text and blank characters (Hangul Filler U+3164, Braille Blank U+2800, Zero-Width Space U+200B) for Instagram line breaks, Discord & games.",
    keywords: ["invisible text", "blank character copy paste", "empty character", "u+3164", "u+2800 instagram line break", "invisible name generator"],
    defaultInput: "",
    ctaPrimary: { label: "✨ 40+ Fancy Instagram Font Generator", href: "/k/fancy-text-en", desc: "Pair invisible line breaks with aesthetic cursive & small caps." },
    ctaSecondary: { label: "🔒 VaultFile — 56 Zero-Upload Privacy Tools", href: "/files/", desc: "Scrub GPS EXIF, anonymize GDPR CSVs, sanitize .HAR traces, redact ChatGPT PII & compress PDFs 100% locally." },
    highlights: [
      { icon: "⬜", title: "All 5 Proven Blank Unicode Characters", body: "Hangul Filler (U+3164), Braille Blank (U+2800), Zero-Width Space (U+200B), Halfwidth Filler (U+FFA0), and Em Space (U+2003)." },
      { icon: "🔢", title: "1 / 3 / 5 / 10 Character Multi-Copy", body: "Copy the exact invisible length you need in a single click — no repeated pasting." },
      { icon: "🔍", title: "Live Hidden-Character Inspector", body: "Paste into the test box to verify exact Unicode code points and character count before sending." },
    ],
    comparison: [
      { feature: "Unicode Blank Variants", ddukkit: "5 purpose-tagged codes (IG, Discord, Games)", others: "Single unlabeled copy box" },
      { feature: "Multi-Length Copy (1/3/5/10)", ddukkit: "1-tap length presets", others: "Manual copy-paste loop" },
      { feature: "Live Invisible Visualizer", ddukkit: "Shows exact U+XXXX tags & count", others: "No verification tool" },
      { feature: "Instagram Line-Break Template", ddukkit: "Ready-to-edit IG template included", others: "Not included" },
    ],
    guideSections: [
      {
        h: "Which Invisible Character Should You Use for Instagram vs Discord vs Games?",
        paragraphs: [
          "Standard spacebar spaces (`U+0020`) are trimmed by social apps and chat forms. Invisible Unicode characters are parsed as valid non-whitespace glyphs while rendering blank visually.",
        ],
        bullets: [
          "Instagram Captions & Bio Line Breaks → Use Braille Pattern Blank (`U+2800`). Place one on every empty line so Instagram never collapses your paragraphs.",
          "Discord / WhatsApp Empty Messages → Use Hangul Filler (`U+3164`).",
          "Games & Forms Blocking U+3164 → Try Halfwidth Hangul Filler (`U+FFA0`) or Zero-Width Space (`U+200B`).",
        ],
      },
    ],
    faqs: [
      { q: "How do I know the invisible text actually copied to my clipboard?", a: "Paste into the 'Test & Visualize Box' right on this page. It reveals every hidden character as a visible badge (`[U+3164]`) along with the exact character count." },
      { q: "Which code keeps empty lines in Instagram captions?", a: "Use U+2800 (Braille Pattern Blank) or copy our ready-made Instagram Line-Break Template in one click." },
      { q: "Does this work on iPhone Safari and Android Chrome?", a: "Yes — we use both the modern Clipboard API and a mobile-safe fallback so 1-tap copy works reliably on iOS and Android." },
      { q: "Why does Discord reject Zero-Width Space alone?", a: "Discord trims U+200B as an empty message, whereas Hangul Filler (U+3164) is treated as a visible character and sends cleanly." },
      { q: "Is copying invisible characters completely free?", a: "Yes, 100% free with zero accounts or tracking." },
    ],
    relatedSlugs: ["fancy-text-en", "kaomoji-en", "handwriting-font-en", "blank-text"],
  },
  {
    slug: "handwriting-font-en",
    locale: "en",
    altSlug: "handwriting-font",
    mode: "handwriting",
    badge: "Free Handwriting TTF / WOFF Maker",
    h1: "Free Handwriting Font Maker — Draw Letters Online & Download Real TTF / WOFF",
    lead: "Turn your real handwriting into an installable TTF & WOFF font right in your browser — no printing, no scanning, no AI imitation, and no subscription fees. Supports both Latin (A–Z, a–z, 0–9) and Korean Hangul jamo composition.",
    seoTitle: "Free Handwriting Font Maker (Calligraphr Alternative) — Real TTF & WOFF",
    seoDesc: "Draw your own letters with a mouse, iPad Pencil, or finger and export real installable TTF & WOFF fonts free. Best zero-signup Calligraphr alternative with Latin & Korean support.",
    keywords: ["handwriting font generator", "make your own font free", "calligraphr alternative", "draw your own font ttf", "custom handwriting font maker", "goodnotes font maker"],
    defaultInput: "Hello, my real hand!",
    ctaPrimary: { label: "✍️ Launch Font Workshop Studio Free", href: "/font/en/studio", desc: "Draw letters in-browser, adjust smoothing/weight & download TTF/WOFF." },
    ctaSecondary: { label: "✨ Instant Copy-Paste Fancy Text (40+)", href: "/k/fancy-text-en", desc: "Need quick Unicode styles for Instagram or Discord without installing a font?" },
    highlights: [
      { icon: "⚡", title: "Zero Paper Printing or Scanning", body: "Skip Calligraphr's print → draw → scan → upload workflow. Draw straight in your browser with instant live specimen preview." },
      { icon: "💸", title: "100% Free — No 75-Glyph Paywall", body: "No accounts, no watermarks, and commercial-friendly output from your own hand-drawn strokes." },
      { icon: "🌏", title: "Latin + Korean Hangul First-Class", body: "Draw A–Z, a–z, digits, and Korean Hangul jamo (24 base strokes auto-composed into full syllables)." },
    ],
    comparison: [
      { feature: "Workflow Speed", ddukkit: "Draw directly in browser → instant TTF/WOFF", others: "Print PDF template → scan → upload" },
      { feature: "Pricing & Signup", ddukkit: "100% Free, zero account required", others: "Account required + paid Pro tier" },
      { feature: "Korean + Latin Bilingual Support", ddukkit: "Native Korean jamo + full Latin A–Z", others: "Latin-only in free plans" },
      { feature: "PNG Image Export for Social", ddukkit: "Export transparent PNG handwriting cards", others: "Font file only" },
    ],
    guideSections: [
      {
        h: "Best Free Calligraphr Alternative for iPad GoodNotes, Canva & Designers",
        paragraphs: [
          "Most handwriting font makers require creating an account, printing a paper grid, filling it out by hand, scanning it, and paying a subscription once you need smoothing or extra characters. DDUkkit Font Workshop eliminates every step of friction: open `/font/en/studio` on your iPad, tablet, phone, or PC, draw each glyph directly on the canvas, dial in the smoothing and weight sliders, and export real `.ttf` and `.woff` files immediately.",
          "Your strokes belong 100% to you and are never kept on our servers or used for AI training.",
        ],
      },
    ],
    faqs: [
      { q: "Can I install my generated TTF font in GoodNotes, Canva, or Windows/Mac?", a: "Yes! Download the `.ttf` file and install it normally on Windows/macOS, upload it to Canva Pro, or install it on iPad via iFont for GoodNotes and Procreate." },
      { q: "Does it use AI to fake my handwriting?", a: "Never. Every glyph is vectorized directly from the exact strokes you draw, plus optional smoothing and weight sliders." },
      { q: "Can I use my custom handwriting font commercially?", a: "Yes. Every glyph built from your own strokes belongs 100% to you for personal or commercial work (empty cells fall back to open-license OFL glyphs)." },
      { q: "Do I have to draw every single letter before downloading?", a: "No — you can draw just the letters you care about and download immediately; unfilled slots cleanly fall back to a base font." },
      { q: "Are my hand-drawn strokes stored on any server?", a: "No. Fonts are built on demand and delivered straight to your browser without retaining your drawings." },
    ],
    relatedSlugs: ["fancy-text-en", "kaomoji-en", "invisible-text-en", "handwriting-font"],
  },
];

export function getKeywordHub(slug: string): KeywordHubSpec | undefined {
  return KEYWORD_HUBS.find((h) => h.slug === slug);
}
