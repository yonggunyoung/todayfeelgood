// Store buttons go to an existing public launch, download or product page.
// The external stores provide final availability and pricing for the visitor's region.
type StoreAction = {
  ko: string;
  en: string;
  href: string;
  type: "web" | "ms" | "play" | "ios" | "apk" | "buy" | "download" | "link";
};

type StoreItem = {
  genre: string;
  enGenre: string;
  copy: string;
  enCopy: string;
  highlights: string[];
  enHighlights: string[];
  actions: StoreAction[];
};

function web(href: string, ko = "웹에서 열기", en = "Open on web"): StoreAction {
  return { ko, en, href, type: "web" };
}
function pc(id: string): StoreAction {
  return { ko: "Windows 스토어", en: "Microsoft Store", href: "https://apps.microsoft.com/detail/" + id, type: "ms" };
}
function offline(slug: string): StoreAction {
  return {
    ko: "오프라인판 ZIP", en: "Offline ZIP",
    href: "https://github.com/yonggunyoung/todayfeelgood/releases/download/ddukkit-offline-v1.1.0/ddukkit-" + slug + "-offline.zip",
    type: "download",
  };
}
function product(slug: string): StoreAction {
  return { ko: "제품 소개", en: "Product site", href: "https://yonggunyoung.github.io/" + slug + "/", type: "link" };
}

export const info: Record<string, StoreItem> = {
  "sky-drop": {
    genre: "물리 아케이드", enGenre: "Physics arcade",
    copy: "컵 아래에 선을 그어 톡 튕겨 보세요. 손을 떼기 전까지 시간이 느려져요. 길이 막히면 우클릭하거나 흔들기 버튼을 눌러 선반을 접으세요. 떨어지는 물건까지 받아내야 아래층이 무사해요!",
    enCopy: "Draw a line beneath the falling mug. Time slows until you let go, then the mug bounces off your stroke. Right-click or tap Shake to fold a shelf out of the way. Catch the falling goods before they wreck the floor below!",
    highlights: ["매번 달라지는 무한 낙하", "아슬아슬하게 피하면 흔들기 충전", "마우스·터치 조작", "내 플레이 다시 보기"],
    enHighlights: ["Randomized endless descent", "Near misses recharge Shake", "Mouse and touch controls", "Watch your replay"],
    actions: [web("/sky-drop/", "바로 플레이", "Play now")],
  },
  onebite: {
    genre: "협동 액션", enGenre: "Co-op action",
    copy: "제빵사가 낮잠에 든 사이, 숟가락으로 케이크를 파고 딸기를 과자 통에 던져 넣으세요. 친구가 마지막 딸기를 챙겼다면 이제 생크림으로 굴을 막을 차례. 안에 남은 친구는 없겠죠?",
    enCopy: "Spoon a tunnel through the cake while the baker naps. Toss berries into the tin or pass them to a friend. Before you seal the tunnel with frosting, make sure everyone got out.",
    highlights: ["혼자 또는 최대 4인 협동", "세 가지 케이크", "4초 안에 이어지는 콤보", "개인·팀 세계 랭킹"],
    enHighlights: ["Solo or up to 4 players", "Three cakes", "Four-second combo window", "Solo and team leaderboards"],
    actions: [web("/onebite/", "바로 플레이", "Play now")],
  },
  gwangclick: {
    genre: "캐주얼 대전", enGenre: "Party battle",
    copy: "민트초코에 한 표로는 부족하다면 손가락을 준비하세요. 오늘의 주제에서 한쪽을 고르고 60초 동안 탭을 모아 승부를 뒤집어 보세요. 친구들끼리만 겨룰 방도 열 수 있어요.",
    enCopy: "If one vote for mint chocolate isn't enough, get ready to tap. Pick a side on today's topic and turn the tide in 60 seconds. Start a private room to settle it among friends.",
    highlights: ["60초 진영전", "친구 초대방", "오프라인 연습 모드"],
    enHighlights: ["60-second rounds", "Private rooms", "Offline practice"],
    actions: [web("/gwangclick/", "바로 플레이", "Play now"), offline("gwangclick")],
  },
  font: {
    genre: "글꼴", enGenre: "Typography",
    copy: "메모장에만 남겨둔 손글씨를 글꼴로 만들어 보세요. 칸마다 직접 쓴 글자를 한 문장으로 미리 읽어 보고, 마음에 드는 획만 남겨 문서나 웹에 쓸 수 있어요.",
    enCopy: "Turn the handwriting in your notebook into a typeface. Draw the letters, see how they sit together in a sentence, and export the result for a document or a website.",
    highlights: ["한글·로마자", "문장 미리보기", "TTF·WOFF 저장"],
    enHighlights: ["Korean and Latin letters", "Sentence preview", "TTF and WOFF export"],
    actions: [web("/font", "글꼴 만들기", "Make a font")],
  },
  textmoji: {
    genre: "이모티콘", enGenre: "Emoticons",
    copy: "눈을 바꾸고 팔을 들어 올리면 무표정한 얼굴이 응원단으로 변해요. 눈과 입, 팔을 조합하거나 마음에 드는 표정을 골라 채팅창에 붙여 넣으세요.",
    enCopy: "Change the eyes and raise the arms to turn a blank stare into a cheer. Mix your own expression or copy a favorite straight into chat.",
    highlights: ["표정 조합", "특수문자 모음", "한 번에 복사"],
    enHighlights: ["Mix and match faces", "Symbol library", "One-tap copy"],
    actions: [web("/textmoji", "표정 고르기", "Pick a face")],
  },
  sticker: {
    genre: "드로잉", enGenre: "Drawing",
    copy: "동그라미 하나만 그려도 좋아요. 같은 그림에 서로 다른 표정을 얹어, 사진이나 다이어리에 붙일 나만의 스티커 세트를 만들어 보세요.",
    enCopy: "Even a simple circle will do. Give one drawing a whole range of expressions and save a sticker set for photos or journal pages.",
    highlights: ["직접 그리기", "표정별 스티커", "투명 PNG"],
    enHighlights: ["Freehand drawing", "Expression sets", "Transparent PNG"],
    actions: [web("/sticker", "스티커 만들기", "Make stickers")],
  },
  sign: {
    genre: "디자인", enGenre: "Design",
    copy: "내 이름이 가장 잘 읽히는 서명을 골라 보세요. 문서에 바로 넣을 때는 PNG로, 크기를 바꾸며 쓸 때는 SVG로 저장할 수 있어요.",
    enCopy: "Try out ways to sign your name and pick a design that feels like you. Save a PNG for a document or an SVG you can scale.",
    highlights: ["이름으로 시안 만들기", "PNG·SVG 저장"],
    enHighlights: ["Name-based designs", "PNG and SVG export"],
    actions: [web("/sign", "서명 디자인", "Design a signature")],
  },
  kit: {
    genre: "디자인", enGenre: "Design",
    copy: "채널 이름을 정했다면 어울리는 글꼴과 색을 함께 골라 보세요. 미리보기에서 조합을 비교하고 다음 작업에도 같은 분위기를 낼 수 있도록 한 번에 묶어 두세요.",
    enCopy: "Pair a typeface with a color palette for your next channel or brand. Compare the combinations in a preview and save a kit to use on your next project.",
    highlights: ["브랜드 글꼴", "색상표 미리보기", "ZIP 묶음 저장"],
    enHighlights: ["Brand typeface", "Palette preview", "ZIP export"],
    actions: [web("/kit", "키트 만들기", "Build a kit")],
  },
  geulkkumi: {
    genre: "문자 아트", enGenre: "Text art",
    copy: "평범한 닉네임에 특수문자를 더하거나 사진 한 장을 점과 글자로 다시 그려 보세요. 채팅과 프로필에 어울리는 표현을 찾을 수 있어요.",
    enCopy: "Dress up a nickname with symbols or redraw a photo in dots and characters. Try a few versions for your next message or profile.",
    highlights: ["닉네임 꾸미기", "사진을 도트·문자 그림으로", "오프라인판 제공"],
    enHighlights: ["Nickname styling", "Photo-to-text art", "Offline edition"],
    actions: [web("/geulkkumi/"), offline("geulkkumi")],
  },
  naengbiseo: {
    genre: "생활", enGenre: "Lifestyle",
    copy: "냉장고 문을 열고도 저녁 메뉴를 못 정했다면 먼저 남은 재료를 등록해 보세요. 소비기한이 가까운 재료를 확인하고 오늘 만들 요리와 다음 장보기를 함께 계획할 수 있어요.",
    enCopy: "Still deciding what to cook? Add what's in the fridge, see what needs using soon, and plan dinner and your next shopping trip together.",
    highlights: ["식재료 목록", "소비기한 확인", "레시피 추천", "장보기 메모"],
    enHighlights: ["Ingredient inventory", "Expiry dates", "Recipe ideas", "Shopping list"],
    actions: [web("/fridge/"), offline("fridge")],
  },
  mood: {
    genre: "음악", enGenre: "Music",
    copy: "오늘 하루를 한마디로 고르면 구름이가 분위기에 맞는 노래를 추천해요. 등굣길이나 퇴근길에 첫 곡을 고르기 어려울 때 가볍게 눌러 보세요.",
    enCopy: "Pick a mood and let a little cloud suggest a song to match. Try it when you can't decide what to play on the way home.",
    highlights: ["기분별 추천", "구름이 캐릭터", "오프라인판 제공"],
    enHighlights: ["Mood-based picks", "Cloud companion", "Offline edition"],
    actions: [web("/mood/"), offline("mood")],
  },
  selectgear: {
    genre: "제품 비교", enGenre: "Shopping guide",
    copy: "필요한 기능과 포기할 수 있는 기능을 먼저 정해 보세요. 제품별 장단점과 가격을 확인한 날짜를 살펴볼 수 있어요. 일부 상품에는 제휴 링크가 포함돼요.",
    enCopy: "Start with your must-have features. Compare strengths, drawbacks and dated price snapshots before you choose. Some listings contain affiliate links.",
    highlights: ["선택 기준별 비교", "가격 확인일", "제휴 링크 포함"],
    enHighlights: ["Side-by-side tradeoffs", "Dated prices", "Affiliate links"],
    actions: [{ ko: "제품 비교하기", en: "Compare gear", href: "https://yonggunyoung.github.io/", type: "link" }],
  },
  "vaultfile-mcp": {
    genre: "개발 도구", enGenre: "Developer tools",
    copy: "코딩 도구에서 자막을 다듬고 파일의 해시를 확인하세요. 로컬 MCP 서버를 연결하면 작업 중인 파일에 바로 적용할 수 있어요.",
    enCopy: "Clean up subtitle files and check file hashes from your coding assistant. Connect the local MCP server to work directly with files on your machine.",
    highlights: ["로컬 실행", "개인정보 마스킹", "OFX·자막 처리", "오픈소스"],
    enHighlights: ["Local processing", "PII masking", "OFX and subtitles", "Open source"],
    actions: [{ko:"설치 안내", en:"Setup guide", href:"/files/mcp/", type:"link"}, {ko:"GitHub 소스", en:"Source on GitHub", href:"https://github.com/yonggunyoung/vaultfile-mcp", type:"link"}],
  },
  startrawl: {
    genre: "낚시 시뮬레이션", enGenre: "Fishing sim",
    copy: "오늘은 어느 행성에 그물을 내릴까요? 고양이 선단을 여섯 행성으로 보내고, 돌아온 배마다 어획량과 처음 만난 물고기를 확인하세요. 다음 항해는 선장 수첩을 펼쳐 정해 보세요.",
    enCopy: "Where will you cast your nets today? Send your cat crew fishing across six planets. Compare each ship's haul and plan the next voyage with your captain's log.",
    highlights: ["여섯 행성 탐험", "배별 귀항 보고서", "오프라인 플레이", "광고·인앱 결제 없음"],
    enHighlights: ["Six planets", "Ship-by-ship reports", "Offline play", "No ads or in-app purchases"],
    actions: [pc("9N88DHGT5CND"), { ko:"Google Play · 한국 3,900원", en:"Google Play · Korea", href:"https://play.google.com/store/apps/details?id=com.startrawlcats.ocean&gl=KR", type:"play" }, product("startrawl")],
  },
  summonpet: {
    genre: "펫 키우기", enGenre: "Virtual pet",
    copy: "사진 속 털빛을 닮은 픽셀 친구를 만들어 화면 위에서 산책시켜 보세요. 펫의 성격에 따라 어울리는 놀이가 달라져요. 웹에서 먼저 만나 보고 마음에 들면 기기에 맞는 앱을 골라 보세요.",
    enCopy: "Give a pixel pet the colors of your own cat or dog and watch it wander across the screen. Try an activity that suits its personality. Meet your pet in the web demo before choosing an app.",
    highlights: ["웹 체험판", "외형과 성격 꾸미기", "Windows용 OBS 오버레이"],
    enHighlights: ["Web demo", "Custom looks and personality", "OBS overlay on Windows"],
    actions: [
      web("https://yonggunyoung.github.io/summonpet/play/", "웹 체험판", "Try web demo"),
      { ko: "Google Play", en: "Google Play", href: "https://play.google.com/store/apps/details?id=com.mochinyang.app", type: "play" },
      { ko:"App Store · iOS", en:"App Store · iOS", href:"https://apps.apple.com/app/id6849752853", type:"ios" },
      pc("9PBKJDJXRLZP"),
      product("summonpet"),
    ],
  },
  fleetai: {
    genre: "생산성", enGenre: "Productivity",
    copy: "여러 PC에 맡긴 작업이 어디까지 진행됐는지 한곳에서 확인하세요. 컴퓨터를 바꿔 가며 결과를 비교하고, 휴대폰에서도 보낼 요청과 대상 기기를 먼저 검토할 수 있어요.",
    enCopy: "Track jobs across your Windows PCs in one console. Switch between machines to review results and check the destination of your next request from your phone.",
    highlights: ["Windows 원격 화면", "PC별 작업함", "휴대폰 웹 연결", "설치판·포터블판"],
    enHighlights: ["Windows remote view", "Per-PC task lists", "Phone web access", "Installer and portable editions"],
    actions: [
      pc("9NDLZSFL340R"),
      { ko:"Windows 배포판", en:"Windows releases", href:"https://github.com/yonggunyoung/fleetai-console/releases/tag/v1.0.6", type:"download" },
      { ko:"Pro 판매 페이지", en:"Pro on Gumroad", href:"https://yonggun6.gumroad.com/l/fleetai-pro", type:"buy" },
      product("fleetai-console"),
    ],
  },
  files: {
    genre: "파일 도구", enGenre: "File tools",
    copy: "메일에 넣기엔 큰 PDF를 줄이고 사진에 남은 위치 정보를 지워 보세요. 변환할 파일은 브라우저에서 처리해요. 문서와 이미지부터 영상까지 파일에 맞는 도구를 골라 쓰세요.",
    enCopy: "Shrink a PDF to fit an email or remove location tags from a photo. Pick a tool for your document, image or video and process it in your browser.",
    highlights: ["PDF 합치기·압축", "사진 위치 정보 삭제", "MP4를 GIF로 변환"],
    enHighlights: ["Merge and compress PDFs", "Remove photo location data", "MP4 to GIF"],
    actions: [
      web("/files/", "도구 열기", "Open tools"),
      { ko:"Pro 판매 페이지", en:"Pro on Gumroad", href:"https://yonggun6.gumroad.com/l/vaultfile-pro", type:"buy" },
    ],
  },
};
