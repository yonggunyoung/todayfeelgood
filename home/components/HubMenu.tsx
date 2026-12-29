"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "../app/hub.module.css";

export function HubMenu({ children, label }: { children: ReactNode; label: string }) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function dismiss(e: PointerEvent) {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  return (
    <div
      ref={wrapper}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <button type="button" ref={button} className={styles.menuToggle}
        aria-controls="hub-links" aria-expanded={open} aria-label={label} onClick={() => setOpen(!open)}>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d={open ? "M5 5l14 14M5 19 19 5" : "M3 6h18M3 12h18M3 18h18"} />
        </svg>
      </button>
      <div id="hub-links" className={styles.menu} data-open={open} onClick={() => setOpen(false)}>
        {children}
      </div>
    </div>
  );
}
