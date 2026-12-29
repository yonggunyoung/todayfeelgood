"use client";

import { useRef, useState } from "react";
import styles from "../app/hub.module.css";

const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, "");

type Tool = { name: string; href: string; keywords: string[] };

/**
 * 허브 검색 — 두 모드 전환.
 *  - 기능 검색: 입력하면 해당 공방(도구)으로 바로 점프(추천 목록도 표시). 앱 적어도 쓸모 있게.
 *  - 웹 검색: 엔터/버튼으로 구글 검색을 새 탭에서 연다.
 */
export function HubSearch({
  locale,
  placeholder,
  tools,
  labels,
}: {
  locale: "ko" | "en";
  placeholder: string;
  tools: Tool[];
  labels: { feature: string; web: string; webGo: string };
}) {
  const [mode, setMode] = useState<"feature" | "web">("feature");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const suggestions = useRef<HTMLDivElement>(null);

  const ql = normalize(q);
  const matches =
    mode === "feature" && ql
      ? tools
          .map(tool => {
            const score = Math.max(...[tool.name, ...tool.keywords].map(normalize).map(value =>
              value === ql ? 3 : value.startsWith(ql) ? 2 : value.includes(ql) ? 1 : 0
            ));
            return { ...tool, score };
          })
          .filter(tool => tool.score > 0)
          .sort((a, b) => b.score - a.score)
      : [];
  const showResults = open && mode === "feature" && !!ql;

  function changeMode(next: typeof mode) {
    setMode(next);
    setOpen(true);
    input.current?.focus();
  }

  function google() {
    if (typeof window !== "undefined") {
      window.open("https://www.google.com/search?q=" + encodeURIComponent(q.trim()), "_blank", "noopener");
    }
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    if (mode === "web") {
      google();
      return;
    }
    if (matches[0]) window.location.href = matches[0].href;
    else setOpen(true);
  }

  return (
    <div className={styles.searchWrap}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === "Escape") {
          input.current?.focus();
          setQ("");
          setOpen(false);
        }
        if (mode !== "feature" || !matches.length || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
        if (e.target !== input.current && !suggestions.current?.contains(e.target as Node)) return;
        e.preventDefault();
        const links = Array.from(suggestions.current?.querySelectorAll("a") ?? []);
        const current = links.findIndex(a => a === e.target);
        const next = current === -1 && e.key === "ArrowUp" ? links.length - 1 : current + (e.key === "ArrowDown" ? 1 : -1);
        (links[next] ?? input.current)?.focus();
      }}
    >
      <div className={styles.searchModes} role="group" aria-label={locale === "ko" ? "검색 모드" : "Search mode"}>
        <button
          type="button"
          aria-pressed={mode === "feature"}
          className={mode === "feature" ? styles.modeOn : styles.mode}
          onClick={() => changeMode("feature")}
        >
          {labels.feature}
        </button>
        <button
          type="button"
          aria-pressed={mode === "web"}
          className={mode === "web" ? styles.modeOn : styles.mode}
          onClick={() => changeMode("web")}
        >
          {labels.web}
        </button>
      </div>

      <form className={styles.search} role="search" onSubmit={submit}>
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          className={styles.searchInput}
          value={q}
          ref={input}
          autoComplete="off"
          aria-controls={showResults ? "hub-matches" : undefined}
          onFocus={() => setOpen(true)}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          placeholder={mode === "web" ? labels.webGo : placeholder}
          aria-label={mode === "web" ? labels.web : labels.feature}
        />
        <button className={styles.submit} type="submit" aria-label={mode === "web" ? labels.webGo : labels.feature} disabled={!q.trim() || (mode === "feature" && !matches.length)}>
          <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
            <path d="M20 5v10H4m6-6-6 6 6 6"/>
          </svg>
        </button>
      </form>

      {showResults && (
        <div ref={suggestions} id="hub-matches" className={styles.suggest} aria-label={locale === "ko" ? "추천 도구" : "Suggested tools"} role="group">
          {!matches.length && (
            <p className={styles.empty} role="status">
              {locale === "ko" ? "일치하는 도구가 없습니다. 다른 단어를 입력하거나 웹 검색을 선택하세요." : "No tools found. Try another keyword or switch to Web search."}
            </p>
          )}
          {matches.map((m) => (
            <a key={m.href} className={styles.suggestItem} href={m.href}>
              {m.name}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
