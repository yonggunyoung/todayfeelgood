import type { ReactNode } from "react";
import { HubBadge } from "./HubIcons";
import styles from "../app/hub.module.css";

function StickerSheet() {
  return (
    <>
      <rect width="300" height="276" fill="#ffcf9a" />
      <pattern id="sticker-dots" width="15" height="15" patternUnits="userSpaceOnUse">
        <circle cx="8" cy="8" r="1" fill="#b66032" opacity=".28" />
      </pattern>
      <rect width="300" height="276" fill="url(#sticker-dots)" />
      <g transform="rotate(-7 150 140)">
        <rect x="49" y="35" width="208" height="221" rx="16" fill="#a44c26" opacity=".22" />
        <rect x="46" y="28" width="208" height="221" rx="16" fill="#fff5e8" />
        <path stroke="#edb78a" strokeWidth="1.2" strokeDasharray="5 4" fill="none" d="M66 66H234M66 154H234M150 76V230" />
        <path d="M70 46h28m7 0h12" stroke="#f39355" strokeWidth="6" strokeLinecap="round"/>
        <text x="230" y="50" textAnchor="end" fill="#85462f" fontWeight="700" letterSpacing="1" fontSize="10">PNG / 04</text>
        {[0,1,2,3].map((face) => (
          <g key={face} transform={`translate(${105 + (face % 2)*89} ${111 + Math.floor(face/2)*86}) rotate(${[5,-5,-9,15][face]})`}>
            <path d="M-28-8l6-23 15 10q7-2 14 0l15-10 6 23c17 46-73 46-56 0Z" fill="#e9c2a4" stroke="#e9c2a4" strokeWidth="9" transform="translate(0 3)" />
            <path d="M-28-8l6-23 15 10q7-2 14 0l15-10 6 23c17 46-73 46-56 0Z" fill={["#f9bd62","#ef8c69","#9ddaca","#f9bd62"][face]} stroke="white" strokeWidth="6" />
            <path d="m-21-21 5 4-7 4M21-21l-5 4 7 4" fill="#cc6256"/>
            <path d={face===1 ? "m-15-6 7 4-7 4M15-6 8-2l7 4" : face===2 ? "M-16-2q5-8 9 0M7-2q5-8 9 0" : "M-11-5v4m22-4v4"}
              stroke="#452936" strokeWidth="3.4" fill="none" strokeLinecap="round"/>
            <path d={face===3 ? "M-4 5q4-3 8 0v4q-4 5-8 0Z" : "M-7 6q4 5 7 0 3 5 7 0"} fill={face===3 ? "#a2474b" : "none"} stroke="#54252c" strokeWidth="2" strokeLinecap="round"/>
            <path d="M-21 4h5m32 0h5" stroke="#ef7160" strokeWidth="4" strokeLinecap="round"/>
          </g>
        ))}
      </g>
      <path fill="#e65d5c" stroke="white" strokeWidth="4" d="M46 97C-2 73 29 48 44 67 64 45 79 74 46 97Z"/>
      <path fill="#ffb318" stroke="white" strokeWidth="4" d="m248 184 10 16 18 3-13 13 3 18-18-9-16 9 3-18-13-13 18-3Z" />
    </>
  );
}

function Signature() {
  return (
    <>
      <rect width="300" height="276" fill="#213755"/>
      <g transform="rotate(-7 150 140)">
        <rect x="29" y="51" width="249" height="184" rx="9" fill="#0c213c" opacity=".55"/>
        <rect x="24" y="43" width="249" height="184" rx="9" fill="#fffffc"/>
        <path d="M42 66h35m-35 10h21" stroke="#c9d5e4" strokeWidth="4" strokeLinecap="round"/>
        <path d="M44 179h207m-207-19h207m-207-19h207m-207-19h207" stroke="#dee6ed" strokeWidth="1.5"/>
        <path d="M61 160Q133 44 93 92C18 178 147 102 118 93Q105 85 69 187Q92 120 119 130C140 136 106 168 129 156S161 111 151 135C136 179 182 142 181 136S158 168 182 151Q209 132 219 140"
          stroke="#19355b" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        <path d="M83 174Q172 149 240 152" fill="none" stroke="#19355b" strokeWidth="2.2" strokeLinecap="round"/>
        <text x="44" y="208" fontSize="11" fontWeight="700" letterSpacing="1.6" fill="#456180">PNG + SVG</text>
      </g>
      <g transform="translate(212 119) rotate(36)">
        <rect x="-11" y="-130" width="22" height="105" rx="6" fill="#0c192c"/>
        <rect x="-6" y="-120" width="4" height="80" rx="2" fill="#446182"/>
        <path fill="#e2b172" d="M-11-49h22v5h-22zm2 23H9l1 8L0 3-10-18Z"/>
        <path d="M-9-26h8V1l-9-19Z" fill="#ffe4b6"/>
        <path d="M0 2v-17" stroke="#453934" strokeWidth="1.7"/><circle cy="-15" r="2.6" fill="#453934"/>
      </g>
    </>
  );
}

function BrandKit() {
  return (
    <>
      <rect width="300" height="276" fill="#1b7266"/>
      <circle cx="245" cy="240" r="133" fill="#185c58"/>
      <g transform="rotate(7 150 140)">
        <rect x="45" y="37" width="218" height="208" rx="12" fill="#12443e" opacity=".6"/>
        <rect x="41" y="33" width="218" height="205" rx="12" fill="#fff4da"/>
        <text x="62" y="133" fontFamily="Georgia, serif" fontWeight="bold" fontSize="94" fill="#1b5048" letterSpacing="-6">Aa</text>
        <text x="66" y="151" letterSpacing="2" fontWeight="700" fontSize="11" fill="#1b5048">TYPE &amp; COLOR</text>
        <path d="M212 82q25-40 31-14 7 32-31 14Q170 103 188 76q7-12 24 6M212 82Q174 57 205 53q18 1 7 29 33 28 10 32-23 0-10-32" fill="#e8834e"/>
        <circle cx="212" cy="82" r="6" fill="#f8cc69"/>
      </g>
      <g transform="rotate(-10 147 204)">
        <rect x="29" y="174" width="237" height="72" rx="8" fill="#102e2b" opacity=".22"/>
        <rect x="26" y="168" width="237" height="72" rx="8" fill="#fffcf4"/>
        {["#173e3f","#258778","#b5d8bd","#f6c565","#e98050"].map((color,i)=>
          <rect key={color} x={37+i*44} y="179" width="40" height="49" rx="3" fill={color}/>
        )}
      </g>
    </>
  );
}

const samples: Record<string, () => ReactNode> = { sticker: StickerSheet, sign: Signature, kit: BrandKit };

export function WorkshopSample({ id, live }: { id: string; live: string }) {
  const Sample = samples[id];
  return (
    <span className={styles.workshopArt} style={{ display: "block" }}>
      {Sample ? (
        <svg viewBox="0 0 300 276" width="100%" height="100%" aria-hidden="true">
          <Sample />
        </svg>
      ) : <HubBadge id={id} />}
      <span className={styles.badge}>{live}</span>
    </span>
  );
}
