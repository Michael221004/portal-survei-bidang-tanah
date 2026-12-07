"use client";

import { useEffect, useRef } from "react";

/**
 * Angka naik dari 0 ke nilai akhir sekali saat terlihat (sekitar 1 detik).
 * Nilai akhir selalu ada di HTML dan dibaca pembaca layar; animasi hanya visual.
 */
export default function CountUp({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const final = `${value.toLocaleString("id-ID")}${suffix}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || value <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    let frame = 0;
    el.textContent = `0${suffix}`;
    const run = () => {
      const start = performance.now();
      const duration = 1100;
      const tick = (now: number) => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${Math.round(value * eased).toLocaleString("id-ID")}${suffix}`;
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        run();
      }
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, [value, suffix]);

  return (
    <span className={className}>
      <span ref={ref} aria-hidden="true">{final}</span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
