/* 글꾸미 — ui.js : DOM 헬퍼 · 토스트 · 복사칩(복사+즐겨찾기) 팩토리. */
"use strict";

import { addHistory, toggleFavorite, isFavorite } from "./store.js";

// el("button.copy", {onclick}, ["텍스트", childNode]) 식 간결 생성기.
export function el(tag, props, children) {
  const m = String(tag).match(/^([a-z0-9]+)?(.*)$/i);
  const name = m[1] || "div";
  const node = document.createElement(name);
  const rest = m[2] || "";
  rest.replace(/([.#])([\w-]+)/g, (_, t, v) => { t === "." ? node.classList.add(v) : (node.id = v); return ""; });
  if (props) for (const k in props) {
    const v = props[k];
    if (k === "class") node.className = node.className ? node.className + " " + v : v;
    else if (k === "text") node.textContent = v; // innerHTML 싱크는 의도적으로 두지 않음(XSS 차단)
    else if (k === "style" && typeof v === "object") Object.assign(node.style, v);
    else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "dataset") Object.assign(node.dataset, v);
    else if (v != null && v !== false) node.setAttribute(k, v === true ? "" : v);
  }
  if (children != null) appendChildren(node, children);
  return node;
}

function appendChildren(node, children) {
  (Array.isArray(children) ? children : [children]).forEach((c) => {
    if (c == null || c === false) return;
    node.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);
  });
}

export function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); return node; }

// 토스트(#toast-root 필요).
let toastTimer = null;
export function toast(msg, kind) {
  const root = document.getElementById("toast-root");
  if (!root) return;
  clear(root);
  const t = el("div.toast" + (kind ? "." + kind : ""), { role: "status" }, msg);
  root.appendChild(t);
  requestAnimationFrame(() => t.classList.add("show"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 250); }, 1600);
}

// 클립보드 복사(+ 폴백) → 토스트 + 최근기록.
export async function copy(text, kind) {
  if (!text) return false;
  let ok = false;
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); ok = true; }
  } catch { /* 폴백 */ }
  if (!ok) {
    const prev = document.activeElement;
    const ta = el("textarea", { readonly: true, style: { position: "fixed", opacity: "0", top: "0", fontSize: "16px" } });
    try {
      ta.value = text; document.body.appendChild(ta); ta.focus(); ta.select();
      ok = document.execCommand("copy");
    } catch { ok = false; }
    finally { ta.remove(); prev?.focus({ preventScroll: true }); }
  }
  if (ok) {
    addHistory(text, kind); toast("복사됐어요 ✓");
    // 토스 미니앱이면 가벼운 햅틱(주입돼 있을 때만 — 웹에선 존재하지 않아 무동작).
    try { window.__TOSS_HAPTIC__?.(); } catch { /* 부가 기능 */ }
  }
  else {
    const hint = "아래 내용을 길게 누르거나 선택해 직접 복사하세요";
    const field = el("textarea", { readonly: true, rows: 4, "aria-label": hint,
      style: { width: "100%", fontSize: "16px", userSelect: "text", WebkitUserSelect: "text" } });
    field.value = text;
    openSheet(el("div", null, [el("p", null, hint), field]), "직접 복사");
    field.focus(); field.select();
  }
  return ok;
}

// 네이티브 공유(가능하면) — 결과 + 앱 링크(출처) 동봉. 실패 시 복사로 폴백.
const SHARE_URL = "https://ddukkit.com/geulkkumi/?utm_source=share&utm_medium=app";
export async function share(text) {
  if (navigator.share) {
    try { await navigator.share({ text, url: SHARE_URL }); addHistory(text, "share"); return true; }
    catch (err) { if (err?.name === "AbortError") return false; }
  }
  return copy(text);
}

// 복사칩: 누르면 복사, ★ 누르면 즐겨찾기. 결과 미리보기 카드에 두루 사용.
export function copyChip(text, opts) {
  opts = opts || {};
  const kind = opts.kind || "text";
  const chip = el("div.chip");
  const label = el("button.chip-text", { type: "button", title: "탭하면 복사", "aria-label": "복사 " + text, text: opts.label != null ? opts.label : text });
  const star = el("button.chip-star", {
    type: "button", title: "즐겨찾기", "aria-label": "즐겨찾기 " + text, "aria-pressed": isFavorite(text) ? "true" : "false",
    text: isFavorite(text) ? "★" : "☆",
    onclick: (e) => {
      e.stopPropagation();
      const on = toggleFavorite(text, kind);
      star.textContent = on ? "★" : "☆";
      star.setAttribute("aria-pressed", on ? "true" : "false");
      toast(on ? "즐겨찾기에 담음 ★" : "즐겨찾기 해제");
    },
  });
  chip.append(label, star);
  chip.addEventListener("click", async () => {
    if (label.getAttribute("aria-busy") === "true") return;
    label.setAttribute("aria-busy", "true");
    try { if (!(await copy(text, kind))) return; }
    finally { label.removeAttribute("aria-busy"); }
    chip.classList.add("copied"); // 그 자리 ✓ 피드백(토스트 보조)
    setTimeout(() => chip.classList.remove("copied"), 650);
  });
  return chip;
}

// 디바운스(입력 → 미리보기 갱신).
export function debounce(fn, ms) {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

// 바텀시트 모달(#modal-root 필요). 배경/✕/Esc로 닫힘. close 함수 반환.
let closeSheet;
export function openSheet(node, title) {
  const root = document.getElementById("modal-root");
  if (!root) return () => {};
  closeSheet?.();
  clear(root);
  const previous = document.activeElement;
  const overflow = document.body.style.overflow;
  function onKey(e) {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key !== "Tab") return;
    const controls = [...sheet.querySelectorAll("a[href],button,input,textarea,select,[tabindex]")]
      .filter(c => !c.disabled && c.tabIndex >= 0 && c.getClientRects().length);
    const first = controls[0], last = controls[controls.length - 1];
    if (!sheet.contains(document.activeElement) || document.activeElement === (e.shiftKey ? first : last)) {
      e.preventDefault();
      (e.shiftKey ? last : first)?.focus();
    }
  }
  function close() {
    if (closeSheet !== close) return;
    closeSheet = null;
    document.removeEventListener("keydown", onKey);
    document.body.style.overflow = overflow;
    back.classList.remove("show"); back.inert = true;
    setTimeout(() => back.remove(), 220);
    previous?.focus({ preventScroll: true });
  }
  closeSheet = close;
  const back = el("div.sheet-back", { onclick: (e) => { if (e.target === back) close(); } });
  const sheet = el("div.sheet", { role: "dialog", "aria-modal": "true", "aria-label": title || "" });
  sheet.append(
    el("div.sheet-hd", null, [el("strong", null, title || ""), el("button.sheet-x", { type: "button", "aria-label": "닫기", onclick: close }, "✕")]),
    el("div.sheet-body", null, [node]),
  );
  back.append(sheet); root.append(back);
  document.addEventListener("keydown", onKey); document.body.style.overflow = "hidden";
  sheet.querySelector(".sheet-x").focus({ preventScroll: true });
  requestAnimationFrame(() => { if (closeSheet === close) back.classList.add("show"); });
  return close;
}
