"use client";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

// Every [data-magnetic] element leans toward the cursor while hovered and springs back on leave.
// Mouse/trackpad only: touch has no hover, and reduced-motion users get none.
export default function MagneticButtons() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    const cap = gsap.utils.clamp(-24, 24); // wide buttons would otherwise travel too far
    mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const offs = Array.from(document.querySelectorAll<HTMLElement>("[data-magnetic]"), (el) => {
        const label = el.querySelector<HTMLElement>("[data-magnetic-label]");
        const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
        const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
        const lx = label && gsap.quickTo(label, "x", { duration: 0.5, ease: "power3.out" });
        const ly = label && gsap.quickTo(label, "y", { duration: 0.5, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
          x(cap(dx * 0.35)); y(cap(dy * 0.35)); lx?.(cap(dx * 0.15)); ly?.(cap(dy * 0.15)); // label drifts a little further: depth
        };
        const leave = () => {
          gsap.to(label ? [el, label] : el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.35)", overwrite: true });
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
      });
      return () => offs.forEach((off) => off());
    });
  });
  return null;
}
