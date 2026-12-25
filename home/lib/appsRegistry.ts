// 자동 생성 파일 — 직접 수정 금지. 원본: /apps.json · 생성: infra/scripts/sync-apps.mjs
export interface AppEntry {
  id: string;
  path: string;
  type: "next" | "static" | "external";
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
    "id": "font",
    "path": "/font",
    "type": "next",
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
    "id": "files",
    "path": "/files",
    "type": "static",
    "status": "live",
    "featured": false,
    "emoji": "🛡️",
    "color": "#059669",
    "nameKo": "파일금고 (VaultFile)",
    "nameEn": "VaultFile Studio",
    "descKo": "업로드 0% · PDF·HEIC·GPS삭제·GIF·인보이스 36종",
    "descEn": "Zero-Upload 36+ PDF, HEIC, EXIF, GIF & Invoice Tools",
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
      "compress",
      "merge",
      "converter"
    ]
  },
  {
    "id": "gwangclick",
    "path": "/gwangclick",
    "type": "static",
    "status": "live",
    "featured": false,
    "emoji": "⚡",
    "color": "#0a0b0d",
    "nameKo": "광클대전",
    "nameEn": "Click Battle",
    "descKo": "민초 vs 반민초? 오늘의 떡밥에 60초 광클!",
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
    "id": "naengbiseo",
    "path": "/fridge",
    "type": "static",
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
    "id": "geulkkumi",
    "path": "/geulkkumi",
    "type": "static",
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
    "id": "mood",
    "path": "/mood",
    "type": "static",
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
  }
];
