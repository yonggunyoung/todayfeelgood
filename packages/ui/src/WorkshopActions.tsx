"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./WorkshopActions.module.css";

type InstallPrompt = Event & { prompt: () => Promise<void> };

/** Only share the public studio address. Never forward user input, query strings or fragments. */
export function WorkshopActions({ englishRoute = false }: { englishRoute?: boolean }) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [en, setEn] = useState(false);
  const [install, setInstall] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [status, setStatus] = useState("");
  const [canShare, setCanShare] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const english = document.documentElement.lang.toLowerCase().startsWith("en");
    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    setEn(english);
    setUrl(location.origin + base + (english && englishRoute ? "/en/studio" : "/studio"));
    setCanShare(typeof navigator.share === "function");
    setIos(/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
    const accept = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallPrompt);
    };
    const done = () => {
      setInstalled(true);
      setInstall(null);
    };
    if (window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone) done();
    window.addEventListener("beforeinstallprompt", accept);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", accept);
      window.removeEventListener("appinstalled", done);
    };
  }, [englishRoute]);

  const manual = () => {
    field.current?.focus();
    field.current?.select();
    setStatus(en ? "Copy the selected link manually." : "선택된 주소를 길게 누르거나 직접 복사해 주세요.");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setStatus(en ? "Studio link copied." : "공방 주소를 복사했어요.");
    } catch {
      manual();
    }
  };

  const share = async () => {
    try {
      await navigator.share({ url });
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) manual();
    }
  };

  if (!url || process.env.NEXT_PUBLIC_TOSS_BUILD === "1") return null;
  const label = installed ? (en ? "Share studio" : "공방 공유") : (en ? "Share or install" : "공방 공유 및 설치");
  return (
    <>
      <button className={styles.trigger} type="button" aria-haspopup="dialog" aria-label={label}
        title={label} onClick={() => { setStatus(""); dialog.current?.showModal(); }}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 15V3m-4.5 4.5L12 3l4.5 4.5M6 10H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-1" />
        </svg>
      </button>
      <dialog ref={dialog} className={styles.sheet} aria-labelledby={id}>
        <div className={styles.row}>
          <h2 id={id}>{label}</h2>
          <button type="button" onClick={() => dialog.current?.close()}>{en ? "Close" : "닫기"}</button>
        </div>
        <p>{en ? "Only the studio link is shared. Your work stays private." : "작업 내용은 제외하고 공방 주소만 공유해요."}</p>
        <input ref={field} aria-label={en ? "Studio link" : "공방 주소"} readOnly value={url}
          onFocus={(e) => e.currentTarget.select()} onClick={(e) => e.currentTarget.select()} />
        <div className={styles.row}>
          <button type="button" className={styles.primary} onClick={copy}>{en ? "Copy link" : "주소 복사"}</button>
          {canShare && <button type="button" onClick={share}>{en ? "Share" : "공유하기"}</button>}
        </div>
        <span role="status">{status}</span>
        {!installed && <section>
          {install ? (
            <button type="button" onClick={async () => {
              setInstall(null);
              try { await install.prompt(); } catch { /* Browser menu instructions remain available. */ }
            }}>{en ? "Install app" : "앱 설치"}</button>
          ) : (
            <>
              <h3>{en ? "Add to Home Screen" : "홈 화면에 추가"}</h3>
              <p>{ios
                ? (en ? "In Safari, tap Share, then Add to Home Screen." : "Safari에서 공유 버튼을 누르고 ‘홈 화면에 추가’를 선택하세요.")
                : (en ? "Look for Install app or Add to Home screen in your browser menu, if available." : "지원하는 브라우저의 메뉴에서 ‘앱 설치’ 또는 ‘홈 화면에 추가’를 선택하세요.")}</p>
            </>
          )}
        </section>}
      </dialog>
    </>
  );
}
