// 자동 생성 파일 — 직접 수정 금지. 원본: /apps.json · 생성: infra/scripts/sync-apps.mjs
export interface AppEntry {
  id: string;
  path: string;
  buyUrl?: string;
  type: "next" | "static" | "external";
  category?: "game" | "utility" | "webapp";
  pricing?: "free" | "paid" | "freemium" | "opensource";
  priceKo?: string;
  priceEn?: string;
  platforms?: string[];
  status: "live" | "soon";
  featured: boolean;
  emoji?: string;
  color?: string;
  nameKo: string;
  nameEn: string;
  descKo: string;
  descEn: string;
  keywords: string[];
  port?: number;
}

export const APPS: AppEntry[] = [
  {
    "id": "sky-drop",
    "path": "/sky-drop/",
    "type": "static",
    "category": "game",
    "pricing": "free",
    "priceKo": "무료",
    "priceEn": "Free",
    "platforms": [
      "Web",
      "Mobile"
    ],
    "status": "live",
    "featured": false,
    "emoji": "☕",
    "color": "#d64132",
    "nameKo": "컵은 살렸는데 · 스카이 드롭",
    "nameEn": "Sky Drop",
    "descKo": "컵을 튕기고 선반을 접어라! 첫 120m를 피해액 0원으로 통과할 수 있을까?",
    "descEn": "Draw a spring, shake the shelves and save your mug. Can you drop 120 m without breaking a thing?",
    "keywords": [
      "스카이 드롭",
      "스카이드롭",
      "컵은 살렸는데",
      "커피",
      "카페",
      "낙하",
      "손그림",
      "물리",
      "무한",
      "브라우저 게임",
      "sky-drop",
      "sky drop",
      "coffee",
      "physics",
      "arcade",
      "free"
    ]
  },
  {
    "id": "files",
    "path": "/files",
    "buyUrl": "https://yonggun6.gumroad.com/l/vaultfile-pro",
    "type": "static",
    "category": "utility",
    "pricing": "freemium",
    "priceKo": "무료 · Pro $29",
    "priceEn": "Free · Pro $29",
    "platforms": [
      "Web",
      "Offline"
    ],
    "status": "live",
    "featured": false,
    "emoji": "🛡️",
    "color": "#059669",
    "nameKo": "파일금고 (VaultFile)",
    "nameEn": "VaultFile Studio",
    "descKo": "서버 업로드 0% · PDF·AI마스킹·JWT·Diff·글자수·GIF 52종",
    "descEn": "Zero-Upload 52 PDF, AI PII, JWT, Diff, QBO & GIF Tools",
    "keywords": [
      "pdf",
      "pdf 합치기",
      "pdf 압축",
      "100kb",
      "heic",
      "webp",
      "png",
      "jpg",
      "exif",
      "위치정보",
      "워터마크",
      "인보이스",
      "invoice",
      "gif",
      "오디오",
      "audio",
      "zip",
      "csv",
      "json",
      "qr",
      "여권사진",
      "파일변환",
      "pii",
      "chatgpt",
      "배경제거",
      "누끼",
      "ofx",
      "qbo",
      "compress",
      "merge",
      "converter"
    ]
  },
  {
    "id": "fleetai",
    "path": "https://yonggunyoung.github.io/fleetai-console/",
    "buyUrl": "https://yonggun6.gumroad.com/l/fleetai-pro",
    "type": "external",
    "category": "utility",
    "pricing": "freemium",
    "priceKo": "무료(2PC) · Pro $29.99",
    "priceEn": "Free (2 PCs) · Pro $29.99",
    "platforms": [
      "Windows",
      "Phone Web"
    ],
    "status": "live",
    "featured": false,
    "emoji": "🖥️",
    "color": "#2563eb",
    "nameKo": "FleetAI Console (원격 + 멀티PC AI)",
    "nameEn": "FleetAI Console (Remote + AI Hub)",
    "descKo": "30fps H.264 윈도우 원격 데스크톱 + Claude·Codex·Gemini 통합 관제",
    "descEn": "30fps H.264 Remote Desktop + Multi-PC Claude/Codex/Gemini Hub",
    "keywords": [
      "원격",
      "원격제어",
      "원격데스크톱",
      "remote",
      "remote desktop",
      "fleet",
      "fleetai",
      "클로드",
      "claude",
      "codex",
      "gemini",
      "ai",
      "멀티pc",
      "구독없음"
    ]
  },
  {
    "id": "vaultfile-mcp",
    "path": "/files/mcp/",
    "buyUrl": "https://github.com/yonggunyoung/vaultfile-mcp",
    "type": "external",
    "category": "utility",
    "pricing": "opensource",
    "priceKo": "무료 · 오픈소스",
    "priceEn": "Free · MIT Open Source",
    "platforms": [
      "Claude Code",
      "Cursor",
      "Antigravity"
    ],
    "status": "live",
    "featured": false,
    "emoji": "🤖",
    "color": "#4f46e5",
    "nameKo": "VaultFile MCP 서버",
    "nameEn": "VaultFile MCP Server",
    "descKo": "AI 에이전트용 무의존성 로컬 PII 마스킹·OFX·해시·자막 MCP 도구",
    "descEn": "Zero-dependency local PII, OFX, SHA-256 & SRT MCP for AI agents",
    "keywords": [
      "mcp",
      "claude code",
      "cursor",
      "antigravity",
      "ai agent",
      "오픈소스",
      "pii"
    ]
  },
  {
    "id": "startrawl",
    "path": "https://yonggunyoung.github.io/startrawl/",
    "buyUrl": "https://apps.microsoft.com/detail/9N88DHGT5CND?hl=ko-KR&gl=KR",
    "type": "external",
    "category": "game",
    "pricing": "paid",
    "priceKo": "유료 ₩5,900 · MS Store",
    "priceEn": "Paid · MS Store Live",
    "platforms": [
      "Windows"
    ],
    "status": "live",
    "featured": false,
    "emoji": "🐱",
    "color": "#0f294a",
    "nameKo": "별그물 고양이단 (Startrawl Cats)",
    "nameEn": "Startrawl Cats",
    "descKo": "여섯 행성을 여행하는 고양이 선단의 오프라인 낚시 게임",
    "descEn": "Zero ads, zero subs — 100% offline 6-planet pixel cat fishing game",
    "keywords": [
      "게임",
      "별그물",
      "별그물 고양이단",
      "startrawl",
      "고양이",
      "낚시",
      "도트게임",
      "오프라인게임",
      "비행기모드",
      "유료게임",
      "인디게임",
      "pixel",
      "cat",
      "game",
      "offline"
    ]
  },
  {
    "id": "summonpet",
    "path": "https://yonggunyoung.github.io/summonpet/",
    "buyUrl": "https://apps.microsoft.com/detail/9PBKJDJXRLZP?hl=ko-KR&gl=KR",
    "type": "external",
    "category": "game",
    "pricing": "freemium",
    "priceKo": "무료 · Pro ₩6,300~",
    "priceEn": "Free · Pro $4.99+",
    "platforms": [
      "Windows",
      "Android",
      "iOS",
      "Chrome",
      "Edge",
      "Web"
    ],
    "status": "live",
    "featured": false,
    "emoji": "🐾",
    "color": "#7c3aed",
    "nameKo": "서몬펫 (SummonPet)",
    "nameEn": "SummonPet",
    "descKo": "60fps 16-bit 3D 픽셀 데스크톱·폰 펫 & 방송 OBS 오버레이 (구독 없음)",
    "descEn": "60fps 16-bit 3D pixel desktop & phone pet companion + OBS overlay",
    "keywords": [
      "서몬펫",
      "summonpet",
      "데스크톱펫",
      "시메지",
      "shimeji",
      "봉고캣",
      "bongo cat",
      "obs",
      "오버레이",
      "픽셀",
      "펫",
      "게임",
      "pet",
      "desktop pet",
      "game"
    ]
  },
  {
    "id": "onebite",
    "path": "/onebite/",
    "type": "static",
    "category": "game",
    "pricing": "free",
    "priceKo": "무료 · 1~4인",
    "priceEn": "Free · 1–4 players",
    "platforms": [
      "PC",
      "Mobile"
    ],
    "status": "live",
    "featured": false,
    "emoji": "🍓",
    "color": "#173946",
    "nameKo": "한입만!",
    "nameEn": "One Bite!",
    "descKo": "고양이가 깨기 전에 딸기를 훔치고 크림으로 흔적을 지워요.",
    "descEn": "Steal strawberries and frost over the evidence before the cat wakes.",
    "keywords": [
      "한입만",
      "한 입만",
      "딸기",
      "케이크",
      "게임",
      "협동",
      "멀티플레이",
      "고양이",
      "생쥐",
      "세계 랭킹",
      "onebite",
      "one bite",
      "game",
      "co-op",
      "multiplayer",
      "strawberry",
      "cake",
      "heist",
      "leaderboard"
    ]
  },
  {
    "id": "gwangclick",
    "path": "/gwangclick",
    "type": "static",
    "category": "game",
    "pricing": "free",
    "priceKo": "무료 · 웹게임",
    "priceEn": "Free · Web Game",
    "platforms": [
      "Web"
    ],
    "status": "live",
    "featured": false,
    "emoji": "⚡",
    "color": "#0a0b0d",
    "nameKo": "광클대전",
    "nameEn": "Click Battle",
    "descKo": "민초 vs 반민초? 오늘의 떡밥에 60초 실시간 광클 진영전!",
    "descEn": "Pick your side and speed-click for 60 seconds!",
    "keywords": [
      "광클",
      "클릭",
      "게임",
      "광클대전",
      "민초",
      "game",
      "click",
      "speed",
      "tap"
    ]
  },
  {
    "id": "font",
    "path": "/font",
    "type": "next",
    "category": "webapp",
    "pricing": "free",
    "priceKo": "무료",
    "priceEn": "Free",
    "platforms": [
      "Web"
    ],
    "port": 3001,
    "status": "live",
    "featured": true,
    "emoji": "✍️",
    "color": "var(--candy-coral)",
    "nameKo": "폰트공방",
    "nameEn": "Font Workshop",
    "descKo": "내 손글씨가 진짜 폰트로 · 무료",
    "descEn": "Turn your handwriting into a real font · Free",
    "keywords": [
      "폰트",
      "글씨",
      "손글씨",
      "글씨체",
      "ttf",
      "woff",
      "font",
      "handwriting",
      "type"
    ]
  },
  {
    "id": "textmoji",
    "path": "/textmoji",
    "type": "next",
    "category": "webapp",
    "pricing": "free",
    "priceKo": "무료",
    "priceEn": "Free",
    "platforms": [
      "Web"
    ],
    "port": 3005,
    "status": "live",
    "featured": true,
    "emoji": "ʕ•ᴥ•ʔ",
    "color": "var(--candy-plum)",
    "nameKo": "이모티콘공방",
    "nameEn": "Emoticon Workshop",
    "descKo": "카오모지·특수문자·인싸폰트 원탭 복사",
    "descEn": "Kaomoji, symbols & fancy fonts, one-tap copy",
    "keywords": [
      "이모티콘",
      "이모지",
      "카오모지",
      "텍스트",
      "emoji",
      "emoticon",
      "kaomoji"
    ]
  },
  {
    "id": "sticker",
    "path": "/sticker",
    "type": "next",
    "category": "webapp",
    "pricing": "free",
    "priceKo": "무료",
    "priceEn": "Free",
    "platforms": [
      "Web"
    ],
    "port": 3002,
    "status": "live",
    "featured": false,
    "emoji": "🖍️",
    "color": "#dc703a",
    "nameKo": "스티커공방",
    "nameEn": "Sticker Workshop",
    "descKo": "내 그림에 표정을 더해 투명 PNG 세트로 저장",
    "descEn": "Turn a drawing into a set of transparent PNG stickers",
    "keywords": [
      "스티커",
      "표정",
      "그림",
      "투명 PNG",
      "이모티콘 만들기",
      "sticker",
      "draw"
    ]
  },
  {
    "id": "sign",
    "path": "/sign",
    "type": "next",
    "category": "webapp",
    "pricing": "free",
    "priceKo": "무료",
    "priceEn": "Free",
    "platforms": [
      "Web"
    ],
    "port": 3003,
    "status": "live",
    "featured": false,
    "emoji": "✒️",
    "color": "#375593",
    "nameKo": "싸인공방",
    "nameEn": "Signature Workshop",
    "descKo": "내 이름으로 서명을 디자인하고 PNG·SVG로 저장",
    "descEn": "Design a signature and save it as PNG or SVG",
    "keywords": [
      "싸인",
      "사인",
      "서명",
      "이름",
      "문서",
      "signature",
      "png",
      "svg"
    ]
  },
  {
    "id": "kit",
    "path": "/kit",
    "type": "next",
    "category": "webapp",
    "pricing": "free",
    "priceKo": "무료",
    "priceEn": "Free",
    "platforms": [
      "Web"
    ],
    "port": 3004,
    "status": "live",
    "featured": false,
    "emoji": "🎨",
    "color": "#187d70",
    "nameKo": "키트공방",
    "nameEn": "Brand Kit Workshop",
    "descKo": "브랜드 글꼴과 색상표를 골라 ZIP으로 다운로드",
    "descEn": "Bundle a typeface, palette and preview into a brand kit",
    "keywords": [
      "브랜드",
      "키트",
      "팔레트",
      "글꼴",
      "색상",
      "branding",
      "palette",
      "brand kit"
    ]
  },
  {
    "id": "geulkkumi",
    "path": "/geulkkumi",
    "type": "static",
    "category": "webapp",
    "pricing": "free",
    "priceKo": "무료",
    "priceEn": "Free",
    "platforms": [
      "Web"
    ],
    "status": "live",
    "featured": false,
    "emoji": "✦",
    "color": "#ff7eb6",
    "nameKo": "글꾸미",
    "nameEn": "Geulkkumi",
    "descKo": "특수문자·멋글씨 변환 · 사진을 도트·문자 아트로",
    "descEn": "Fancy fonts & symbols · photos into dot/char art",
    "keywords": [
      "특수문자",
      "멋글씨",
      "인스타폰트",
      "글씨체",
      "이모티콘",
      "카오모지",
      "텍대",
      "도트아트",
      "아스키아트",
      "닉네임",
      "font",
      "symbol",
      "kaomoji",
      "ascii"
    ]
  },
  {
    "id": "naengbiseo",
    "path": "/fridge",
    "type": "static",
    "category": "webapp",
    "pricing": "free",
    "priceKo": "무료",
    "priceEn": "Free",
    "platforms": [
      "Web"
    ],
    "status": "live",
    "featured": false,
    "emoji": "🧊",
    "color": "#2f9e6e",
    "nameKo": "냉비서",
    "nameEn": "Fridge Butler",
    "descKo": "영수증으로 냉장고 등록 · 오늘의 레시피 추천",
    "descEn": "Snap a receipt to stock your fridge · daily recipes",
    "keywords": [
      "냉장고",
      "레시피",
      "영수증",
      "요리",
      "장보기",
      "fridge",
      "recipe",
      "receipt"
    ]
  },
  {
    "id": "mood",
    "path": "/mood",
    "type": "static",
    "category": "webapp",
    "pricing": "free",
    "priceKo": "무료",
    "priceEn": "Free",
    "platforms": [
      "Web"
    ],
    "status": "live",
    "featured": false,
    "emoji": "☁️",
    "color": "#ff7a59",
    "nameKo": "오늘 기분",
    "nameEn": "Today's Mood",
    "descKo": "기분을 톡 누르면 구름이가 오늘의 노래를 골라줘요",
    "descEn": "Tap your mood — a cloud picks today's song",
    "keywords": [
      "기분",
      "노래",
      "음악",
      "감정",
      "무드",
      "구름이",
      "오늘기분",
      "mood",
      "song",
      "music"
    ]
  },
  {
    "id": "selectgear",
    "path": "https://yonggunyoung.github.io/",
    "type": "external",
    "category": "utility",
    "pricing": "free",
    "priceKo": "무료 큐레이션",
    "priceEn": "Free Curation",
    "platforms": [
      "Web"
    ],
    "status": "live",
    "featured": false,
    "emoji": "🧭",
    "color": "#0ea5e9",
    "nameKo": "셀렉트기어 (Select Gear)",
    "nameEn": "Select Gear",
    "descKo": "판매가 확인일과 제품별 장단점 비교 · 제휴 링크 포함",
    "descEn": "Compare products and dated price snapshots. Includes affiliate links.",
    "keywords": [
      "셀렉트기어",
      "기어",
      "장비",
      "추천",
      "비교",
      "할인",
      "gear",
      "review",
      "diagnostic"
    ]
  }
];
