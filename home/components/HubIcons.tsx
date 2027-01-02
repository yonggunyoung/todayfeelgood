import type { ReactNode } from "react";
import styles from "../app/hub.module.css";

/** A folded D. The counter stays open at navigation size. */
export function HubLogo() {
  return (
    <svg className={styles.brandMark} width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
      <path fill="#5850dc" d="M2 11a9 9 0 0 1 9-9h14a9 9 0 0 1 9 9v14a9 9 0 0 1-9 9H11a9 9 0 0 1-9-9Z" />
      <path fill="#9285ff" d="M2 11a9 9 0 0 1 9-9h14q5 0 7.5 4L2 26Z" />
      <path fill="white" fillRule="evenodd" d="M10 8h7a10 10 0 1 1 0 20h-7zm5 5v10h2a5 5 0 0 0 0-10Z" />
      <path fill="#ffcd83" d="M26 4q.6 4.4 5 5-4.4.6-5 5-.6-4.4-5-5 4.4-.6 5-5" />
    </svg>
  );
}

export function PixelPet() {
  return (
    <g shapeRendering="crispEdges">
      <path fill="#452b78" d="M14 17h9v4h4v4h10v-4h4v-4h9v12h4v15h-4v4h-5v4H19v-4h-5v-4h-4V29h4Z"/>
      <path fill="#ffedc9" d="M17 20h4v4h4v4h14v-4h4v-4h4v12h4v11h-4v3h-4v3H21v-3h-4v-3h-4V32h4Z"/>
      <path fill="#ffa398" d="M18 24h3v4h-3zm25 0h3v4h-3zM16 39h5v3h-5zm27 0h5v3h-5z"/>
      <path fill="#402a47" d="M22 34h4v5h-4zm16 0h4v5h-4zm-8 4h4v3h-4zm-3 3h3v2h-3zm7 0h3v2h-3z"/>
      <path fill="#ff943e" d="M26 14h12v3h3v6h-3v3H26v-3h-3v-6h3Z"/><path fill="#69d3a0" d="M32 15v-5h8v3h-4v2Z"/><path fill="#ffdd8b" d="M27 17h5v3h-5Z"/>
    </g>
  );
}

/** The same flower mug appears on both the launcher and the wide cover. */
export function SkyMug() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M-10-6C-27-12-25 10-10 7" fill="none" stroke="#60243b" strokeWidth="7"/>
      <path d="M-10-6C-27-12-25 10-10 7" fill="none" stroke="#ff7451" strokeWidth="4"/>
      <path d="M-15-10Q-15 6-12 11C-9 15 9 15 12 11Q15 6 15-10Z" fill="#bb1e3b" stroke="#68213b" strokeWidth="1.8"/>
      <path d="M-14-10L-12 7Q-10 13 7 11Q12 10 13-9Z" fill="#ff4e43"/>
      <path d="M-11-5l1.3 10" fill="none" stroke="#ff986c" strokeWidth="2.4"/>
      <ellipse cy="-10" rx="15" ry="4" fill="#61232e" stroke="#fff0ce" strokeWidth="2"/>
      <path d="M-11-9q11-5 22 0Q0-6-11-9" fill="#36162b"/>
      <g transform="translate(2 2)" fill="#fffce5">
        {[0,60,120,180,240,300].map(a=><ellipse key={a} transform={`rotate(${a})`} cy="-4" rx="2" ry="3.2"/>)}
        <circle r="2.7" fill="#ffb636"/>
      </g>
    </g>
  );
}

export function SkyBean() {
  return (
    <g transform="rotate(29)" strokeLinecap="round">
      <ellipse rx="7" ry="9" fill="#93482a" stroke="#ffd05b" strokeWidth="2"/>
      <path d="M1-7C-4-2 4 2-1 7" stroke="#ffdc79" strokeWidth="1.8" fill="none"/>
      <path d="M-4-5l-1 2" stroke="#fffcde" strokeWidth="1.6"/>
    </g>
  );
}

const spark = "M0-5Q.6-.6 5 0 .6.6 0 5-.6.6-5 0-.6-.6 0-5";
const badges: Record<string, [string, string, ReactNode]> = {
  "sky-drop": ["#814c98", "#262152", <>
    <path d="M12 8l-1 9M29 4l-1 8M37 8l-1 3" stroke="#ffdfa1" strokeWidth="2"/>
    <g transform="translate(29 29) rotate(-13)"><SkyMug/></g>
    <g transform="translate(53 13) scale(.87)"><SkyBean/></g>
    <path d={spark} fill="#fff8c1" transform="translate(51 34) scale(.83)"/>
    <path d="M9 46Q22 59 55 47" fill="none" stroke="#67ffcf" strokeWidth="5"/>
    <path d="M9 45Q22 58 55 46" fill="none" stroke="#e3fff3" strokeWidth="1.5"/>
  </>],
  files: ["#15b890", "#02705a", <>
    <path d="M10 19a5 5 0 0 1 5-5h12l5 5h16a5 5 0 0 1 5 5v20a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6Z" fill="#025946"/>
    <path d="M17 16h22l7 7v17H17Z" fill="#cefff2"/><path fill="#fff" d="M17 16h22v8h7v16H17Z"/>
    <path d="M10 28q0-4 4-4h36q4 0 4 4l-2 18q-.4 4-5 4H17q-4.6 0-5-4Z" fill="#84f3d5"/>
    <path d="M10 29q0-4 4-4h36q4 0 4 4l-2 13H12Z" fill="#ecfffb"/>
    <circle cx="34" cy="39" r="12" fill="#008566"/><circle cx="34" cy="39" r="9" fill="#035949" stroke="#37cda4" strokeWidth="1.5"/>
    <path d="M34 39v-6m0 6 5 3m-5-3-5 3" stroke="white" strokeWidth="2.5"/><circle cx="34" cy="39" r="3" fill="#f5d47c"/>
  </>],
  startrawl: ["#2a4678","#0e1c3e", <>
    <path d={spark} transform="translate(13 15)" fill="#ffdf77"/><path d={spark} transform="translate(51 36) scale(.65)" fill="#fbecae"/>
    <g transform="rotate(-22 45 16)"><circle cx="45" cy="16" r="7" fill="#ffac4a"/><path d="M39 12q-13 5 6 6t6-6" fill="none" stroke="#ffda85" strokeWidth="2.2"/></g>
    <path d="M12 35 15 22l9 7q4-1 8 0l6-6 3 12c5 14-31 14-29 0" fill="#fff2dd"/>
    <path d="m15 31 1-5 4 4m13 0 4-4 1 5" fill="#ed9873"/>
    <path d="M22 34v2m11-2v2" stroke="#252c53" strokeWidth="3"/>
    <path d="m27 37 1 1 1-1" stroke="#bd7166" strokeWidth="1.5" fill="none"/>
    <path d="M9 42h41l-8 9H18Z" fill="#ffab4f"/><path d="M10 42h40" stroke="#fff0b0" strokeWidth="2.5"/>
    <path d="M8 51q5-4 10 0t10 0 10 0 10 0 10 0" stroke="#5acff4" strokeWidth="2.3" fill="none"/>
  </>],
  fleetai: ["#4289fa", "#2041a9", <>
    <path fill="#b5d7ff" d="M25 41h10v6h7v3H17v-3h8Z"/>
    <rect x="8" y="13" width="44" height="31" rx="5" fill="#e7f5ff"/>
    <rect x="11" y="16" width="38" height="23.5" rx="2.5" fill="#132e69"/>
    <path d="m17 23 5 5-5 5m10 0h6" fill="none" stroke="#93e9ff" strokeWidth="2.5"/>
    <rect x="37" y="24" width="19" height="31" rx="4" stroke="#173a92" strokeWidth="2" fill="#90f1df"/>
    <rect x="40" y="27" width="13" height="24" rx="2" fill="#153d8c"/>
    <path d="m43 39 2.5 2.5L50 36" stroke="#72ffda" strokeWidth="2.4" fill="none"/>
  </>],
  summonpet: ["#a789f5","#6435bd", <>
    <path fill="#e7cffd" d={spark} transform="translate(51 15)"/><path fill="white" d={spark} transform="translate(10 25) scale(.7)"/>
    <PixelPet />
  </>],
  geulkkumi: ["#f7829e","#b22764", <>
    <path d="M10 44q7 4 15-13 10-22 15-16c3 3-14 41 5 29" fill="none" stroke="#fff4ec" strokeWidth="5.5"/>
    <path d="M16 36q13-4 27-1" fill="none" stroke="#ffe7c6" strokeWidth="3.5"/>
    <path fill="#ffe28d" d={spark} transform="translate(51 24) scale(1.3)"/><path fill="white" d={spark} transform="translate(18 18) scale(.8)"/>
  </>],
  handwriting: ["#ffb14e","#c14b21", <>
    <g transform="rotate(-8 30 33)">
      <rect x="13" y="11" width="34" height="43" rx="4" fill="#ffefd5"/>
      <path stroke="#eeceb0" strokeWidth="1.6" d="M18 23h22M18 31h22M18 39h22M18 47h22"/>
      <path stroke="#844017" strokeWidth="2.2" fill="none" d="M16 40C38 19 18 16 22 36s16-16 11 3q-1 3 4 1"/>
    </g>
    <g transform="rotate(33 46 29)"><rect x="42" y="8" width="9" height="30" rx="2" fill="#334262"/><path d="M42 15h9" stroke="#ffe096" strokeWidth="3"/><path fill="#ffda8b" d="M42 37h9l-4.5 11Z"/><path d="M46.5 44v3" stroke="#31273a" strokeWidth="2.5"/></g>
  </>],
  neogul: ["#ff9b64","#ca5432", <>
    <circle cx="16" cy="20" r="9" fill="#482b29"/><circle cx="48" cy="20" r="9" fill="#482b29"/>
    <path fill="#fff1cf" d="M7 36c5-28 45-28 50 0q-25 32-50 0"/>
    <path fill="#482b29" d="M9 35q11-15 23-5 12-10 23 5L44 44Q32 31 20 44Z"/>
    <circle fill="#fff" cx="21" cy="34" r="2.4"/><circle fill="#fff" cx="43" cy="34" r="2.4"/>
    <ellipse cx="32" cy="42" rx="5" ry="3" fill="#482b29"/>
  </>],
  sticker: ["#ff9967","#d65b2f", <>
    <path fill="#fff9ea" d="M52 31q0-20-20-20T12 31q0 21 20 21h5l15-15Z"/>
    <path fill="#ffdb66" d="M48 31a16 16 0 1 0-16 17l16-16Z"/>
    <path d="M25 27v3m12-3v3m-11 6q5 5 10 0" stroke="#623e28" strokeWidth="3" fill="none"/>
    <path fill="#ffb490" d="M52 36H41q-5 0-5 6v10Z"/>
  </>],
  sign: ["#5279b5","#213c72", <>
    <g transform="rotate(40 32 31)"><path fill="#ffe4a1" d="M24 23 20 37l12 19 12-19-4-14Z"/><path d="M32 51V36" stroke="#172f59" strokeWidth="2.5"/><circle cx="32" cy="35" r="3.5" fill="#172f59"/><rect x="21" y="11" width="22" height="13" rx="3" fill="white"/></g>
  </>],
  kit: ["#269e8a","#13576a", <>
    {["#f9b96b","#fa7776","#fff5de"].map((fill,i)=><g key={fill} transform={`rotate(${46-i*27} 23 45)`}><rect x="14" y="10" width="18" height="44" rx="4" fill={fill} stroke="#134750" strokeWidth="1.6"/><path d="M18 16h10v8H18Z" fill="#173c45" opacity=".68"/><path d="M18 28h10v8H18Z" fill="#173c45" opacity=".28"/></g>)}
    <circle fill="#11454a" cx="23" cy="46" r="2.5"/>
  </>],
  "vaultfile-mcp": ["#7d73ea","#47359f", <>
    <path d="M17 21v19l15 9 15-9V22L32 13ZM17 21l15 10 15-9M32 31v17" stroke="#ecebff" fill="none" strokeWidth="3.5"/>
    <circle fill="#a4f1e0" cx="32" cy="31" r="5"/><circle fill="white" cx="17" cy="21" r="5"/><circle fill="white" cx="47" cy="22" r="5"/><circle fill="white" cx="32" cy="48" r="5"/>
  </>],
  selectgear: ["#24aadd","#13547d", <>
    <circle cx="32" cy="32" r="20" fill="#eef8fd"/><circle cx="32" cy="32" r="17" fill="#154668"/>
    <path fill="#ffc074" d="M46 18 28 28l8 8Z"/><path fill="#edffff" d="M18 46 28 28l8 8Z"/>
    <circle cx="32" cy="32" r="3" fill="#154668"/>
  </>],
  onebite: ["#206074","#121d36", <>
    <path d="M16 27C13 14 28 15 32 18c6-5 19-3 17 10C47 41 37 53 32 53S17 43 16 27" fill="#ff4260"/>
    <path d="M32 17Q23 9 16 17l9 3-5 6 12-5 11 4-5-6 10-3Q39 11 32 17" fill="#91dfa8"/>
    <path d="M32 17q-6-6-2-10 7 0 2 10" fill="#39bca4"/>
    <path d="M7 26q2 14 12 11l-2-8Z M57 26q-2 14-12 11l2-8Z" fill="#fff4da"/>
    <path d="M25 31v1m14-1v1m-10 3q3 4 6 0" stroke="#261837" strokeWidth="3" fill="none"/>
    <path d="M28 41v1m8-2v1m-4 5v1" stroke="#ffe5a1" strokeWidth="2"/>
    <path d="M52 7l1.6 4.4L58 13l-4.4 1.6L52 19l-1.6-4.4L46 13l4.4-1.6Z" fill="#ffdc7a"/>
  </>],
  gwangclick: ["#31405c","#11172d", <>
    <path d="M11 22a23 23 0 0 1 41-2m1 22a23 23 0 0 1-41 2" fill="none" stroke="#53dfd1" strokeWidth="3"/>
    <path fill="#ffcc58" d="M38 9 16 35h14l-4 20 22-27H34Z"/>
  </>],
  naengbiseo: ["#59bd85","#1d7758", <>
    <rect x="17" y="10" width="30" height="44" rx="5" fill="#effff5"/>
    <path stroke="#277d68" strokeWidth="2.8" d="M17 28h30M23 18v5m0 11v8"/>
    <circle fill="#fa785b" cx="44" cy="43" r="8"/><path fill="#085944" d="M44 38q-1-11 8-9-1 8-8 9"/>
  </>],
  mood: ["#f6b260","#e76950", <>
    <circle cx="41" cy="24" r="13" fill="#ffe688"/>
    <path fill="white" d="M19 48c-15 0-14-20-2-20 1-16 25-17 27 1 15 0 15 19 2 19Z"/>
    <path d="M23 33v2m14-2v2m-10 4q3 3 6 0" fill="none" stroke="#70362e" strokeWidth="2.5"/>
    <path d="M18 38h3m18 0h3" stroke="#f89184" strokeWidth="2.5"/>
  </>],
};

export function HubBadge({ id }: { id: string }) {
  const key = id === "font" ? "handwriting" : id === "textmoji" ? "neogul" : id;
  const [top, bottom, drawing] = badges[key] ?? badges.kit!;
  return (
    <svg viewBox="0 0 64 64" className={styles.badgeArt} aria-hidden="true" focusable="false"
      strokeLinejoin="round" strokeLinecap="round" style={{ background: `linear-gradient(150deg,${top},${bottom})` }}>
      {drawing}
    </svg>
  );
}


const lines = {
  arrow: "M4 12h16m-6-6 6 6-6 6",
  external: "M6 18 18 6M7 6h11v11",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  type: "M4 7V4h16v3M12 4v16m-4 0h8",
  face: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 10v1m8-1v1m-7 4q3 3 6 0",
  heart: "M12 20 4 12C-2 5 8 1 12 7c4-6 14-2 8 5Z",
  game: "M8 6h8q4 0 5 5l1 6q-1 5-6-1H8q-5 6-6 1l1-6q1-5 5-5ZM6 11h4m-2-2v4m7-1h.2M18 10h.2",
  space: "M4 5v14m16-14v14M8 12h8m-6-2-2 2 2 2m4-4 2 2-2 2",
  pen: "m16 3 5 5-12 12-6 1 1-6ZM13 6l5 5",
  art: "M3 3h18v18H3ZM3 17l6-6 4 4 3-3 5 5M16 7h.5",
  chat: "M6 4h12a3 3 0 0 1 3 3v8q0 3-3 3h-8l-6 3v-4q-1-1-1-2V7q0-3 3-3ZM8 9h8m-8 4h5",
  pdf: "M5 3h9l5 5v13H5ZM14 3v6h5M9 16h6m-6-4h3",
  count: "M4 9h16M4 15h16M10 4 8 20m8-16-2 16",
  diff: "M3 7h17l-4-4m5 14H4l4 4M16 11l4-4M8 13l-4 4",
  code: "M7 6 2 12l5 6m10-12 5 6-5 6M14 4l-4 16",
  key: "M21 9a6 6 0 1 1-12 0 6 6 0 1 1 12 0ZM11 13l-8 8m2-2 2 2m1-5 2 2m6-11h.3",
  lock: "M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3m-4 5v2",
  scale: "M3 6h18M12 3v18M8 21h8M6 6l-4 9q4 3 8 0Zm12 0-4 9q4 3 8 0Z",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14",
};

export type GlyphName = keyof typeof lines;

export function Glyph({ name, size = 18 }: { name: GlyphName; size?: number }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d={lines[name]} />
    </svg>
  );
}
