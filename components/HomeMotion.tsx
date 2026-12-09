"use client";

import { useEffect } from "react";

/** Animasi masuk ringan pada bagian beranda saat pertama kali terlihat. */
export default function HomeMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const elements = document.querySelectorAll<HTMLElement>(
      ".simpati-home .home-section .split-head, .simpati-home .home-section .split-body, .simpati-home .info-head, .simpati-home .info-carousel, .simpati-home .closing-band"
    );

    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("home-motion-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -35px 0px" });

    elements.forEach((element, index) => {
      element.classList.add("home-motion-item");
      element.style.setProperty("--home-motion-delay", `${Math.min(index % 2, 1) * 90}ms`);
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return null;
}
