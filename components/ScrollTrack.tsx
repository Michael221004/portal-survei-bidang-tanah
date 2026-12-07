"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { IconArrow } from "./Icons";

/**
 * Jalur geser horizontal. Sentuh: geser dengan jari (scroll-snap native).
 * Mouse: tombol, seret, atau roda sentuh. Keyboard: fokus ke jalur lalu tombol panah,
 * atau tombol Sebelumnya/Berikutnya. Isi anak harus berupa <li>.
 */
export default function ScrollTrack({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const drag = useRef({ active: false, moved: false, x: 0, left: 0 });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const p = max > 0 ? el.scrollLeft / max : 0;
    const visible = max > 0 ? el.clientWidth / el.scrollWidth : 1;
    if (bar.current) {
      bar.current.style.width = `${Math.max(visible, 0.12) * 100}%`;
      bar.current.style.transform = `translateX(${p * (1 / Math.max(visible, 0.12) - 1) * 100}%)`;
    }
    setEdge((prev) => {
      const next = { start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 };
      return prev.start === next.start && prev.end === next.end ? prev : next;
    });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [update]);

  function step(direction: 1 | -1) {
    const el = ref.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const amount = (first?.getBoundingClientRect().width ?? el.clientWidth * 0.8) + 16;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * amount, behavior: calm ? "auto" : "smooth" });
  }

  function onPointerDown(event: React.PointerEvent<HTMLUListElement>) {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const el = ref.current!;
    drag.current = { active: true, moved: false, x: event.clientX, left: el.scrollLeft };
  }
  function onPointerMove(event: React.PointerEvent<HTMLUListElement>) {
    const d = drag.current;
    if (!d.active) return;
    const dx = event.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      ref.current!.classList.add("is-dragging");
    }
    if (d.moved) ref.current!.scrollLeft = d.left - dx;
  }
  function endDrag() {
    const el = ref.current;
    if (!drag.current.active) return;
    drag.current.active = false;
    if (el) requestAnimationFrame(() => el.classList.remove("is-dragging"));
  }
  function onClickCapture(event: React.MouseEvent) {
    if (drag.current.moved) {
      event.preventDefault();
      event.stopPropagation();
      drag.current.moved = false;
    }
  }

  return (
    <div className="track-shell">
      <div className="track-head">
        <p className="track-hint">{hint ?? "Geser ke kiri atau kanan untuk melihat selengkapnya"}</p>
        <div className="track-btns">
          <button type="button" className="track-btn flip" aria-label={`${label}: sebelumnya`} disabled={edge.start} onClick={() => step(-1)}><IconArrow size={20} /></button>
          <button type="button" className="track-btn" aria-label={`${label}: berikutnya`} disabled={edge.end} onClick={() => step(1)}><IconArrow size={20} /></button>
        </div>
      </div>
      <ul
        className="track"
        ref={ref}
        tabIndex={0}
        aria-label={label}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
      >
        {children}
      </ul>
      <div className="track-rail" aria-hidden="true"><span ref={bar} /></div>
    </div>
  );
}
