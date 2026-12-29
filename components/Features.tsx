"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { softFade, ctaIn } from "@/lib/motion";
import CtaLink from "./CtaLink";
import Logo from "@/components/Logo";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// Same rule as section 02 (run once 40% into the viewport). clamp(): rows near the page end that can never
// scroll that far fire at max scroll instead of staying hidden.
const ENTER = "clamp(top 60%)";
const TOOLS = [
  ["adwords", "Google Ads"],
  ["meta", "Meta"],
  ["google-symbol", "Google"],
  ["chatgpt", "ChatGPT"],
  ["google-analytics", "Google Analytics"],
] as const;

const PATHS = {
  heart: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",
  zap: "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",
  plus: "M5 12h14M12 5v14",
  layers: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83ZM22 17.65l-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65M22 12.65l-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65",
  play: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM10 8l6 4-6 4V8z",
  pen: "M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5zM2 2l7.586 7.586M13 11a2 2 0 1 1-4 0 2 2 0 0 1 4 0",
  film: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 3v18M17 3v18M3 12h18",
  chart: "M3 3v18h18M18 17V9M13 17V5M8 17v-3",
};
function Icon({ name, className }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d={PATHS[name]} />
    </svg>
  );
}

const tile = "relative overflow-hidden rounded-lg";
const grey = `${tile} bg-[#efefed]`;
const tallTitle = "text-[clamp(28px,2.2vw,38px)] font-semibold leading-[1.1] tracking-[-0.03em] text-ink";
const tallSub = "mt-3 text-base leading-snug text-ink/70 lg:text-[clamp(15px,1.05vw,18px)]";
const smallTitle = "text-[clamp(20px,1.5vw,24px)] font-medium leading-[1.25] tracking-[-0.02em] text-ink";

export default function Features() {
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
        ctaIn(el);
        const trigger = { trigger: el, start: ENTER, once: true };
        gsap.from("[data-eyebrow]", { autoAlpha: 0, y: 16, duration: 0.7, ease: "power3.out", scrollTrigger: trigger });
        SplitText.create(reveal, {
          type: "lines",
          mask: "lines",
          linesClass: "reveal-line",
          autoSplit: true,
          onSplit: (self) => {
            gsap.set(reveal, { visibility: "visible" });
            return gsap.from(self.lines, { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.08, scrollTrigger: trigger });
          },
        });

        // Each tile wipes up from its bottom edge while its photo settles from a slight zoom, then its
        // details (cards, logos, counters) follow. Batched per row, so tiles further down wait their turn.
        const tiles = gsap.utils.toArray<HTMLElement>("[data-tile]");
        gsap.set(tiles, { clipPath: "inset(100% 0% 0% 0%)" });
        ScrollTrigger.batch(tiles, {
          start: ENTER,
          once: true,
          onEnter: (batch) =>
            (batch as HTMLElement[]).forEach((t, i) => {
              const tl = gsap.timeline({ delay: i * 0.09, defaults: { ease: "power3.out" } });
              tl.to(t, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.out" });
              const media = t.querySelector("[data-media]");
              if (media) tl.from(media, { scale: 1.18, duration: 1.6, ease: "expo.out" }, 0);
              const copy = t.querySelectorAll("[data-copy]");
              if (copy.length) tl.from(copy, { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.06 }, 0.25);
              const float = t.querySelectorAll("[data-float]");
              if (float.length) tl.from(float, { y: 60, autoAlpha: 0, duration: 1, ease: "back.out(1.4)" }, 0.4);
              const logos = t.querySelectorAll("[data-logo]");
              if (logos.length) tl.from(logos, { y: 18, autoAlpha: 0, scale: 0.8, duration: 0.6, stagger: 0.07, ease: "back.out(2)" }, 0.45);
              t.querySelectorAll<HTMLElement>("[data-count]").forEach((n) =>
                tl.from(n, { textContent: 0, duration: 1.2, snap: { textContent: 1 }, ease: "power2.out" }, 0.35),
              );
            }),
        });
      });

    },
    { scope: root },
  );

  return (
    <section ref={root} id="features" className="relative overflow-hidden bg-paper px-[clamp(20px,4.17vw,72px)] pt-[clamp(24px,2.5vw,40px)] pb-[clamp(72px,7vw,120px)]">
      <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
        <p data-eyebrow className="text-sm font-medium uppercase tracking-[0.06em] text-ink/55">
          (03)&nbsp;&nbsp;Why ADS Zing
        </p>
        <h2
          data-reveal
          className="invisible mt-4 text-balance text-[clamp(34px,8.5vw,48px)] font-semibold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[clamp(38px,5vw,50px)] lg:text-[clamp(42px,3.2vw,56px)]"
        >
          Everything your brand needs, <br className="max-lg:hidden" />
          under <span className="text-brand">one roof.</span>
        </h2>
        </div>
        <CtaLink href="#process" variant="outline" className="self-start lg:self-auto">See how we work</CtaLink>
      </header>

      <div className="mt-[clamp(40px,4.2vw,72px)] grid gap-4 lg:grid-cols-3">
        {/* Tall · Brand identity (logo card is part of the photo) */}
        <article data-tile className={`${tile} aspect-[4/5] bg-[#d9dad9] lg:row-span-2 lg:aspect-[517/640]`}>
          <div className="absolute inset-0">
            <div data-media className="absolute inset-0">
              <Image src="/media/features/brand-card.jpg" alt="A hand holding a white ADS Zing brand-kit card" fill sizes="(min-width: 1024px) 31vw, 100vw" className="object-cover" />
            </div>
          </div>
          <div className="relative p-7">
            <h3 data-copy className={tallTitle}>Brand identity</h3>
            <p data-copy className={`${tallSub} max-w-[360px]`}>Logos, colour and type that people recognise at a glance.</p>
          </div>
        </article>

        {/* Middle column: 300px tile on top, dashboard fills the rest of the tall tiles' height */}
        <div className="flex flex-col gap-4 lg:row-span-2">
        {/* Your vision */}
        <article data-tile className={`${grey} flex min-h-[280px] flex-col items-center justify-center gap-5 p-8 text-center lg:aspect-[517/300] lg:min-h-0 lg:shrink-0`}>
          <span data-copy className="rounded-full bg-white px-4 py-2 text-xs font-medium tracking-[0.04em] text-ink">YOUR VISION — OUR CRAFT</span>
          <div data-copy className="flex items-center gap-3.5 text-zing">
            <Icon name="heart" className="size-[30px]" />
            <Icon name="plus" className="size-5 text-ink" />
            <Icon name="zap" className="size-[30px]" />
          </div>
          <h3 data-copy className={smallTitle}>
            Big ideas, made
            <br />
            on your terms.
          </h3>
        </article>

        {/* Campaign dashboard */}
        <article data-tile className={`${tile} flex min-h-[300px] flex-col items-center bg-brand px-6 pt-[34px] text-center lg:min-h-0 lg:contain-size text-white lg:flex-1`}>
          <h3 data-copy className="text-[clamp(26px,1.9vw,32px)] font-semibold tracking-[-0.03em]">Campaign dashboard</h3>
          <p data-copy className="mt-2 text-[15px] leading-snug text-white/80">Follow every shoot, edit and launch<br />in one place.</p>
          <div data-float className="mt-6 w-full max-w-[340px] shrink-0 rounded-t-[14px] bg-white p-4 pb-5 text-left text-ink shadow-[0_18px_40px_rgba(0,0,0,0.18)]">
            <Logo className="h-6 w-auto" />
            <p className="mt-3 text-[13px] font-semibold">Today</p>
            <div className="mt-2 flex gap-3">
              <ul className="flex-1 space-y-2">
                {[
                  ["Brand film — final cut", "bg-zing"],
                  ["Launch posts — approved", "bg-[#2e9e5b]"],
                ].map(([label, dot]) => (
                  <li key={label} className="flex items-center justify-between rounded-lg bg-[#f3f1ec] px-2.5 py-2">
                    <span>
                      <span className="block text-[10px] font-medium">{label}</span>
                      <span className="block text-[9px] text-ink/50">Due this week</span>
                    </span>
                    <span className={`size-2 rounded-full ${dot}`} />
                  </li>
                ))}
              </ul>
              <div className="relative w-[38%] overflow-hidden rounded-lg">
                <Image src="/media/stills/branding.jpg" alt="" fill sizes="140px" className="object-cover" />
              </div>
            </div>
          </div>
        </article>

        </div>

        {/* Tall · Made to be noticed */}
        <article data-tile className={`${tile} flex aspect-[4/5] flex-col justify-end bg-[#efe3cb] lg:row-span-2 lg:aspect-[517/640]`}>
          <div className="absolute inset-0">
            <div data-media className="absolute inset-0">
              <Image src="/media/features/wall.jpg" alt="Legs in orange sneakers dangling over a sunlit white wall" fill sizes="(min-width: 1024px) 31vw, 100vw" className="object-cover" />
            </div>
          </div>
          <div className="relative p-7">
            <h3 data-copy className={tallTitle}>Made to be noticed</h3>
            <p data-copy className={`${tallSub} max-w-[380px] font-medium text-ink/80`}>Simple, bold ideas that stand out — and stay remembered.</p>
          </div>
        </article>

        {/* From first idea to final launch */}
        <article data-tile className={`${tile} flex min-h-[280px] lg:min-h-[300px] flex-col items-center justify-center gap-7 p-8 text-center`}>
          <div data-media className="absolute inset-0 -z-10">
            <Image src="/media/features/waves.jpg" alt="" fill sizes="(min-width: 1024px) 31vw, 100vw" className="object-cover" />
          </div>
          <div data-float className="w-full max-w-[300px] rounded-[14px] border border-white/90 bg-white/60 p-4 text-left shadow-[0_16px_40px_rgba(24,76,160,0.12)] backdrop-blur-xl">
            <div className="flex items-center gap-1.5">
              {(["pen", "film", "chart"] as const).map((k, i) => (
                <span key={k} className={`grid size-[30px] place-items-center rounded-lg text-white ${["bg-brand", "bg-zing", "bg-navy"][i]}`}>
                  <Icon name={k} className="size-4" />
                </span>
              ))}
              <span className="ml-auto text-xs font-medium text-ink/70">Services</span>
            </div>
            <p className="mt-4 text-[15px] font-semibold text-ink">Brand, film &amp; growth</p>
            <p className="mt-0.5 text-[11px] text-ink/55">One brief, one team, one launch</p>
          </div>
          <h3 data-copy className={smallTitle}>
            From first idea
            <br />
            to final launch
          </h3>
        </article>

        {/* Two honest stats */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Core services", icon: "layers" as const, n: 3, unit: "", sub: "Branding, film\nand SEO" },
            { label: "Brand film", icon: "play" as const, n: 60, unit: "s", sub: "Made to move\npeople" },
          ].map((s) => (
            <article key={s.label} data-tile className={`${grey} flex min-h-[280px] lg:min-h-[300px] flex-col items-center justify-center p-5 text-center`}>
              <p data-copy className="text-sm font-medium text-ink">{s.label}</p>
              <Icon name={s.icon} className="mt-4 size-[30px] text-zing" />
              <p className="mt-3 text-[clamp(44px,3.2vw,56px)] font-semibold leading-none tracking-[-0.04em] text-ink tabular-nums">
                <span data-count>{s.n}</span>
                {s.unit}
              </p>
              <p data-copy className="mt-4 whitespace-pre-line text-sm leading-snug text-ink/60">{s.sub}</p>
            </article>
          ))}
        </div>

        {/* Tools */}
        <article data-tile className={`${grey} flex min-h-[280px] lg:min-h-[300px] flex-col items-center justify-center p-8 text-center`}>
          <h3 data-copy className={smallTitle}>Tools &amp; craft</h3>
          <p data-copy className="mt-2.5 text-[15px] leading-snug text-ink/60">The platforms we plan, run<br />and measure your growth on.</p>
          <ul className="mt-9 flex items-center gap-5">
            {TOOLS.map(([file, name]) => (
              <li key={file} data-logo>
                <Image src={`/media/features/tools/${file}.svg`} alt={name} title={name} width={40} height={40} unoptimized className="size-10 object-contain" />
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
