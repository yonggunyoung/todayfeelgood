import { useId, type ReactNode } from "react";
import { PixelPet, SkyMug, SkyBean } from "./HubIcons";
import { WorkshopSample } from "./WorkshopSamples";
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
 * 아이콘은 HubIcons, 작업 결과 견본은 WorkshopSamples에서 관리한다.
 */

const SANS = "Pretendard, -apple-system, system-ui, sans-serif";
const MONO = "Consolas, SFMono-Regular, Menlo, monospace";

type PreviewProps = { locale: Locale };

function SkyDropScene(): ReactNode {
  const id = useId();
  const rail = "M92 150Q130 200 232 136";
  const gleam = "M0-9Q1-1 7 0 1 1 0 9-1 1-7 0-1-1 0-9";
  return (
    <svg viewBox="0 0 360 204" width="100%" height="100%" style={{ display: "block" }}
      preserveAspectRatio="xMidYMid slice" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#342e79"/><stop offset=".43" stopColor="#d87991"/>
          <stop offset=".68" stopColor="#ffbd86"/><stop offset="1" stopColor="#8a5477"/>
        </linearGradient>
      </defs>
      <rect width="360" height="204" fill={`url(#${id})`}/>
      <circle cx="142" cy="109" r="65" fill="#ffe3ac" opacity=".22"/>
      <circle cx="142" cy="109" r="52" fill="#ffe8ad"/>
      <path d="M0 145L82 116L113 126L185 111L213 118L270 108L360 138V204H0Z" fill="#bb687f" opacity=".49"/>
      <path d="M0 204V148H49V127H71V144H94V132H108V154H134V138H151V146H162V158H204V128H216V142H230V109H248V138H270V116H298V135H360V204Z" fill="#755278"/>
      {[false,true].map(right=>(
        <g key={String(right)} transform={right?"translate(360 39) scale(-1 1)":"translate(0 -8)"}>
          <path d="M0 0L54 20L48 220H0Z" fill="#30274f"/>
          <path d="M54 20L71 7L63 220H48Z" fill="#583467"/>
          {Array.from({length:10},(_,i)=>(
            <g key={i} transform={`translate(${-i*.65} ${31+i*19})`}>
              <path d="M1-8L53 1L66-8" fill="none" stroke="#f79186" strokeWidth="1.2"/>
              <path d="M12 0l10 2m7 1l12 2" stroke={i%3?"#80618e":"#ffd09a"} strokeWidth="6"/>
            </g>
          ))}
        </g>
      ))}
      <path d="M99 14L83 79M132 7l-13 42M174-4l-13 43M203 8l-7 23M214 36l-7 24" stroke="#fff2c6" strokeWidth="2" opacity=".59"/>
      <path d="M252 30Q212 87 198 153" fill="none" stroke="#fffbd8" strokeWidth="3" strokeDasharray="1 8"/>
      {[[246,39],[227,76],[211,114]].map(([x,y])=>(
        <g key={x} transform={`translate(${x} ${y}) scale(1.5)`}><SkyBean/></g>
      ))}
      <path d="M135 65q-6-13 0-20q10 9 6 20M153 40q-2-10 4-16q4 9 0 16" fill="#552639"/>
      <g transform="translate(152 101) rotate(-17) scale(2.86)"><SkyMug/></g>
      <path d={rail} fill="none" stroke="#262041" strokeWidth="14"/>
      <path d={rail} fill="none" stroke="#31f4bd" strokeWidth="8"/>
      <path d={rail} fill="none" stroke="#ddfff2" strokeWidth="3"/>
      {[[115,120],[192,41],[246,95],[159,148],[77,62]].map(([x,y])=>(
        <path key={x} d={gleam} transform={`translate(${x} ${y})`} fill="#fff7cb"/>
      ))}
    </svg>
  );
}

function OneBiteScene({ locale }: PreviewProps): ReactNode {
  const ko = locale === "ko";
  return (
    <svg viewBox="0 0 300 276" width="100%" height="100%" style={{ display: "block" }}
      preserveAspectRatio="xMidYMid slice" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <defs>
        <linearGradient id="biteNight" x2="0" y2="1">
          <stop stopColor="#111a34"/><stop offset="1" stopColor="#1e6875"/>
        </linearGradient>
        <linearGradient id="biteCream" x2="0" y2="1">
          <stop stopColor="#fff6dd"/><stop offset="1" stopColor="#edb38b"/>
        </linearGradient>
        <linearGradient id="biteRed" x2=".3" y2="1">
          <stop stopColor="#ff837e"/><stop offset=".45" stopColor="#ff3958"/><stop offset="1" stopColor="#be153e"/>
        </linearGradient>
      </defs>
      <rect width="300" height="276" fill="url(#biteNight)"/>
      <path d="M10 225V140a140 140 0 01280 0v85M17 225v-85a133 133 0 01266 0v85"
        fill="none" stroke="#e9ad7d" opacity=".3" strokeWidth="2"/>
      {[[28,108,1],[48,69,.65],[86,46,.8],[137,97,.55],[17,149,.45],[204,35,.55],[272,126,.7],[266,85,1]].map(([x,y,s]) => (
        <path key={x} d="M0-9Q1-1 7 0 1 1 0 9-1 1-7 0-1-1 0-9" fill="#ffdd86"
          transform={`translate(${x} ${y}) scale(${s})`}/>
      ))}
      <g fontFamily={SANS} fontWeight="950" textAnchor="middle" transform="rotate(-5 150 55)">
        <text x="150" y="39" fontSize="10" fill="#ffd688" letterSpacing="2.3">{ko ? "자정의 제과점" : "MIDNIGHT BAKERY"}</text>
        <text x="150" y="84" fontSize={ko ? 43 : 36} letterSpacing="-1.4" fill="#622037" stroke="#622037" strokeWidth="6">{ko ? "한입만!" : "ONE BITE!"}</text>
        <text x="150" y="79" fontSize={ko ? 43 : 36} letterSpacing="-1.4" fill="#fff4d4" stroke="#fff4d4" strokeWidth="1.3">{ko ? "한입만!" : "ONE BITE!"}</text>
      </g>
      {/* Amber mouse, midnight mask and silk scarf. */}
      <g transform="translate(117 168) rotate(-7)">
        <path d="M-50 82Q-50 39 0 36T49 82" fill="#27314c"/>
        <path d="M-44 63Q0 77 45 63" fill="none" stroke="#ffedcc" strokeWidth="8"/>
        <path d="M-34 46q-35-7-40 18l17-1-5 11q24-3 28-28" fill="#fc8540"/>
        <path d="M-43 34Q-5 61 44 33L42 48Q0 71-45 48Z" fill="#ffa33f"/>
        {[-1,1].map((side) => (
          <g key={side} transform={`translate(${side * 54} -36)`}>
            <circle r="31" fill="url(#biteCream)"/>
            <circle cy="2" r="21" fill="#ee7773"/><circle cy="7" r="15" fill="#ff9984"/>
          </g>
        ))}
        <path fill="url(#biteCream)" d="M-70 5Q-69-26-44-40Q0-61 44-40Q70-26 70 5C70 68-72 65-70 5"/>
        <path fill="#221f36" d="M-70 1C-69-42-24-48 0-32C26-48 66-41 70 1Q68 29 0 13Q-69 30-70 1"/>
        {[-1,1].map((side) => (
          <g key={side} transform={`translate(${side * 30} -7)`}>
            <ellipse rx="14" ry="19" fill="#110d20" stroke="#493245" strokeWidth="1.5"/>
            <ellipse cx="4" cy="-8" rx="5" ry="6.5" fill="white"/>
            <circle cx="-5" cy="-1" r="2" fill="#fff7d4"/>
            <path d="M-5 12Q1 15 6 11" stroke="#ee8b46" strokeWidth="3" fill="none"/>
            <ellipse cx={side * 21} cy="27" rx="10" ry="5" fill="#ed736b"/>
            <path d={`M${side * 24} 20l${side * 28}-8M${side * 22} 25l${side * 29} 4`} stroke="#542f3a" fill="none" strokeWidth="2"/>
          </g>
        ))}
        <ellipse cx="0" cy="19" rx="33" ry="22" fill="#ffe9cd"/>
        <path d="M-13 25Q0 48 13 25L0 20Z" fill="#581a39"/>
        <path d="M-6 31Q0 26 6 31Q0 38-6 31" fill="#ef7280"/>
        <path d="M-20 21Q-11 30 0 19Q11 30 20 21M0 18V12" stroke="#4d2531" fill="none" strokeWidth="2.6"/>
        <ellipse cy="9" rx="13" ry="8" fill="url(#biteRed)"/>
        <ellipse cy="6" cx="-4" rx="4" ry="2" fill="#fff"/>
      </g>
      {/* Winged strawberry. */}
      <g transform="translate(235 173) rotate(13)">
        <path fill="#fff3d9" d="M21 0C36-34 66-31 46-13Q66-14 48-1Q64 2 45 9L24 12ZM-22 0C-36-34-66-31-46-13Q-66-14-48-1Q-64 2-45 9L-24 12Z"/>
        <path d="M0-28C-53-40-28 32 0 38C25 32 54-40 0-28" fill="url(#biteRed)"/>
        <path d="M0-25Q-19-23-25-31L-7-32Q-11-42 0-43Q10-42 7-32L25-31Q17-22 0-25" fill="#75d69b"/>
        <circle cy="-34" r="5" fill="#feca46"/>
        <path d="M-14-6v2m28-2v2" stroke="#28192e" strokeWidth="7"/>
        <path d="M-5 1Q0 9 5 1" fill="none" stroke="#381834" strokeWidth="3"/>
        <path d="M-8 14v2m16-2v2M0 23v2M-20-16v2m40-2v2" stroke="#ffe984" strokeWidth="2.4"/>
      </g>
      <path d="M0 231Q151 206 300 231V276H0Z" fill="#eb5462"/>
      <path d="M0 224Q151 198 300 224V244Q285 261 271 242Q248 258 238 238Q218 251 204 235Q185 249 170 232Q150 247 130 232Q115 249 96 235Q82 251 62 238Q52 258 29 242Q15 261 0 244Z" fill="#fff3d9"/>
      <path d="M0 263Q150 241 300 263" fill="none" stroke="#ffb590" strokeWidth="4"/>
      {[-1,1].map(side => <g key={side} transform={`translate(${114 + 48*side} 218)`}>
        <ellipse rx="19" ry="13" fill="url(#biteCream)" />
        <path d="M-6 0v5M5-1v5" stroke="#e49c80" strokeWidth="2" />
      </g>)}
    </svg>
  );
}
/** 광클대전 썸네일 — 실제 다크 게임 화면 미니어처. */
function GwangclickScene({ locale }: PreviewProps): ReactNode {
  const ko = locale === "ko";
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
      <text x="22" y="86" fill="#3fe0c6" fontFamily={SANS} fontSize="13" fontWeight="800">{ko ? "민초 58%" : "Mint 58%"}</text>
      <text x="278" y="86" textAnchor="end" fill="#a99ff7" fontFamily={SANS} fontSize="13" fontWeight="800">{ko ? "반민초 42%" : "No mint 42%"}</text>

      {/* 글로시 탭 버튼 + 오브 + 라벨 */}
      <rect x="40" y="112" width="220" height="118" rx="22" fill="url(#gcMint)" />
      <rect x="40" y="112" width="220" height="40" rx="22" fill="#ffffff" opacity="0.16" />
      <circle cx="96" cy="171" r="30" fill="#0b6f5f" />
      <circle cx="87" cy="161" r="10" fill="#ffffff" opacity="0.5" />
      <text x="166" y="184" textAnchor="middle" fill="#04130f" fontFamily={SANS} fontSize="34" fontWeight="900" letterSpacing="1">{ko ? "민초!" : "Mint!"}</text>

      {/* 콤보 배지 · 점수 팝 */}
      <rect x="206" y="96" width="50" height="26" rx="8" fill="#ffffff" />
      <text x="231" y="114" textAnchor="middle" fill="#08110d" fontFamily={MONO} fontSize="14" fontWeight="900">×3</text>
      <text x="244" y="146" fill="#ffe27a" fontFamily={SANS} fontSize="17" fontWeight="900">+2</text>
      <text x="70" y="104" fill="#ffffff" fontFamily={SANS} fontSize="14" fontWeight="900" opacity="0.85">+1</text>
    </svg>
  );
}

/** 냉비서 썸네일 — 실제 밝은 앱 화면(냉장고 재고 리스트) 미니어처. */
function NaengbiseoScene({ locale }: PreviewProps): ReactNode {
  const ko = locale === "ko";
  const rows = [
    { tint: "#eaf7ec", dot: "#2fae5f", qtyBg: "#e9f7ee", qty: "#1f9a4f", q: ko ? "2개" : "2", name: ko ? "애호박" : "Zucchini" },
    { tint: "#fdeeea", dot: "#ff453a", qtyBg: "#ffeceb", qty: "#d23b30", q: "300g", name: ko ? "토마토" : "Tomatoes" },
    { tint: "#fdf6e3", dot: "#d9930d", qtyBg: "#fdf3dd", qty: "#b07a09", q: ko ? "1팩" : "1 pack", name: ko ? "달걀" : "Eggs" },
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
      <text x="32" y="35" textAnchor="middle" fill="#ffffff" fontFamily={SANS} fontSize="16" fontWeight="800">{ko ? "냉" : "F"}</text>
      <text x="56" y="35" fill="#ffffff" fontFamily={SANS} fontSize="16" fontWeight="800">{ko ? "냉비서" : "Fridge"}</text>
      <rect x="186" y="18" width="62" height="22" rx="11" fill="#ffffff" opacity="0.26" />
      <text x="217" y="33" textAnchor="middle" fill="#ffffff" fontFamily={SANS} fontSize="12" fontWeight="800">₩8,200</text>
      <rect x="254" y="18" width="30" height="22" rx="11" fill="#ffffff" opacity="0.26" />
      <text x="269" y="33" textAnchor="middle" fill="#ffffff" fontFamily={SANS} fontSize="12" fontWeight="800">P</text>

      {/* 재고 리스트 카드 */}
      <text x="20" y="82" fill="#17181c" fontFamily={SANS} fontSize="13" fontWeight="800">{ko ? "오늘의 냉장고" : "In your fridge"}</text>
      <rect x="16" y="90" width="268" height="120" rx="16" fill="#ffffff" />
      {rows.map((r, i) => {
        const y = 102 + i * 36;
        return (
          <g key={i}>
            <rect x="28" y={y} width="30" height="30" rx="9" fill={r.tint} />
            <g transform={`translate(43 ${y + 15})`}>
              {i === 0 && <path d="M-7 7q-4-4 5-12l5-5 7 7-5 5q-8 10-12 5" fill={r.dot}/>}
              {i === 1 && <><circle r="9" fill={r.dot}/><path d="M0-4l-6-5h5v-4l3 4h5Z" fill="#198158"/></>}
              {i === 2 && <path d="M-7 3c0-6 4-13 7-13s7 7 7 13a7 7 0 0 1-14 0" fill="#fff" stroke={r.dot} strokeWidth="1.5"/>}
            </g>
            <text x="69" y={y + 20} fontSize="12" fontWeight="700" fontFamily={SANS} fill="#313749">{r.name}</text>
            <rect x="232" y={y + 7} width="40" height="17" rx="8.5" fill={r.qtyBg} />
            <text x="252" y={y + 19} textAnchor="middle" fill={r.qty} fontFamily={SANS} fontSize="10" fontWeight="800">{r.q}</text>
          </g>
        );
      })}

      {/* 하단 탭바 */}
      <rect x="16" y="222" width="268" height="40" rx="14" fill="#ffffff" />
      <rect x="24" y="229" width="126" height="26" rx="11" fill="#e9f7ee" />
      <text x="87" y="246" textAnchor="middle" fill="#1f9a4f" fontFamily={SANS} fontSize="12.5" fontWeight="800">{ko ? "냉장고" : "Fridge"}</text>
      <text x="214" y="246" textAnchor="middle" fill="#9aa0ab" fontFamily={SANS} fontSize="12.5" fontWeight="700">{ko ? "레시피" : "Recipes"}</text>
    </svg>
  );
}

/** 글꾸미 썸네일 — 실제 밝은 앱 화면(멋글씨 변환 리스트) 미니어처. */
function GeulkkumiScene({ locale }: PreviewProps): ReactNode {
  const ko = locale === "ko";
  // 멋글씨 변환 행: 스타일명 + 변환된 샘플(실제 유니코드) + 복사 버튼.
  const rows = [
    { label: ko ? "볼드" : "Bold", sample: "𝗛𝗲𝗹𝗹𝗼" },
    { label: ko ? "필기체" : "Script", sample: "𝓗𝓮𝓵𝓵𝓸" },
    { label: ko ? "버블" : "Bubble", sample: "Ⓗⓔⓛⓛⓞ" },
  ];
  return (
    <svg viewBox="0 0 300 276" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }} aria-hidden>
      <rect width="300" height="276" fill="#fff5fb" />

      {/* 헤더: 브랜드 + 탭(특수문자 / 멋글씨* / 사진) */}
      <text x="18" y="32" fill="#d6286f" fontFamily={SANS} fontSize="17" fontWeight="900">{ko ? "글꾸미" : "Text Studio"}</text>
      <rect x="146" y="18" width="58" height="22" rx="11" fill="#ff5fa2" />
      <text x="175" y="33" textAnchor="middle" fill="#fff" fontFamily={SANS} fontSize="11.5" fontWeight="800">{ko ? "멋글씨" : "Style"}</text>
      <text x="218" y="33" fill="#847b90" fontFamily={SANS} fontSize="11.5" fontWeight="700">{ko ? "사진" : "Photo"}</text>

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
            <text x="252" y={y + 25} textAnchor="middle" fill="#fff" fontFamily={SANS} fontSize="10.5" fontWeight="800">{ko ? "복사" : "Copy"}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** 오늘 기분 썸네일 — 실제 크림톤 앱 화면(구름이 마스코트 + 기분 선택 + 오늘의 노래) 미니어처. */
function MoodScene({ locale }: PreviewProps): ReactNode {
  const ko = locale === "ko";
  // 기분 5종(색은 앱 css --mood-* 단일 출처와 동일).
  const moods = [
    { c: "#FFC95C", label: ko ? "행복" : "Happy" },
    { c: "#FF9A8B", label: ko ? "설렘" : "Excited" },
    { c: "#9CC3A6", label: ko ? "평온" : "Calm" },
    { c: "#8AA0C9", label: ko ? "우울" : "Sad" },
    { c: "#E2725B", label: ko ? "화남" : "Angry" },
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
      <text x="150" y="108" textAnchor="middle" fill="#6B6258" fontFamily={SANS} fontSize="13" fontWeight="700">{ko ? "오늘 기분 어때요?" : "How are you today?"}</text>

      {/* 기분 칩 5종 (설렘 선택 상태) */}
      {moods.map((m, i) => {
        const x = startX + i * (cw + gap);
        const on = i === 1;
        return (
          <g key={i}>
            {on && <rect x={x - 4} y={120} width={cw + 8} height={cw + 8} rx="16" fill="none" stroke="#FF6F50" strokeWidth="2.4" />}
            <rect x={x} y={124} width={cw} height={cw} rx="13" fill={m.c} />
            <g transform={`translate(${x + 20} 140)`} stroke="#453236" strokeWidth="2" fill="none" strokeLinecap="round">
              <path d={["M-10 0q4-6 8 0M2 0q4-6 8 0", "M-9 0h.8M8 0h.8", "M-10 0q3 3 6 0m8 0q3 3 6 0", "M-10-1l6-3M4-4l6 3M-7 2v1m14-1v1", "M-11-4l8 4M3 0l8-4M-7 2v1m14-1v1"][i]}/>
              <path d={["M-7 6q7 13 14 0Z", "M-5 6q5 7 10 0", "M-4 7q4 3 8 0", "M-6 10q6-5 12 0", "M-5 9h10"][i]}/>
            </g>
            <text x={x + cw / 2} y={180} textAnchor="middle" fill={on ? "#2A2520" : "#8A8278"} fontFamily={SANS} fontSize="9.5" fontWeight={on ? 800 : 600}>{m.label}</text>
          </g>
        );
      })}

      {/* 오늘의 노래 카드 */}
      <rect x="16" y="196" width="268" height="64" rx="16" fill="#fff" stroke="#EAE0CE" strokeWidth="1.4" strokeDasharray="5 4" />
      <rect x="28" y="208" width="42" height="42" rx="12" fill="#FFE9C9" />
      <path d="M49 236a5 4 0 1 1-3-4v-15l10 5v5l-7-4Z" fill="#ec583b" />
      <text x="82" y="218" fill="#8A8278" fontFamily={SANS} fontSize="9.5" fontWeight="700" letterSpacing="1">{ko ? "오늘의 노래" : "Today’s pick"}</text>
      <text x="82" y="236" fill="#2A2520" fontFamily={SANS} fontSize="14.5" fontWeight="800">{ko ? "라일락" : "Lilac"}</text>
      <text x="125" y="236" fill="#8A8278" fontFamily={SANS} fontSize="11" fontWeight="600">{ko ? "· 아이유" : "· IU"}</text>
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
      <text x="32" y="232" fill="#a5b4fc" fontFamily={MONO} fontSize="9.5" fontWeight="800">1-CLICK CHAIN PIPELINE</text>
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
      <path fill="#ffe794" d="M32 68h3v3h-3zm45-15h4v4h-4zm94-21h3v3h-3zm-29 64h4v4h-4zm133-66h4v4h-4zM50 122h3v3h-3zM123 27h4v4h-4z" />
      <path fill="#fff5d2" d="M56 30h4v6h6v4h-6v6h-4v-6h-6v-4h6zm102 32h4v5h5v4h-5v5h-4v-5h-5v-4h5zm104 59h4v5h5v4h-5v5h-4v-5h-5v-4h5z"/>
      <g transform="rotate(-20 218 60)">
        <circle cx="218" cy="60" r="34" fill="#ff9561"/>
        <path d="M185 55q8-38 45-26l13 9h-22v6h-17v5h19v6zm8 26h33v-6h22q-13 33-55 6" fill="#ffcb70"/>
        <path d="M185 54c-68 15 123 14 66-1" fill="none" stroke="#ffe39d" strokeWidth="5" />
      </g>
      <path fill="#137aac" d="M0 181h25v-4h34v5h24v-4h35v5h28v-5h23v-5h42v8h21v-4h24v6h44v93H0z" />
      <path fill="#06467c" d="M0 203h32v6h28v6h63v5h74v-12h28v6h38v-7h37v69H0z" />
      <path fill="#4ddbdd" d="M10 187h30v4H10zm172 47h50v5h-50zm62-37h43v4h-43zM45 231h64v5H45zM14 219h15v4H14zm72 35h29v4H86zm144-4h32v4h-32z" />
      <g shapeRendering="crispEdges">
        <path fill="#ffb25c" d="M71 164v-53h7v-9h9v6h7v8h31v-9h7v-6h8v14h6v42h-7v18H82v-11z"/>
        <path fill="#fff0d4" d="M71 160v-26h13v-5h14v-9h14v9h10v5h18v11h6v16h-8v11H80v-12z" />
        <path fill="#f87764" d="M71 105V87h8v-8h39v8h9v13h15v6H71z"/>
        <path fill="#ffcc71" d="M85 85h9v9h-9zm8 64h8v5h-8zm37 0h8v5h-8z"/>
        <path fill="#222748" d="M99 137h7v10h-7zm25 0h7v10h-7zm-12 9h7v5h-7zm-5 5h5v4h-5zm12 0h5v4h-5z"/>
      </g>
      <path d="M137 166 210 112" stroke="#ffc76a" strokeWidth="6" strokeLinecap="round"/>
      <path d="M210 112q20 25 16 58" stroke="#b6f9fa" fill="none" strokeWidth="2"/>
      <path d="M213 167h10v-6h7v5h8v16h-7v5h-8v-6h-10v5h-7v-25h7z" fill="#f78b55"/>
      <path fill="#19304f" d="M229 171h5v5h-5z"/>
      <path d="M40 169h150l-26 39H62Z" fill="#de7240"/>
      <path d="M42 169h147l-5 11H49z" fill="#ffe4a2"/>
      <path d="M60 199h110l-7 10H64z" fill="#9b483f"/>
      <path fill="#53e5e8" d="M0 201h35v-4h14v6h27v5h46v-6h30v-5h20v5h32v6h-29v-4h-17v5h-25v5H68v-4H40v-5H0z" />
    </svg>
  );
}

function SummonpetScene(): ReactNode {
  return (
    <svg viewBox="0 0 300 276" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id="spBg" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#3d2f78" />
          <stop offset="1" stopColor="#211e4a" />
        </linearGradient>
      </defs>
      <rect width="300" height="276" fill="url(#spBg)" />
      <rect x="24" y="27" width="252" height="222" rx="16" fill="#7260d6"/>
      <path fill="#a395ff" d="M24 45q0-18 18-18h216q18 0 18 18v12H24Z"/>
      <path d="M42 42h.1m12 0h.1m12 0h.1" stroke="#f8ebff" strokeWidth="7" strokeLinecap="round"/>
      <text x="150" y="46" fontSize="12" fontFamily={SANS} fontWeight="700" fill="#2f205e" textAnchor="middle">SummonPet</text>
      <path fill="#bdb7ff" d="M35 103h25v-9h11V83h27v11h11v10h18v9H35zm147 30h18v-13h13v-9h23v8h9v12h19v10h-82z"/>
      <path fill="#8d83e8" d="M24 154h27v-7h34v12h41v21h50v-15h42v-10h58v48H24z"/>
      <path fill="#443682" d="M24 198h252v35q0 16-16 16H40q-16 0-16-16z"/>
      <path fill="#b0acf4" d="M24 198h252v6H24z"/>
      <path d="M59 226h.1m20 0h.1m20 0h.1m20 0h.1" stroke="#9a95ed" strokeWidth="11" strokeLinecap="round"/>
      <text x="253" y="230" fontFamily={SANS} fontSize="13" fontWeight="700" fill="#fff" textAnchor="end">OBS</text>
      <circle cx="213" cy="225" r="5" fill="#65f0b6"/>
      <g transform="translate(56 60) scale(2.7)"><PixelPet /></g>
      <path d="M199 76h7v-6h12v6h6v-6h12v6h6v13h-6v6h-7v6h-6v5h-6v-5h-6v-6h-6v-6h-6Z" fill="#ff8899"/>
      <path d="M207 77h6v6h-6z" fill="#ffdfcf"/>
      <path fill="#ffe797" d="M54 137h5v8h8v5h-8v8h-5v-8h-8v-5h8zm178 19h5v8h8v5h-8v8h-5v-8h-8v-5h8z"/>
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
function SelectgearScene({ locale }: PreviewProps): ReactNode {
  const ko = locale === "ko";
  return (
    <svg viewBox="0 0 300 276" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }} aria-hidden>
      <rect width="300" height="276" fill="#0c192c" />
      <rect x="18" y="18" width="132" height="24" rx="12" fill="#0284c7" />
      <text x="84" y="34" textAnchor="middle" fill="#fff" fontFamily={MONO} fontSize="10" fontWeight="900">30s DIAGNOSTIC</text>
      <rect x="18" y="58" width="264" height="128" rx="16" fill="#12263f" stroke="#38bdf8" strokeWidth="1.2" />
      <text x="34" y="92" fill="#f8fafc" fontFamily={SANS} fontSize="18" fontWeight="900">SELECT GEAR</text>
      <text x="34" y="116" fill="#7dd3fc" fontFamily={SANS} fontSize="11.5" fontWeight="700">{ko ? "공식몰 실할인 검증 & 단점 비교" : "Real prices and product trade-offs"}</text>
      <rect x="34" y="136" width="104" height="30" rx="10" fill="#0ea5e9" />
      <text x="86" y="155" textAnchor="middle" fill="#082f49" fontFamily={SANS} fontSize="11.5" fontWeight="900">{ko ? "30초 맞춤 진단" : "30s quiz"}</text>
      <text x="152" y="155" fill="#94a3b8" fontFamily={MONO} fontSize="10.5">VERIFIED DEALS</text>
      <rect x="18" y="202" width="264" height="54" rx="13" fill="#0f172a" />
      <text x="32" y="234" fill="#e2e8f0" fontFamily={SANS} fontSize="13.5" fontWeight="800">{ko ? "프리미엄 기어 큐레이션 허브 →" : "Explore the gear guide →"}</text>
    </svg>
  );
}

const SCENES: Record<string, (props: PreviewProps) => ReactNode> = {
  "sky-drop": SkyDropScene,
  files: FilesScene,
  fleetai: FleetaiScene,
  "vaultfile-mcp": VaultfileMcpScene,
  startrawl: StartrawlScene,
  summonpet: SummonpetScene,
  selectgear: SelectgearScene,
  onebite: OneBiteScene,
  gwangclick: GwangclickScene,
  naengbiseo: NaengbiseoScene,
  geulkkumi: GeulkkumiScene,
  mood: MoodScene,
};

/** 허브 캐러셀 카드의 썸네일. 전용 화면 목업이 있으면 그걸, 없으면 공방 결과물 견본. */
export function AppThumb({
  app,
  locale,
  liveLabel,
}: {
  app: AppEntry;
  locale: Locale;
  liveLabel: string;
}): ReactNode {
  const Scene = SCENES[app.id];
  if (Scene) {
    // 풀블리드 화면 목업 — 패딩 제거, 모서리 라운드는 카드(overflow:hidden)가 처리.
    return (
      <span className={styles.thumb} style={{ display: "block", padding: 0 }}>
        <Scene locale={locale} />
      </span>
    );
  }
  return <WorkshopSample id={app.id} live={liveLabel} />;
}
