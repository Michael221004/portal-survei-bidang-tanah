"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { InformasiItem } from "@/lib/informasi";

export default function InformasiCarousel({ items }: { items: InformasiItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  function scrollByCard(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>(".info-card");
    const step = (card?.offsetWidth ?? 300) + 16;
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  // Gulir otomatis kiri→kanan lalu kanan→kiri. Berhenti sementara saat pengguna menyentuh/menggulir/hover/fokus.
  const pausedUntil = useRef(0);
  const direction = useRef<1 | -1>(1);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pause = () => { pausedUntil.current = Date.now() + 6000; };
    const events = ["pointerdown", "touchstart", "wheel", "keydown", "focusin", "mouseenter"] as const;
    events.forEach((e) => track.addEventListener(e, pause, { passive: true }));
    const timer = window.setInterval(() => {
      if (document.hidden || Date.now() < pausedUntil.current) return;
      const max = track.scrollWidth - track.clientWidth;
      if (max <= 4) return;
      if (direction.current === 1 && track.scrollLeft >= max - 4) direction.current = -1;
      else if (direction.current === -1 && track.scrollLeft <= 4) direction.current = 1;
      const card = track.querySelector<HTMLElement>(".info-card");
      const step = (card?.offsetWidth ?? 300) + 16;
      track.scrollBy({ left: direction.current * step, behavior: "smooth" });
    }, 3500);
    return () => {
      window.clearInterval(timer);
      events.forEach((e) => track.removeEventListener(e, pause));
    };
  }, []);

  return (
    <div className="info-carousel">
      <div className="info-controls">
        <button type="button" onClick={() => { pausedUntil.current = Date.now() + 6000; scrollByCard(-1); }} aria-label="Informasi sebelumnya"><ChevronLeft size={20} /></button>
        <button type="button" onClick={() => { pausedUntil.current = Date.now() + 6000; scrollByCard(1); }} aria-label="Informasi berikutnya"><ChevronRight size={20} /></button>
      </div>
      <div className="info-track" ref={trackRef} tabIndex={0} aria-label="Daftar informasi, geser ke samping">
        {items.map((item) => {
          const body = (
            <>
              <div className={`info-card-media${item.fit === "contain" ? " is-contain" : ""}`}>
                {item.image
                  ? <img src={item.image} alt={item.imageAlt ?? item.title} width={1200} height={800} loading="lazy" decoding="async" />
                  : <img className="info-card-placeholder" src="/logo-simpati-bpn.png" alt="" width={56} height={56} />}
              </div>
              <div className="info-card-body">
                <span className="info-card-tag">{item.category}{item.date ? ` · ${item.date}` : ""}</span>
                <h3>{item.title}</h3>
                <p>{item.summary}</p>
                {item.href && <span className="info-card-more">Selengkapnya <ArrowUpRight size={15} /></span>}
              </div>
            </>
          );
          return item.href
            ? <Link className="info-card" href={item.href} key={item.id}>{body}</Link>
            : <article className="info-card" key={item.id}>{body}</article>;
        })}
      </div>
    </div>
  );
}
