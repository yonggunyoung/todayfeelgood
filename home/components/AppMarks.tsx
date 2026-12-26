import type { ReactNode } from "react";
import type { Locale } from "../lib/i18n";
import type { AppEntry } from "../lib/appsRegistry";
import styles from "../app/hub.module.css";

/**
 * 레지스트리 미니앱(apps.json)의 카드 비주얼.
 * 썸네일은 "실제 앱 화면을 미니어처로" 그린 SVG 목업 — 각 앱의 진짜 UI/색/특징을 반영한다.
 *  - 광클대전: 실제 다크 게임 화면(민초 #12b39a / 반민초 #7b6ef0, 타이머·게이지·글로시 탭버튼).
 *  - 냉비서  : 실제 밝은 앱 화면(초록 #2fae5f 헤더·냉장고 재고 리스트·하단 탭).
 *  - 글꾸미  : 밝은 핑크(#ff5fa2) 멋글씨 변환 리스트(스타일별 변환 + 복사 버튼).
 *  - 오늘기분: 크림톤(#FBF6EE) 구름이 마스코트 + 기분 5종 칩 + 오늘의 노래 카드.
 * 새 앱은 AppMark(아이콘) + SCENES(썸네일) 두 곳에 항목만 추가하면 된다.
 * (설정이 없는 앱은 이모지 폴백 — 깨지지 않음.)
 */

const SANS = "Pretendard, -apple-system, system-ui, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

/** 전용 비주얼이 있는 앱인지 — 타일/썸네일 분기에 사용. */
export function hasAppMark(id: string): boolean {
  return (
    id === "files" ||
    id === "fleetai" ||
    id === "vaultfile-mcp" ||
    id === "startrawl" ||
    id === "summonpet" ||
    id === "selectgear" ||
    id === "naengbiseo" ||
    id === "gwangclick" ||
    id === "geulkkumi" ||
    id === "mood"
  );
}

/** 앱별 고유 SVG 심볼(흰 면 + 본체색 악센트). 하단 아이콘 타일·메인홈 썸네일 공용. */
export function AppMark({ id, size = 30 }: { id: string; size?: number }): ReactNode {
  switch (id) {
    case "files":
      // 프라이버시 파일 금고 방패 + 체크마크.
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
          <path
            d="M24 6 L39 11.8 V23.4 C39 33.4 32.8 40.3 24 43 C15.2 40.3 9 33.4 9 23.4 V11.8 Z"
            fill="#fff"
          />
          <path
            d="M18.2 24.4 L22.3 28.5 L30.8 19.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "fleetai":
      // 멀티 PC 원격 모니터 + 터미널 프롬프트.
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
          <rect x="7" y="9" width="34" height="23" rx="4.5" fill="#fff" />
          <rect x="19" y="34" width="10" height="3.2" rx="1.5" fill="#fff" />
          <rect x="14" y="38" width="20" height="3" rx="1.5" fill="#fff" />
          <path d="M14 17 L19.5 20.5 L14 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="22.5" y1="24" x2="32" y2="24" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case "vaultfile-mcp":
      // AI 에이전트 브릿지 노드.
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
          <circle cx="14" cy="24" r="6" fill="#fff" />
          <circle cx="34" cy="14" r="5" fill="#fff" />
          <circle cx="34" cy="34" r="5" fill="#fff" />
          <line x1="19" y1="21.5" x2="29.5" y2="16" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <line x1="19" y1="26.5" x2="29.5" y2="32" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case "startrawl":
      // 별그물 우주 고양이 실루엣.
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
          <path d="M12 19 L15 9 L21 15 H27 L33 9 L36 19 C38 22 38 33 24 37 C10 33 10 22 12 19 Z" fill="#fff" />
          <circle cx="19" cy="24" r="2.2" fill="currentColor" />
          <circle cx="29" cy="24" r="2.2" fill="currentColor" />
          <path d="M22 28.5 Q24 30.5 26 28.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "summonpet":
      // 16-bit 픽셀 발바닥 펫 심볼.
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
          <circle cx="14" cy="20" r="4.2" fill="#fff" />
          <circle cx="21" cy="14" r="4.2" fill="#fff" />
          <circle cx="29" cy="14" r="4.2" fill="#fff" />
          <circle cx="35" cy="20" r="4.2" fill="#fff" />
          <ellipse cx="24.5" cy="29.5" rx="10.5" ry="8" fill="#fff" />
        </svg>
      );
    case "selectgear":
      // 기어 나침반 다이아몬드.
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
          <circle cx="24" cy="24" r="15" fill="none" stroke="#fff" strokeWidth="3.5" />
          <polygon points="24,13 28.5,24 24,35 19.5,24" fill="#fff" />
        </svg>
      );
    case "naengbiseo":
      // 양문형 냉장고 — 흰 본체에 본체색(currentColor) 분할선·손잡이.
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
          <rect x="15" y="5" width="18" height="38" rx="4.5" fill="#fff" />
          <line x1="15" y1="19" x2="33" y2="19" stroke="currentColor" strokeWidth="2.2" />
          <rect x="18.4" y="9" width="2.6" height="6.5" rx="1.3" fill="currentColor" />
          <rect x="18.4" y="23" width="2.6" height="9" rx="1.3" fill="currentColor" />
        </svg>
      );
    case "gwangclick":
      // 번개 — 속도·광클의 상징.
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
          <path d="M27 4 L12 27 h9 l-3 17 18-25 h-10 z" fill="#fff" />
        </svg>
      );
    case "geulkkumi":
      // 반짝이(별) — 멋글씨·꾸미기의 상징.
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
          <path d="M26 7 C27 18 30 21 41 23 C30 25 27 28 26 39 C25 28 22 25 11 23 C22 21 25 18 26 7 Z" fill="#fff" />
          <path d="M15 8 C15.5 12 16.5 13 20 13.5 C16.5 14 15.5 15 15 19 C14.5 15 13.5 14 10 13.5 C13.5 13 14.5 12 15 8 Z" fill="#fff" opacity="0.85" />
        </svg>
      );
    case "mood":
      // 구름 — 마스코트 '구름이'.
      return (
        <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
          <circle cx="17" cy="28" r="8" fill="#fff" />
          <circle cx="24" cy="21" r="10" fill="#fff" />
          <circle cx="32" cy="28" r="8" fill="#fff" />
          <rect x="13" y="26" width="22" height="9" rx="4.5" fill="#fff" />
          <circle cx="21" cy="26" r="1.7" fill="currentColor" />
          <circle cx="28" cy="26" r="1.7" fill="currentColor" />
        </svg>
      );
    default:
      return null;
  }
}

/** 광클대전 썸네일 — 실제 다크 게임 화면 미니어처. */
function GwangclickScene(): ReactNode {
  return (
    <svg viewBox="0 0 300 276" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }} aria-hidden>
      <defs>
        <radialGradient id="gcGlow" cx="50%" cy="0%" r="85%">
          <stop offset="0" stopColor="#12b39a" stopOpacity="0.22" />
          <stop offset="1" stopColor="#0a0b0d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gcMint" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3fe0c6" />
          <stop offset="0.46" stopColor="#12b39a" />
          <stop offset="1" stopColor="#0b7a69" />
        </linearGradient>
        <clipPath id="gcGauge">
          <rect x="22" y="54" width="256" height="12" rx="6" />
        </clipPath>
      </defs>
      <rect width="300" height="276" fill="#0a0b0d" />
      <rect width="300" height="276" fill="url(#gcGlow)" />

      {/* 헤더: LIVE · 타이머 */}
      <circle cx="26" cy="28" r="5" fill="#ff3a3a" />
      <text x="38" y="33" fill="#9da3ad" fontFamily={MONO} fontSize="13" fontWeight="700" letterSpacing="2">LIVE</text>
      <text x="278" y="38" textAnchor="end" fill="#f2f3f6" fontFamily={MONO} fontSize="30" fontWeight="900">0:42</text>

      {/* 분할 게이지(민초 vs 반민초) */}
      <rect x="22" y="54" width="256" height="12" rx="6" fill="#191c22" />
      <g clipPath="url(#gcGauge)">
        <rect x="22" y="54" width="150" height="12" fill="#12b39a" />
        <rect x="172" y="54" width="106" height="12" fill="#7b6ef0" />
      </g>
      <text x="22" y="86" fill="#3fe0c6" fontFamily={SANS} fontSize="13" fontWeight="800">민초 58%</text>
      <text x="278" y="86" textAnchor="end" fill="#a99ff7" fontFamily={SANS} fontSize="13" fontWeight="800">반민초 42%</text>

      {/* 글로시 탭 버튼 + 오브 + 라벨 */}
      <rect x="40" y="112" width="220" height="118" rx="22" fill="url(#gcMint)" />
      <rect x="40" y="112" width="220" height="40" rx="22" fill="#ffffff" opacity="0.16" />
      <circle cx="96" cy="171" r="30" fill="#0b6f5f" />
      <circle cx="87" cy="161" r="10" fill="#ffffff" opacity="0.5" />
      <text x="166" y="184" textAnchor="middle" fill="#04130f" fontFamily={SANS} fontSize="34" fontWeight="900" letterSpacing="1">민초!</text>

      {/* 콤보 배지 · 점수 팝 */}
      <rect x="206" y="96" width="50" height="26" rx="8" fill="#ffffff" />
      <text x="231" y="114" textAnchor="middle" fill="#08110d" fontFamily={MONO} fontSize="14" fontWeight="900">×3</text>
      <text x="244" y="146" fill="#ffe27a" fontFamily={SANS} fontSize="17" fontWeight="900">+2</text>
      <text x="70" y="104" fill="#ffffff" fontFamily={SANS} fontSize="14" fontWeight="900" opacity="0.85">+1</text>
    </svg>
  );
}

/** 냉비서 썸네일 — 실제 밝은 앱 화면(냉장고 재고 리스트) 미니어처. */
function NaengbiseoScene(): ReactNode {
  const rows = [
    { tint: "#eaf7ec", dot: "#2fae5f", qtyBg: "#e9f7ee", qty: "#1f9a4f", q: "2개", nameW: 116 },
    { tint: "#fdeeea", dot: "#ff453a", qtyBg: "#ffeceb", qty: "#d23b30", q: "300g", nameW: 92 },
    { tint: "#fdf6e3", dot: "#d9930d", qtyBg: "#fdf3dd", qty: "#b07a09", q: "1팩", nameW: 104 },
  ];
  return (
    <svg viewBox="0 0 300 276" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }} aria-hidden>
      <defs>
        <linearGradient id="nbHead" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#34c46b" />
          <stop offset="1" stopColor="#1f9a4f" />
        </linearGradient>
      </defs>
      <rect width="300" height="276" fill="#f2f3f7" />

      {/* 초록 헤더: 브랜드 '냉' + 절약 배지 */}
      <rect x="0" y="0" width="300" height="58" fill="url(#nbHead)" />
      <rect x="18" y="15" width="28" height="28" rx="9" fill="#ffffff" opacity="0.24" />
      <text x="32" y="35" textAnchor="middle" fill="#ffffff" fontFamily={SANS} fontSize="16" fontWeight="800">냉</text>
      <text x="56" y="35" fill="#ffffff" fontFamily={SANS} fontSize="16" fontWeight="800">냉비서</text>
      <rect x="186" y="18" width="62" height="22" rx="11" fill="#ffffff" opacity="0.26" />
      <text x="217" y="33" textAnchor="middle" fill="#ffffff" fontFamily={SANS} fontSize="12" fontWeight="800">₩8,200</text>
      <rect x="254" y="18" width="30" height="22" rx="11" fill="#ffffff" opacity="0.26" />
      <text x="269" y="33" textAnchor="middle" fill="#ffffff" fontFamily={SANS} fontSize="12" fontWeight="800">🅿</text>

      {/* 재고 리스트 카드 */}
      <text x="20" y="82" fill="#17181c" fontFamily={SANS} fontSize="13" fontWeight="800">오늘의 냉장고</text>
      <rect x="16" y="90" width="268" height="120" rx="16" fill="#ffffff" />
      {rows.map((r, i) => {
        const y = 102 + i * 36;
        return (
          <g key={i}>
            <rect x="28" y={y} width="30" height="30" rx="9" fill={r.tint} />
            <circle cx="43" cy={y + 15} r="7" fill={r.dot} />
            <rect x="68" y={y + 6} width={r.nameW} height="9" rx="4.5" fill="#e7e8ee" />
            <rect x="68" y={y + 19} width="62" height="7" rx="3.5" fill="#f0f1f5" />
            <rect x="232" y={y + 7} width="40" height="17" rx="8.5" fill={r.qtyBg} />
            <text x="252" y={y + 19} textAnchor="middle" fill={r.qty} fontFamily={SANS} fontSize="10" fontWeight="800">{r.q}</text>
          </g>
        );
      })}

      {/* 하단 탭바 */}
      <rect x="16" y="222" width="268" height="40" rx="14" fill="#ffffff" />
      <rect x="24" y="229" width="126" height="26" rx="11" fill="#e9f7ee" />
      <text x="87" y="246" textAnchor="middle" fill="#1f9a4f" fontFamily={SANS} fontSize="12.5" fontWeight="800">🧊 냉장고</text>
      <text x="214" y="246" textAnchor="middle" fill="#9aa0ab" fontFamily={SANS} fontSize="12.5" fontWeight="700">🍳 레시피</text>
    </svg>
  );
}

/** 글꾸미 썸네일 — 실제 밝은 앱 화면(멋글씨 변환 리스트) 미니어처. */
function GeulkkumiScene(): ReactNode {
  // 멋글씨 변환 행: 스타일명 + 변환된 샘플(실제 유니코드) + 복사 버튼.
  const rows = [
    { label: "볼드", sample: "𝗛𝗲𝗹𝗹𝗼" },
    { label: "필기체", sample: "𝓗𝓮𝓵𝓵𝓸" },
    { label: "버블", sample: "Ⓗⓔⓛⓛⓞ" },
  ];
  return (
    <svg viewBox="0 0 300 276" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }} aria-hidden>
      <rect width="300" height="276" fill="#fff5fb" />

      {/* 헤더: 브랜드 + 탭(특수문자 / 멋글씨* / 사진) */}
      <text x="18" y="32" fill="#d6286f" fontFamily={SANS} fontSize="17" fontWeight="900">글꾸미 ✨</text>
      <rect x="146" y="18" width="58" height="22" rx="11" fill="#ff5fa2" />
      <text x="175" y="33" textAnchor="middle" fill="#fff" fontFamily={SANS} fontSize="11.5" fontWeight="800">멋글씨</text>
      <text x="218" y="33" fill="#847b90" fontFamily={SANS} fontSize="11.5" fontWeight="700">사진</text>

      {/* 입력창 */}
      <rect x="16" y="48" width="268" height="34" rx="12" fill="#fff" stroke="#f0c8e2" strokeWidth="1.5" />
      <text x="30" y="70" fill="#2a2030" fontFamily={SANS} fontSize="15" fontWeight="700">Hello</text>
      <rect x="74" y="58" width="2" height="15" rx="1" fill="#ff5fa2" />

      {/* 변환 결과 행들 */}
      {rows.map((r, i) => {
        const y = 96 + i * 50;
        return (
          <g key={i}>
            <rect x="16" y={y} width="268" height="42" rx="13" fill="#fff" stroke="#f4e3f0" strokeWidth="1.2" />
            <rect x="28" y={y + 12} width="40" height="18" rx="9" fill="#ffe6f1" />
            <text x="48" y={y + 25} textAnchor="middle" fill="#d6286f" fontFamily={SANS} fontSize="10" fontWeight="800">{r.label}</text>
            <text x="80" y={y + 27} fill="#2a2030" fontFamily={SANS} fontSize="18" fontWeight="700">{r.sample}</text>
            <rect x="232" y={y + 9} width="40" height="24" rx="9" fill="#ff5fa2" />
            <text x="252" y={y + 25} textAnchor="middle" fill="#fff" fontFamily={SANS} fontSize="10.5" fontWeight="800">복사</text>
          </g>
        );
      })}
    </svg>
  );
}

/** 오늘 기분 썸네일 — 실제 크림톤 앱 화면(구름이 마스코트 + 기분 선택 + 오늘의 노래) 미니어처. */
function MoodScene(): ReactNode {
  // 기분 5종(색은 앱 css --mood-* 단일 출처와 동일).
  const moods = [
    { c: "#FFC95C", ko: "행복" },
    { c: "#FF9A8B", ko: "설렘" },
    { c: "#9CC3A6", ko: "평온" },
    { c: "#8AA0C9", ko: "우울" },
    { c: "#E2725B", ko: "화남" },
  ];
  const n = moods.length;
  const cw = 40, gap = 12;
  const startX = (300 - (n * cw + (n - 1) * gap)) / 2;
  return (
    <svg viewBox="0 0 300 276" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }} aria-hidden>
      <defs>
        <radialGradient id="mdHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FF9A8B" stopOpacity="0.34" />
          <stop offset="1" stopColor="#FBF6EE" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="300" height="276" fill="#FBF6EE" />
      <circle cx="150" cy="60" r="64" fill="url(#mdHalo)" />

      {/* 마스코트 '구름이' */}
      <g>
        <circle cx="126" cy="64" r="18" fill="#fff" />
        <circle cx="150" cy="52" r="23" fill="#fff" />
        <circle cx="174" cy="64" r="18" fill="#fff" />
        <rect x="118" y="58" width="64" height="20" rx="10" fill="#fff" />
        <circle cx="142" cy="60" r="2.8" fill="#2A2520" />
        <circle cx="160" cy="60" r="2.8" fill="#2A2520" />
        <circle cx="135" cy="68" r="3.4" fill="#FF9A8B" opacity="0.55" />
        <circle cx="167" cy="68" r="3.4" fill="#FF9A8B" opacity="0.55" />
        <path d="M146 66 q5 5 10 0" stroke="#2A2520" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </g>
      <text x="150" y="108" textAnchor="middle" fill="#6B6258" fontFamily={SANS} fontSize="13" fontWeight="700">오늘 기분 어때요?</text>

      {/* 기분 칩 5종 (설렘 선택 상태) */}
      {moods.map((m, i) => {
        const x = startX + i * (cw + gap);
        const on = i === 1;
        return (
          <g key={i}>
            {on && <rect x={x - 4} y={120} width={cw + 8} height={cw + 8} rx="16" fill="none" stroke="#FF6F50" strokeWidth="2.4" />}
            <rect x={x} y={124} width={cw} height={cw} rx="13" fill={m.c} />
            <circle cx={x + 14} cy={140} r="2.4" fill="#fff" />
            <circle cx={x + 26} cy={140} r="2.4" fill="#fff" />
            <path d={`M${x + 13} 148 q7 5 14 0`} stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
            <text x={x + cw / 2} y={180} textAnchor="middle" fill={on ? "#2A2520" : "#8A8278"} fontFamily={SANS} fontSize="9.5" fontWeight={on ? 800 : 600}>{m.ko}</text>
          </g>
        );
      })}

      {/* 오늘의 노래 카드 */}
      <rect x="16" y="196" width="268" height="64" rx="16" fill="#fff" stroke="#EAE0CE" strokeWidth="1.4" strokeDasharray="5 4" />
      <rect x="28" y="208" width="42" height="42" rx="12" fill="#FFE9C9" />
      <text x="49" y="235" textAnchor="middle" fill="#FF6F50" fontFamily={SANS} fontSize="20" fontWeight="900">♪</text>
      <text x="82" y="218" fill="#8A8278" fontFamily={SANS} fontSize="9.5" fontWeight="700" letterSpacing="1">오늘의 노래</text>
      <text x="82" y="236" fill="#2A2520" fontFamily={SANS} fontSize="14.5" fontWeight="800">라일락</text>
      <text x="125" y="236" fill="#8A8278" fontFamily={SANS} fontSize="11" fontWeight="600">· 아이유</text>
      <circle cx="258" cy="228" r="17" fill="#FF6F50" />
      <path d="M254 221 l9 7 -9 7 z" fill="#fff" />
    </svg>
  );
}

/** 파일금고 (VaultFile) 썸네일 — 다크 옵시디언 & 에메랄드 무업로드 파일 스튜디오 미니어처. */
function FilesScene(): ReactNode {
  const pills = [
    { label: "PDF ≤ 100KB", bg: "#10b981", fg: "#031b12", x: 18, w: 86 },
    { label: "HEIC → JPG", bg: "#4f46e5", fg: "#ffffff", x: 110, w: 84 },
    { label: "EXIF GPS ✕", bg: "#1e293b", fg: "#34d399", x: 200, w: 82 },
  ];
  return (
    <svg viewBox="0 0 300 276" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }} aria-hidden>
      <defs>
        <radialGradient id="vfGlow" cx="25%" cy="0%" r="85%">
          <stop offset="0" stopColor="#10b981" stopOpacity="0.32" />
          <stop offset="1" stopColor="#070b14" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="vfBar" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#10b981" />
          <stop offset="1" stopColor="#6366f1" />
        </linearGradient>
      </defs>
      <rect width="300" height="276" fill="#070b14" />
      <rect width="300" height="276" fill="url(#vfGlow)" />

      {/* 상단: ZERO-UPLOAD 라이브 상태 칩 */}
      <rect x="18" y="18" width="154" height="24" rx="12" fill="#064e3b" opacity="0.85" />
      <circle cx="31" cy="30" r="4.2" fill="#34d399" />
      <text x="41" y="34" fill="#6ee7b7" fontFamily={MONO} fontSize="10.5" fontWeight="800">0 B UPLOADED · RAM</text>
      <text x="282" y="34" textAnchor="end" fill="#e2e8f0" fontFamily={SANS} fontSize="12" fontWeight="800">52 TOOLS</text>

      {/* 중앙 드롭존 카드 */}
      <rect x="18" y="54" width="264" height="106" rx="16" fill="#0f172a" stroke="#10b981" strokeWidth="1.4" strokeDasharray="5 4" />
      <rect x="34" y="72" width="42" height="42" rx="12" fill="#065f46" />
      <path d="M55 80 L66 84.5 V93 C66 100.5 61.3 105.6 55 107.6 C48.7 105.6 44 100.5 44 93 V84.5 Z" fill="#34d399" />
      <text x="88" y="90" fill="#f8fafc" fontFamily={SANS} fontSize="16" fontWeight="900">VaultFile Studio</text>
      <text x="88" y="109" fill="#94a3b8" fontFamily={SANS} fontSize="11" fontWeight="600">PDF · Image · GIF · Audio · Invoice</text>
      <rect x="34" y="125" width="232" height="22" rx="7" fill="#1e293b" />
      <rect x="34" y="125" width="196" height="22" rx="7" fill="url(#vfBar)" />
      <text x="150" y="140" textAnchor="middle" fill="#ffffff" fontFamily={MONO} fontSize="10.5" fontWeight="900">2.4 MB → 96 KB (-96% SAVED)</text>

      {/* 기능 필 3종 */}
      {pills.map((p, i) => (
        <g key={i}>
          <rect x={p.x} y="174" width={p.w} height="26" rx="9" fill={p.bg} />
          <text x={p.x + p.w / 2} y="191" textAnchor="middle" fill={p.fg} fontFamily={MONO} fontSize="10" fontWeight="900">{p.label}</text>
        </g>
      ))}

      {/* 하단 파이프라인 체인 바 */}
      <rect x="18" y="212" width="264" height="46" rx="13" fill="#111827" stroke="#334155" strokeWidth="1" />
      <text x="32" y="232" fill="#a5b4fc" fontFamily={MONO} fontSize="9.5" fontWeight="800">⚡ 1-CLICK CHAIN PIPELINE</text>
      <text x="32" y="248" fill="#f1f5f9" fontFamily={SANS} fontSize="12" fontWeight="800">Convert → Resize → Strip EXIF → ZIP</text>
    </svg>
  );
}

/** FleetAI Console 썸네일 — 30fps 원격 데스크톱 + 멀티PC AI 코딩 에이전트 허브. */
function FleetaiScene(): ReactNode {
  return (
    <svg viewBox="0 0 300 276" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }} aria-hidden>
      <defs>
        <linearGradient id="faBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#081226" />
          <stop offset="1" stopColor="#122146" />
        </linearGradient>
      </defs>
      <rect width="300" height="276" fill="url(#faBg)" />
      <rect x="18" y="18" width="142" height="24" rx="12" fill="#1d4ed8" />
      <circle cx="31" cy="30" r="4" fill="#34d399" />
      <text x="41" y="34" fill="#ffffff" fontFamily={MONO} fontSize="10" fontWeight="800">30FPS H.264 LIVE</text>
      <text x="282" y="34" textAnchor="end" fill="#93c5fd" fontFamily={MONO} fontSize="10.5" fontWeight="800">0 OPEN PORTS</text>

      {/* 멀티 PC 관제 화면 */}
      <rect x="18" y="54" width="264" height="122" rx="14" fill="#0b162c" stroke="#3b82f6" strokeWidth="1.4" />
      <text x="32" y="78" fill="#60a5fa" fontFamily={MONO} fontSize="10" fontWeight="800">● PC1-MAIN  ● PC2  ● SUWON  ● HONGCHUN</text>
      <rect x="30" y="90" width="114" height="72" rx="10" fill="#172554" />
      <text x="40" y="112" fill="#e0f2fe" fontFamily={MONO} fontSize="11" fontWeight="800">Remote View</text>
      <text x="40" y="130" fill="#34d399" fontFamily={MONO} fontSize="10">H.264 · 18ms</text>
      <text x="40" y="148" fill="#93c5fd" fontFamily={MONO} fontSize="9.5">Phone Touch OK</text>
      <rect x="154" y="90" width="116" height="72" rx="10" fill="#1e1b4b" />
      <text x="164" y="112" fill="#c7d2fe" fontFamily={MONO} fontSize="11" fontWeight="800">AI Fleet Hub</text>
      <text x="164" y="130" fill="#a5b4fc" fontFamily={MONO} fontSize="9.5">Claude · Codex</text>
      <text x="164" y="148" fill="#34d399" fontFamily={MONO} fontSize="9.5">AGY · Gemini</text>

      {/* 가격/라이선스 바 */}
      <rect x="18" y="190" width="264" height="66" rx="14" fill="#0f172a" stroke="#1e40af" strokeWidth="1.2" />
      <text x="32" y="216" fill="#f8fafc" fontFamily={SANS} fontSize="15" fontWeight="900">FleetAI Console</text>
      <text x="32" y="238" fill="#94a3b8" fontFamily={SANS} fontSize="11" fontWeight="600">Free 2 PCs · Pro Lifetime $29.99</text>
      <rect x="218" y="206" width="52" height="28" rx="9" fill="#2563eb" />
      <text x="244" y="224" textAnchor="middle" fill="#fff" fontFamily={MONO} fontSize="10.5" fontWeight="900">PRO</text>
    </svg>
  );
}

/** 별그물 고양이단 (Startrawl Cats) 썸네일 — 우주 픽셀 고양이 낚시 게임. */
function StartrawlScene(): ReactNode {
  return (
    <svg viewBox="0 0 300 276" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }} aria-hidden>
      <defs>
        <linearGradient id="stSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#09152c" />
          <stop offset="0.62" stopColor="#142d59" />
          <stop offset="1" stopColor="#0d3b66" />
        </linearGradient>
      </defs>
      <rect width="300" height="276" fill="url(#stSky)" />
      {/* 픽셀 별들 */}
      {[
        [34, 34, 4], [82, 52, 3], [148, 28, 4], [216, 44, 5], [262, 74, 3], [52, 92, 3], [244, 24, 3],
      ].map(([x, y, s], i) => (
        <rect key={i} x={x} y={y} width={s} height={s} fill="#fde68a" opacity="0.9" />
      ))}
      {/* 행성 */}
      <circle cx="238" cy="86" r="24" fill="#f59e0b" />
      <ellipse cx="238" cy="88" rx="38" ry="8" fill="none" stroke="#fde68a" strokeWidth="3" />

      {/* MS Store 유료 배지 */}
      <rect x="18" y="18" width="128" height="24" rx="12" fill="#f59e0b" />
      <text x="82" y="34" textAnchor="middle" fill="#1e1b09" fontFamily={MONO} fontSize="10.5" fontWeight="900">MS STORE LIVE</text>

      {/* 바다 파도 + 목선 + 픽셀 고양이 선장 */}
      <rect x="0" y="168" width="300" height="108" fill="#0c4a6e" />
      <rect x="0" y="168" width="300" height="10" fill="#38bdf8" opacity="0.45" />
      {/* 나무 보트 */}
      <path d="M74 166 H216 L198 194 H92 Z" fill="#b45309" stroke="#fde68a" strokeWidth="2" />
      {/* 픽셀 고양이 선장 */}
      <rect x="116" y="128" width="38" height="38" rx="6" fill="#fff7ed" />
      <polygon points="116,128 124,114 132,128" fill="#fff7ed" />
      <polygon points="138,128 146,114 154,128" fill="#fff7ed" />
      <rect x="125" y="141" width="5" height="5" fill="#0f172a" />
      <rect x="140" y="141" width="5" height="5" fill="#0f172a" />
      {/* 낚싯대 & 우주 물고기 */}
      <line x1="154" y1="148" x2="210" y2="112" stroke="#fde68a" strokeWidth="3" />
      <line x1="210" y1="112" x2="210" y2="178" stroke="#bae6fd" strokeWidth="1.6" strokeDasharray="3 3" />

      {/* 하단 타이틀 */}
      <rect x="18" y="208" width="264" height="50" rx="13" fill="rgba(7,15,32,0.85)" stroke="#fbbf24" strokeWidth="1.2" />
      <text x="32" y="230" fill="#fef08a" fontFamily={SANS} fontSize="14.5" fontWeight="900">별그물 고양이단 · Startrawl</text>
      <text x="32" y="247" fill="#cbd5e1" fontFamily={MONO} fontSize="10" fontWeight="700">ZERO ADS · 100% OFFLINE · ₩5,900</text>
    </svg>
  );
}

/** 서몬펫 (SummonPet) 썸네일 — 60fps 16-bit 3D 데스크톱 & 폰 펫. */
function SummonpetScene(): ReactNode {
  return (
    <svg viewBox="0 0 300 276" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }} aria-hidden>
      <defs>
        <linearGradient id="spBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2e1065" />
          <stop offset="1" stopColor="#4c1d95" />
        </linearGradient>
      </defs>
      <rect width="300" height="276" fill="url(#spBg)" />
      <rect x="18" y="18" width="154" height="24" rx="12" fill="#a855f7" />
      <text x="95" y="34" textAnchor="middle" fill="#ffffff" fontFamily={MONO} fontSize="10" fontWeight="900">60FPS DESKTOP PET</text>
      <text x="282" y="34" textAnchor="end" fill="#e9d5ff" fontFamily={MONO} fontSize="10" fontWeight="800">OBS READY</text>

      {/* 작업표시줄 위 픽셀 펫 캐릭터 */}
      <rect x="26" y="64" width="248" height="122" rx="16" fill="#1e1b4b" stroke="#c084fc" strokeWidth="1.5" />
      <circle cx="150" cy="122" r="36" fill="#fef3c7" />
      <polygon points="122,98 130,78 144,94" fill="#fef3c7" />
      <polygon points="178,98 170,78 156,94" fill="#fef3c7" />
      <rect x="134" y="114" width="8" height="8" rx="2" fill="#1e1b4b" />
      <rect x="158" y="114" width="8" height="8" rx="2" fill="#1e1b4b" />
      <circle cx="128" cy="128" r="5" fill="#fb7185" opacity="0.6" />
      <circle cx="172" cy="128" r="5" fill="#fb7185" opacity="0.6" />
      <rect x="26" y="164" width="248" height="22" rx="6" fill="#312e81" />
      <text x="150" y="179" textAnchor="middle" fill="#c4b5fd" fontFamily={MONO} fontSize="9.5" fontWeight="800">WINDOWS · CHROME · EDGE · ANDROID</text>

      <rect x="18" y="202" width="264" height="56" rx="14" fill="rgba(15,10,36,0.84)" stroke="#a855f7" strokeWidth="1.2" />
      <text x="32" y="226" fill="#ffffff" fontFamily={SANS} fontSize="15" fontWeight="900">서몬펫 · SummonPet</text>
      <text x="32" y="245" fill="#d8b4fe" fontFamily={MONO} fontSize="10.5" fontWeight="700">NO SUBSCRIPTION · FREE / PRO</text>
    </svg>
  );
}

/** VaultFile MCP Server 썸네일. */
function VaultfileMcpScene(): ReactNode {
  return (
    <svg viewBox="0 0 300 276" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }} aria-hidden>
      <rect width="300" height="276" fill="#090d1a" />
      <rect x="18" y="18" width="144" height="24" rx="12" fill="#4f46e5" />
      <text x="90" y="34" textAnchor="middle" fill="#ffffff" fontFamily={MONO} fontSize="10" fontWeight="900">OPEN SOURCE MCP</text>
      <rect x="18" y="56" width="264" height="128" rx="14" fill="#111827" stroke="#6366f1" strokeWidth="1.4" />
      <text x="30" y="82" fill="#34d399" fontFamily={MONO} fontSize="10.5" fontWeight="800">$ claude mcp add vaultfile</text>
      <text x="30" y="102" fill="#cbd5e1" fontFamily={MONO} fontSize="9.5">  -- npx -y github:yonggunyoung/</text>
      <text x="30" y="118" fill="#a5b4fc" fontFamily={MONO} fontSize="9.5">     vaultfile-mcp</text>
      <text x="30" y="146" fill="#94a3b8" fontFamily={MONO} fontSize="9.5">✓ redact_pii · parse_ofx_to_csv</text>
      <text x="30" y="164" fill="#94a3b8" fontFamily={MONO} fontSize="9.5">✓ hash_file · shift_subtitles · ics</text>
      <rect x="18" y="200" width="264" height="58" rx="14" fill="#1e1b4b" />
      <text x="32" y="224" fill="#ffffff" fontFamily={SANS} fontSize="14.5" fontWeight="900">VaultFile MCP Server</text>
      <text x="32" y="244" fill="#c7d2fe" fontFamily={MONO} fontSize="10">MIT · Zero Dependencies · Node 20+</text>
    </svg>
  );
}

/** 셀렉트기어 (Select Gear) 썸네일. */
function SelectgearScene(): ReactNode {
  return (
    <svg viewBox="0 0 300 276" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }} aria-hidden>
      <rect width="300" height="276" fill="#0c192c" />
      <rect x="18" y="18" width="132" height="24" rx="12" fill="#0284c7" />
      <text x="84" y="34" textAnchor="middle" fill="#fff" fontFamily={MONO} fontSize="10" fontWeight="900">30s DIAGNOSTIC</text>
      <rect x="18" y="58" width="264" height="128" rx="16" fill="#12263f" stroke="#38bdf8" strokeWidth="1.2" />
      <text x="34" y="92" fill="#f8fafc" fontFamily={SANS} fontSize="18" fontWeight="900">SELECT GEAR</text>
      <text x="34" y="116" fill="#7dd3fc" fontFamily={SANS} fontSize="11.5" fontWeight="700">공식몰 실할인 검증 &amp; 단점 비교</text>
      <rect x="34" y="136" width="104" height="30" rx="10" fill="#0ea5e9" />
      <text x="86" y="155" textAnchor="middle" fill="#082f49" fontFamily={SANS} fontSize="11.5" fontWeight="900">30초 맞춤 진단</text>
      <text x="152" y="155" fill="#94a3b8" fontFamily={MONO} fontSize="10.5">VERIFIED DEALS</text>
      <rect x="18" y="202" width="264" height="54" rx="13" fill="#0f172a" />
      <text x="32" y="234" fill="#e2e8f0" fontFamily={SANS} fontSize="13.5" fontWeight="800">프리미엄 기어 큐레이션 허브 →</text>
    </svg>
  );
}

const SCENES: Record<string, () => ReactNode> = {
  files: FilesScene,
  fleetai: FleetaiScene,
  "vaultfile-mcp": VaultfileMcpScene,
  startrawl: StartrawlScene,
  summonpet: SummonpetScene,
  selectgear: SelectgearScene,
  gwangclick: GwangclickScene,
  naengbiseo: NaengbiseoScene,
  geulkkumi: GeulkkumiScene,
  mood: MoodScene,
};

/** 허브 캐러셀 카드의 썸네일. 전용 화면 목업이 있으면 그걸, 없으면 이모지 폴백. */
export function AppThumb({
  app,
  locale,
  liveLabel,
}: {
  app: AppEntry;
  locale: Locale;
  liveLabel: string;
}): ReactNode {
  void locale;
  const Scene = SCENES[app.id];
  if (Scene) {
    // 풀블리드 화면 목업 — 패딩 제거, 모서리 라운드는 카드(overflow:hidden)가 처리.
    return (
      <div className={styles.thumb} style={{ padding: 0 }}>
        <Scene />
      </div>
    );
  }
  // 폴백: 색 배경 + 이모지(기존 동작 유지).
  return (
    <div
      className={styles.thumb}
      style={{
        background: app.color ?? "var(--candy-mint)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <span className={styles.badge}>{liveLabel}</span>
      <span style={{ fontSize: "3.4rem" }} aria-hidden>
        {app.emoji ?? "🧩"}
      </span>
    </div>
  );
}
