"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { softFade } from "@/lib/motion";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const ENTER = "clamp(top 60%)"; // same rule as the other sections: run once 40% into the viewport
const REASONS = [
  ["Strategy first", "We study your market, audience and competitors before we make anything."],
  ["Creative that stands out", "Brand, film and content made to be noticed — and remembered."],
  ["Performance you can see", "Campaigns tracked end to end, with a clear monthly review."],
  ["One team, start to finish", "No hand-offs between agencies: strategy, creative and media in one place."],
];

export default function WhyUs() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const reveal = el.querySelectorAll("[data-reveal]"); // explicit: SplitText ignores the useGSAP scope
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(reveal, { visibility: "visible" });
        softFade(el);
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Photo wipes up while it settles from a slight zoom; the stat card lands on it and counts to 360°.
        const photo = gsap.timeline({ scrollTrigger: { trigger: "[data-photo]", start: ENTER, once: true }, defaults: { ease: "expo.out" } });
        photo
          .fromTo("[data-photo]", { clipPath: "inset(100% 0% 0% 0% round 20px)" }, { clipPath: "inset(0% 0% 0% 0% round 20px)", duration: 1.3 })
          .from("[data-photo] img", { scale: 1.2, duration: 1.8 }, 0)
          .from("[data-stat]", { y: 60, autoAlpha: 0, duration: 1, ease: "back.out(1.4)" }, 0.6)
          .from("[data-count]", { textContent: 0, snap: { textContent: 1 }, duration: 1.4, ease: "power2.out" }, 0.7);

        const head = { trigger: "[data-copy]", start: ENTER, once: true };
        gsap.from("[data-eyebrow]", { autoAlpha: 0, y: 16, duration: 0.7, ease: "power3.out", scrollTrigger: head });
        SplitText.create(reveal, {
          type: "lines",
          mask: "lines",
          linesClass: "reveal-line",
          autoSplit: true,
          onSplit: (self) => {
            gsap.set(reveal, { visibility: "visible" });
            return gsap.from(self.lines, { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.08, scrollTrigger: head });
          },
        });
        gsap.from("[data-cta]", { yPercent: 40, autoAlpha: 0, duration: 0.7, delay: 0.45, ease: "power3.out", scrollTrigger: head });

        // Reasons: marker pops, text rises, then the underline draws across.
        gsap.utils.toArray<HTMLElement>("[data-reason]").forEach((r, i) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-reasons]", start: ENTER, once: true }, delay: i * 0.12, defaults: { ease: "power3.out" } });
          tl.from(r.querySelector("[data-marker]"), { scale: 0, rotation: 90, duration: 0.5, ease: "back.out(2.5)" })
            .from(r.querySelectorAll("[data-rtext]"), { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.06 }, 0.1)
            .from(r.querySelector("[data-line]"), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.9, ease: "power2.inOut" }, 0.25);
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="why-us" className="relative overflow-hidden bg-paper px-[clamp(20px,4.17vw,72px)] py-[clamp(72px,7vw,120px)]">
      <div className="grid items-center gap-12 lg:grid-cols-[680fr_796fr] lg:gap-[clamp(40px,6.25vw,108px)]">
        <div data-photo className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-[#d9d2c4] lg:aspect-[680/760]">
          <Image src="/media/why-us.jpg" alt="A creative director's hands holding a colour-swatch book over logo sketches" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
          <div data-stat className="absolute bottom-4 right-4 w-[min(260px,52%)] rounded-2xl bg-white p-5 shadow-[0_18px_40px_rgba(11,15,26,0.14)] sm:bottom-6 sm:right-6 sm:p-7">
            <p className="text-[clamp(40px,4.2vw,72px)] font-semibold leading-none tracking-[-0.05em] text-ink tabular-nums">
              <span data-count>360</span>
              <span className="text-zing">°</span>
            </p>
            <p className="mt-5 max-w-[22ch] text-sm font-medium leading-snug text-ink sm:mt-14 sm:text-base">
              Brand, film and growth under one roof.
            </p>
          </div>
        </div>

        <div data-copy>
          <p data-eyebrow className="text-sm font-medium uppercase tracking-[0.06em] text-ink/55">
            (05)&nbsp;&nbsp;Why choose us
          </p>
          <h2 data-reveal className="invisible mt-4 max-w-[700px] text-balance text-[clamp(36px,8vw,44px)] font-semibold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[clamp(40px,5vw,52px)] lg:text-[clamp(40px,3.25vw,56px)]">
            One team for your brand, film and <span className="text-brand">growth.</span>
          </h2>
          <p data-reveal className="invisible mt-6 max-w-[520px] text-base leading-relaxed text-ink/70 sm:text-lg">
            Strategy, creative and performance under one roof — so every campaign looks right, feels right and works.
          </p>
          <Link data-cta data-magnetic href="#contact" className="mt-8 inline-flex items-center gap-2.5 whitespace-nowrap rounded-full bg-brand px-[22px] py-3 text-[15px] font-medium text-white transition-colors hover:bg-brand-hover">
            <span data-magnetic-label className="inline-flex items-center gap-2.5">Work with us <span aria-hidden>→</span></span>
          </Link>

          <ul data-reasons className="mt-[clamp(48px,4.2vw,72px)] grid max-w-[740px] gap-x-[60px] gap-y-10 sm:grid-cols-2">
            {REASONS.map(([title, body]) => (
              <li key={title} data-reason>
                <span data-marker aria-hidden className="block size-2.5 bg-zing" />
                <h3 data-rtext className="mt-4 text-[clamp(20px,1.3vw,22px)] font-medium tracking-[-0.02em] text-ink">{title}</h3>
                <p data-rtext className="mt-2.5 text-[15px] leading-relaxed text-ink/60">{body}</p>
                <span data-line aria-hidden className="mt-6 block h-px bg-ink/12" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
