"use client";

import { useMemo, useState } from "react";
import {
  BIO_TEMPLATES,
  BLANK_CHARS,
  FONT_STYLES,
  SYMBOL_DB,
  type SymbolItem,
  type WorkbenchMode,
} from "../lib/keywordHubData";
import styles from "./KeywordWorkbench.module.css";

type ActiveTab = "fonts" | "kaomoji" | "symbols" | "blank" | "bio";
type MockupType = "ig" | "kakao" | "game";

function initialTabFor(mode: WorkbenchMode): ActiveTab {
  if (mode === "kaomoji") return "kaomoji";
  if (mode === "symbols") return "symbols";
  if (mode === "blank") return "blank";
  if (mode === "bio") return "bio";
  return "fonts";
}

function initialMockupFor(mode: WorkbenchMode): MockupType {
  if (mode === "nickname") return "game";
  if (mode === "kaomoji") return "kakao";
  return "ig";
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function visualizeHidden(input: string): string {
  if (!input) return "";
  return [...input]
    .map((ch) => {
      const cp = ch.codePointAt(0) ?? 0;
      if (cp === 0x3164) return "[U+3164 한글채움]";
      if (cp === 0x2800) return "[U+2800 점자공백]";
      if (cp === 0x200b) return "[U+200B 폭없음]";
      if (cp === 0xffa0) return "[U+FFA0 반각채움]";
      if (cp === 0x2003) return "[U+2003 전각공백]";
      if (cp === 0x20) return "[Space]";
      if (cp === 0x0a) return "↵\n";
      return ch;
    })
    .join("");
}

export function KeywordWorkbench({
  mode,
  locale,
  defaultInput,
}: {
  mode: WorkbenchMode;
  locale: "ko" | "en";
  defaultInput: string;
}) {
  const isKo = locale === "ko";
  const [tab, setTab] = useState<ActiveTab>(() => initialTabFor(mode));
  const [input, setInput] = useState<string>(defaultInput || (isKo ? "Ddukkit · 뚝딱" : "Ddukkit Studio"));
  const [fontFilter, setFontFilter] = useState<"all" | "insta" | "cute" | "game" | "ko">("all");
  const [gameSafeOnly, setGameSafeOnly] = useState<boolean>(mode === "nickname");
  const [symQuery, setSymQuery] = useState<string>("");
  const [kaomojiCat, setKaomojiCat] = useState<"all" | "cute" | "animal" | "happy" | "love" | "sad" | "angry">("all");
  const [symbolCat, setSymbolCat] = useState<"all" | "hearts" | "stars" | "ribbons" | "dividers" | "gaming" | "numbers">("all");
  const [mockup, setMockup] = useState<MockupType>(() => initialMockupFor(mode));
  const [tray, setTray] = useState<string>("");
  const [previewSample, setPreviewSample] = useState<string>("");
  const [blankTest, setBlankTest] = useState<string>("");
  const [toastMsg, setToastMsg] = useState<string>("");

  function showToast(msg: string) {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? "" : cur));
    }, 2000);
  }

  async function handleCopy(text: string, label?: string) {
    const ok = await copyText(text);
    setPreviewSample(text);
    if (ok) {
      showToast(
        label
          ? isKo
            ? `✅ ${label} 복사 완료!`
            : `✅ Copied ${label}!`
          : isKo
          ? "✅ 클립보드에 복사되었습니다!"
          : "✅ Copied to clipboard!"
      );
    } else {
      showToast(isKo ? "복사에 실패했습니다. 길게 눌러 복사해 주세요." : "Copy failed — please select and copy manually.");
    }
  }

  function appendToTray(text: string) {
    setTray((prev) => (prev ? `${prev} ${text}` : text));
    showToast(isKo ? "🧺 조합함에 담았어요!" : "🧺 Added to Combine Tray!");
  }

  const activeText = input.trim() || (isKo ? "Ddukkit · 뚝딱" : "Ddukkit Studio");

  const filteredFonts = useMemo(() => {
    return FONT_STYLES.filter((f) => {
      if (gameSafeOnly && !f.gameSafe) return false;
      if (fontFilter !== "all" && f.tag !== fontFilter) return false;
      return true;
    });
  }, [fontFilter, gameSafeOnly]);

  const filteredKaomoji = useMemo(() => {
    const q = symQuery.trim().toLowerCase();
    const cats: SymbolItem["cat"][] = ["cute", "animal", "happy", "love", "sad", "angry"];
    return SYMBOL_DB.filter((item) => {
      if (!cats.includes(item.cat)) return false;
      if (kaomojiCat !== "all" && item.cat !== kaomojiCat) return false;
      if (!q) return true;
      return item.text.toLowerCase().includes(q) || item.tags.some((t) => t.toLowerCase().includes(q));
    });
  }, [kaomojiCat, symQuery]);

  const filteredSymbols = useMemo(() => {
    const q = symQuery.trim().toLowerCase();
    const cats: SymbolItem["cat"][] = ["hearts", "stars", "ribbons", "dividers", "gaming", "numbers"];
    return SYMBOL_DB.filter((item) => {
      if (!cats.includes(item.cat)) return false;
      if (symbolCat !== "all" && item.cat !== symbolCat) return false;
      if (!q) return true;
      return item.text.toLowerCase().includes(q) || item.tags.some((t) => t.toLowerCase().includes(q));
    });
  }, [symbolCat, symQuery]);

  const livePreviewText =
    tray.trim() ||
    previewSample ||
    (filteredFonts[0] ? filteredFonts[0].transform(activeText) : activeText);

  const tabDefs: { id: ActiveTab; label: string }[] = isKo
    ? [
        { id: "fonts", label: "✨ 인스타 폰트 (42종)" },
        { id: "kaomoji", label: "ʕ•ᴥ•ʔ 카오모지 (150+)" },
        { id: "symbols", label: "♥ 특수기호·구분선 (170+)" },
        { id: "blank", label: "⬜ 공백 특수문자 (5종)" },
        { id: "bio", label: "📋 바이오 템플릿" },
      ]
    : [
        { id: "fonts", label: "✨ Fancy Fonts (42)" },
        { id: "kaomoji", label: "ʕ•ᴥ•ʔ Kaomoji (150+)" },
        { id: "symbols", label: "♥ Symbols & Dividers (170+)" },
        { id: "blank", label: "⬜ Invisible Text (5)" },
        { id: "bio", label: "📋 Bio Templates" },
      ];

  return (
    <section className={styles.workbench} aria-label={isKo ? "실시간 폰트·카오모지·특수문자 작업대" : "Interactive Font & Symbol Workbench"}>
      {/* 모드 전환 탭 */}
      <div className={styles.tabs} role="tablist">
        {tabDefs.map((td) => (
          <button
            key={td.id}
            type="button"
            role="tab"
            aria-selected={tab === td.id}
            className={`${styles.tabBtn} ${tab === td.id ? styles.tabBtnActive : ""}`}
            onClick={() => setTab(td.id)}
          >
            {td.label}
          </button>
        ))}
      </div>

      {/* 실시간 SNS/게임 목업 미리보기 */}
      <div className={styles.mockupWrap}>
        <div className={styles.mockupHead}>
          <span>{isKo ? "👀 복사 전 실시간 미리보기 (조합함 또는 최근 클릭 항목 반영)" : "👀 Live Profile Preview (Updates as you copy or build)"}</span>
          <div className={styles.mockupTabs}>
            <button type="button" className={`${styles.pill} ${mockup === "ig" ? styles.pillOn : ""}`} onClick={() => setMockup("ig")}>
              Instagram
            </button>
            <button type="button" className={`${styles.pill} ${mockup === "kakao" ? styles.pillOn : ""}`} onClick={() => setMockup("kakao")}>
              {isKo ? "카카오톡" : "Messenger"}
            </button>
            <button type="button" className={`${styles.pill} ${mockup === "game" ? styles.pillOn : ""}`} onClick={() => setMockup("game")}>
              {isKo ? "게임 로비" : "Game Lobby"}
            </button>
          </div>
        </div>

        <div className={styles.mockupBox}>
          {mockup === "ig" ? (
            <div className={styles.igProfile}>
              <div className={styles.igAvatar} aria-hidden>✦</div>
              <div className={styles.igMeta}>
                <div className={styles.igHandle}>@ddukkit_user · {isKo ? "팔로워 1.2만" : "12.4K followers"}</div>
                <div className={styles.igPreviewText}>{livePreviewText}</div>
              </div>
            </div>
          ) : mockup === "kakao" ? (
            <div className={styles.igProfile}>
              <div className={styles.igAvatar} style={{ background: "linear-gradient(135deg,#facc15,#f97316)" }} aria-hidden>☺</div>
              <div className={styles.igMeta}>
                <div className={styles.igHandle}>{isKo ? "프로필 이름 / 상태메시지 미리보기" : "Chat Profile / Status Preview"}</div>
                <div className={styles.igPreviewText}>{livePreviewText}</div>
              </div>
            </div>
          ) : (
            <div className={styles.gameLobby}>
              <span>⚔️ {livePreviewText}</span>
              <span className={styles.gameRank}>READY · #KR1</span>
            </div>
          )}
        </div>
      </div>

      {/* ── TAB 1: 42종 폰트 변환기 ── */}
      {tab === "fonts" && (
        <div>
          <div className={styles.inputBar}>
            <input
              type="text"
              className={styles.textInput}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isKo ? "여기에 영어·한글·닉네임을 입력해 보세요 (예: Ddukkit · 민지)" : "Type your text, name or bio here..."}
              aria-label={isKo ? "변환할 텍스트 입력" : "Text to transform"}
            />
            <button type="button" className={styles.addBtn} onClick={() => setInput("")}>
              {isKo ? "지우기" : "Clear"}
            </button>
          </div>

          <div className={styles.filterRow}>
            {(
              [
                ["all", isKo ? "전체 42종" : "All 42"],
                ["insta", isKo ? "인스타 감성" : "Instagram"],
                ["cute", isKo ? "귀여움·리본" : "Cute & Ribbon"],
                ["game", isKo ? "게임·클랜" : "Gaming"],
                ["ko", isKo ? "한글 꾸밈" : "Frames"],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                className={`${styles.pill} ${fontFilter === k ? styles.pillOn : ""}`}
                onClick={() => setFontFilter(k)}
              >
                {lbl}
              </button>
            ))}

            <button
              type="button"
              className={`${styles.pill} ${gameSafeOnly ? styles.pillOn : ""}`}
              onClick={() => setGameSafeOnly((v) => !v)}
            >
              {gameSafeOnly ? "🛡️ " : ""}
              {isKo ? "게임 깨짐 안전만 보기" : "Game-Safe Only"}
            </button>
          </div>

          <div className={styles.fontGrid}>
            {filteredFonts.map((f) => {
              const out = f.transform(activeText);
              return (
                <div key={f.id} className={styles.fontCard}>
                  <div className={styles.fontCardTop}>
                    <span>{isKo ? f.nameKo : f.nameEn}</span>
                    <div className={styles.compatBadges}>
                      {f.iosSafe && <span className={styles.compatOk}>iOS✓</span>}
                      {f.gameSafe && <span className={styles.compatOk}>{isKo ? "게임✓" : "Game✓"}</span>}
                    </div>
                  </div>
                  <div className={styles.fontOut} onClick={() => handleCopy(out, isKo ? f.nameKo : f.nameEn)} title={isKo ? "클릭해 바로 복사" : "Click to copy"}>
                    {out}
                  </div>
                  <div className={styles.cardActions}>
                    <button type="button" className={styles.copyBtn} onClick={() => handleCopy(out, isKo ? f.nameKo : f.nameEn)}>
                      {isKo ? "복사" : "Copy"}
                    </button>
                    <button type="button" className={styles.addBtn} onClick={() => appendToTray(out)}>
                      {isKo ? "+ 조합함" : "+ Tray"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── TAB 2: 카오모지 ── */}
      {tab === "kaomoji" && (
        <div>
          <div className={styles.inputBar}>
            <input
              type="search"
              className={styles.textInput}
              value={symQuery}
              onChange={(e) => setSymQuery(e.target.value)}
              placeholder={isKo ? "검색 — 고양이, 곰돌이, 사랑, 눈물, 책상, 화남..." : "Search — cat, bear, love, happy, cry, shrug..."}
              aria-label={isKo ? "카오모지 검색" : "Search kaomoji"}
            />
          </div>
          <div className={styles.filterRow}>
            {(
              [
                ["all", isKo ? "전체" : "All"],
                ["cute", isKo ? "귀여움·애교" : "Cute"],
                ["animal", isKo ? "고양이·곰·토끼" : "Animals"],
                ["happy", isKo ? "기쁨·신남" : "Happy"],
                ["love", isKo ? "사랑·하트" : "Love"],
                ["sad", isKo ? "슬픔·피곤" : "Sad"],
                ["angry", isKo ? "화남·책상·어이" : "Angry & Shrug"],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                className={`${styles.pill} ${kaomojiCat === k ? styles.pillOn : ""}`}
                onClick={() => setKaomojiCat(k)}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className={styles.symGrid}>
            {filteredKaomoji.map((item, idx) => (
              <div key={`${item.cat}-${idx}`} className={styles.symCard}>
                <div className={styles.symText} onClick={() => handleCopy(item.text)}>
                  {item.text}
                </div>
                <div className={styles.symBtns}>
                  <button type="button" className={styles.symCopy} onClick={() => handleCopy(item.text)}>
                    {isKo ? "복사" : "Copy"}
                  </button>
                  <button type="button" className={styles.symAdd} onClick={() => appendToTray(item.text)} title={isKo ? "조합함에 추가" : "Add to Tray"}>
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 3: 특수기호 & 구분선 ── */}
      {tab === "symbols" && (
        <div>
          <div className={styles.inputBar}>
            <input
              type="search"
              className={styles.textInput}
              value={symQuery}
              onChange={(e) => setSymQuery(e.target.value)}
              placeholder={isKo ? "검색 — 하트, 별, 리본, 구분선, 왕관, 숫자..." : "Search — heart, star, ribbon, divider, crown, number..."}
              aria-label={isKo ? "특수기호 검색" : "Search symbols"}
            />
          </div>
          <div className={styles.filterRow}>
            {(
              [
                ["all", isKo ? "전체" : "All"],
                ["hearts", isKo ? "하트 ♥" : "Hearts ♥"],
                ["stars", isKo ? "별·달·반짝 ✦" : "Stars ✦"],
                ["ribbons", isKo ? "리본·꽃·화살표 ୨୧" : "Ribbons ୨୧"],
                ["dividers", isKo ? "구분선 ━━━" : "Dividers ━━━"],
                ["gaming", isKo ? "게임·클랜 ♛" : "Gaming ♛"],
                ["numbers", isKo ? "원숫자 ①❶" : "Numbers ①"],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                className={`${styles.pill} ${symbolCat === k ? styles.pillOn : ""}`}
                onClick={() => setSymbolCat(k)}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className={styles.symGrid}>
            {filteredSymbols.map((item, idx) => (
              <div key={`${item.cat}-${idx}`} className={styles.symCard}>
                <div className={styles.symText} onClick={() => handleCopy(item.text)}>
                  {item.text}
                </div>
                <div className={styles.symBtns}>
                  <button type="button" className={styles.symCopy} onClick={() => handleCopy(item.text)}>
                    {isKo ? "복사" : "Copy"}
                  </button>
                  <button type="button" className={styles.symAdd} onClick={() => appendToTray(item.text)} title={isKo ? "조합함에 추가" : "Add to Tray"}>
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 4: 공백 특수문자 5종 + 테스트 박스 ── */}
      {tab === "blank" && (
        <div>
          <div className={styles.blankList}>
            {BLANK_CHARS.map((b) => (
              <div key={b.id} className={styles.blankCard}>
                <div style={{ flex: "1 1 320px" }}>
                  <div>
                    <span className={styles.blankCode}>{b.code}</span>
                    <strong>{isKo ? b.nameKo : b.nameEn}</strong>
                  </div>
                  <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>{isKo ? b.useKo : b.useEn}</div>
                  <div style={{ fontSize: 12, opacity: 0.65, marginTop: 4 }}>{b.compat}</div>
                </div>
                <div className={styles.blankBtns}>
                  {[1, 3, 5, 10].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={n === 1 ? styles.copyBtn : styles.addBtn}
                      style={{ flex: "0 0 auto", padding: "8px 12px" }}
                      onClick={() => handleCopy(b.char.repeat(n), `${b.code} ×${n}`)}
                    >
                      {isKo ? `${n}칸 복사` : `Copy ×${n}`}
                    </button>
                  ))}
                  <button type="button" className={styles.addBtn} onClick={() => appendToTray(b.char)}>
                    {isKo ? "+ 조합함" : "+ Tray"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.testBox}>
            <strong>{isKo ? "🔍 복사한 공백 문자 확인 테스트창 (여기에 붙여넣기 해보세요)" : "🔍 Invisible Character Inspector (Paste here to verify)"}</strong>
            <input
              type="text"
              className={styles.testInput}
              value={blankTest}
              onChange={(e) => setBlankTest(e.target.value)}
              placeholder={isKo ? "여기에 Ctrl+V 또는 붙여넣기하면 숨은 공백이 눈에 보입니다..." : "Paste (Ctrl+V) here to reveal hidden Unicode characters..."}
            />
            <div className={styles.visTokens}>
              {isKo ? `총 ${[...blankTest].length}글자: ` : `Total ${[...blankTest].length} chars: `}
              {blankTest ? visualizeHidden(blankTest) : isKo ? "(아직 붙여넣은 문자가 없습니다)" : "(Nothing pasted yet)"}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 5: 바이오 템플릿 ── */}
      {tab === "bio" && (
        <div className={styles.bioGrid}>
          {BIO_TEMPLATES.map((tpl) => (
            <div key={tpl.id} className={styles.bioCard}>
              <div>
                <div style={{ fontSize: 12, opacity: 0.68, marginBottom: 4 }}>{tpl.platform}</div>
                <strong style={{ display: "block", marginBottom: 8 }}>{isKo ? tpl.labelKo : tpl.labelEn}</strong>
                <pre className={styles.bioPre}>{tpl.content}</pre>
              </div>
              <div className={styles.cardActions}>
                <button type="button" className={styles.copyBtn} onClick={() => handleCopy(tpl.content, isKo ? tpl.labelKo : tpl.labelEn)}>
                  {isKo ? "그대로 복사" : "Copy Template"}
                </button>
                <button
                  type="button"
                  className={styles.addBtn}
                  onClick={() => {
                    setTray(tpl.content);
                    showToast(isKo ? "📋 조합함에 불러왔어요! 자유롭게 수정하세요." : "📋 Loaded into Combine Tray!");
                  }}
                >
                  {isKo ? "편집하기" : "Edit in Tray"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── 하단 통합 조합함 (Combine Tray) ── */}
      <div className={styles.tray}>
        <div className={styles.trayHead}>
          <span>{isKo ? "🧺 조합함 — 폰트 + 카오모지 + 특수기호 + 공백을 한 줄로 조립" : "🧺 Combine Tray — Mix Fonts, Kaomojis & Symbols Together"}</span>
          <span style={{ opacity: 0.72, fontSize: 12 }}>
            {[...tray].length} {isKo ? "자 (인스타 150 / 디스코드 190)" : "chars (IG 150 / Discord 190)"}
          </span>
        </div>
        <textarea
          className={styles.trayArea}
          value={tray}
          onChange={(e) => setTray(e.target.value)}
          placeholder={
            isKo
              ? "위 카드에서 [+ 조합함] 버튼을 눌러 원하는 폰트와 특수문자·카오모지를 모아 한 번에 편집·복사하세요!"
              : "Tap [+ Tray] on any font, kaomoji, or symbol above to assemble your bio or nickname here..."
          }
        />
        <div className={styles.trayActions}>
          <button
            type="button"
            className={styles.copyBtn}
            style={{ flex: "0 0 auto", padding: "9px 18px" }}
            disabled={!tray}
            onClick={() => tray && handleCopy(tray, isKo ? "조합함 전체" : "Combined Text")}
          >
            {isKo ? "📋 조합함 전체 복사" : "📋 Copy Combined Text"}
          </button>
          <button
            type="button"
            className={styles.addBtn}
            onClick={() => setTray((prev) => `${prev}\n\u2800\n`)}
          >
            {isKo ? "+ 인스타 빈 줄바꿈(U+2800) 추가" : "+ Add IG Blank Line (U+2800)"}
          </button>
          <button type="button" className={styles.addBtn} onClick={() => setTray("")}>
            {isKo ? "비우기" : "Clear Tray"}
          </button>
        </div>
      </div>

      {toastMsg ? <div className={styles.toast} role="status">{toastMsg}</div> : null}
    </section>
  );
}
