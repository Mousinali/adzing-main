"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { softFade } from "@/lib/motion";
import Logo from "./Logo";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const ENTER = "clamp(top 70%)";
// shortcut: phone is the placeholder from the design; swap in the real number before launch.
const PHONE = "+91 98XXX XXXXX";
const EMAIL = "hello@adzing.in";
const COLUMNS: [string, [string, string][]][] = [
  ["Services", [["Branding", "#what-we-do"], ["Brand film", "#what-we-do"], ["Motion", "#what-we-do"], ["Digital campaigns", "#what-we-do"]]],
  ["Explore", [["What we do", "#what-we-do"], ["Why ADS Zing", "#features"], ["Process", "#process"], ["Why choose us", "#why-us"], ["Contact", "#contact"]]],
];

export default function Footer() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      el.querySelector("[data-year]")!.textContent = String(new Date().getFullYear()); // Next won't prerender a live date
      const reveal = el.querySelectorAll("[data-reveal]"); // explicit: SplitText ignores the useGSAP scope
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(reveal, { visibility: "visible" });
        softFade(el);
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const head = { trigger: el, start: ENTER, once: true };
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
        gsap.from("[data-fcta] > *", { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.1, delay: 0.3, ease: "power3.out", scrollTrigger: head });
        gsap.from("[data-fline]", { scaleX: 0, transformOrigin: "0% 50%", duration: 1.2, ease: "power3.inOut", scrollTrigger: head });
        gsap.from("[data-fcol]", { y: 30, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "[data-fcols]", start: "clamp(top 85%)", once: true } });

        // Giant wordmark: letters rise out of the floor one by one.
        const word = SplitText.create("[data-wordmark]", { type: "chars", mask: "chars" });
        gsap.from(word.chars, { yPercent: 100, duration: 1.2, ease: "expo.out", stagger: 0.05, scrollTrigger: { trigger: "[data-wordmark]", start: "clamp(top 95%)", once: true } });
      });
    },
    { scope: root },
  );

  return (
    <footer ref={root} className="relative overflow-hidden bg-ink px-[clamp(20px,4.17vw,72px)] pt-[clamp(72px,7vw,120px)] pb-8 text-white">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <h2 data-reveal className="invisible max-w-[18ch] text-[clamp(36px,8.5vw,48px)] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[clamp(44px,6vw,64px)] lg:text-[clamp(52px,4.6vw,80px)]">
          Let&rsquo;s build something worth <span className="text-[#8fb3ff]">talking about.</span>
        </h2>
        <div data-fcta className="flex flex-col items-start gap-6 lg:items-end">
          <a data-magnetic href="#contact" className="inline-flex items-center rounded-full bg-white py-2 pl-6 pr-2 text-[15px] font-medium text-ink transition-colors hover:bg-ice">
            <span data-magnetic-label className="flex items-center gap-4">
              Start a project
              <span aria-hidden className="grid size-9 place-items-center rounded-full bg-ink text-white">↗</span>
            </span>
          </a>
          <a href={`mailto:${EMAIL}`} className="text-[clamp(24px,2.2vw,36px)] font-medium tracking-[-0.02em] underline decoration-1 underline-offset-[6px] transition-colors hover:text-[#8fb3ff]">
            {EMAIL}
          </a>
        </div>
      </div>

      <div data-fline className="mt-[clamp(48px,5vw,80px)] h-px bg-white/12" />

      <div data-fcols className="mt-[clamp(48px,5vw,72px)] grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div data-fcol>
          <Logo className="h-12 w-auto [--logo-ink:#ffffff]" />
          <p className="mt-6 max-w-[34ch] text-[15px] leading-relaxed text-white/60">
            Branding, film, motion and digital campaigns for brands that refuse to blend in.
          </p>
        </div>
        {COLUMNS.map(([title, links]) => (
          <nav key={title} data-fcol aria-label={title}>
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-white/45">{title}</p>
            <ul className="mt-5 space-y-3">
              {links.map(([label, href]) => (
                <li key={label}>
                  <a href={href} className="text-[15px] text-white/85 transition-colors hover:text-white">{label}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div data-fcol>
          <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-white/45">Contact</p>
          <ul className="mt-5 space-y-3 text-[15px] text-white/85">
            <li><a href={`mailto:${EMAIL}`} className="transition-colors hover:text-white">{EMAIL}</a></li>
            <li>{PHONE}</li>
          </ul>
        </div>
      </div>

      <p data-wordmark aria-hidden className="pointer-events-none mt-[clamp(56px,6vw,96px)] select-none whitespace-nowrap text-center text-[clamp(64px,19.5vw,360px)] font-semibold leading-[0.8] tracking-[-0.06em] text-white/[0.06]">
        ADS ZING
      </p>

      <div className="mt-10 flex flex-col-reverse items-start justify-between gap-4 border-t border-white/10 pt-6 text-[11px] font-medium uppercase tracking-[0.1em] text-white/45 sm:flex-row sm:items-center">
        <p>© <span data-year>2026</span> ADS Zing. All rights reserved.</p>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="uppercase tracking-[0.1em] text-white/80 transition-colors hover:text-white">
          Back to top ↑
        </button>
      </div>
    </footer>
  );
}
