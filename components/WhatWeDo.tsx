"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { softFade, ctaIn } from "@/lib/motion";
import CtaLink from "./CtaLink";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const CARDS = [
  { label: "Branding", title: "Identities people recognise at a glance.", src: "/media/stills/branding.jpg", aspect: "aspect-[3/2]" },
  { label: "Film & motion", title: "Films and motion that stop the scroll.", src: "/media/stills/film.jpg", aspect: "aspect-[3/2]" },
  { label: "Marketing & SEO", title: "Campaigns and search that get you found first.", src: "/media/stills/seo.jpg", aspect: "aspect-[3/2]" },
];
const PILE_ROTATION = [-7, 3, 9];
const ENTER = "top 60%"; // run once the section is 40% of the way into the viewport

export default function WhatWeDo() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reveal = root.current!.querySelectorAll("[data-reveal]"); // explicit: SplitText ignores the useGSAP scope
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(reveal, { visibility: "visible" });
        softFade(root.current!);
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        ctaIn(root.current!);
        const trigger = { trigger: root.current, start: ENTER, once: true };

        // Header: same masked line reveal as the hero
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
      });

      // Desktop: the cards start piled on the middle one, tilted like a dealt deck, then deal out.
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
        const mid = cards[1];
        gsap.from(cards, {
          x: (i) => mid.offsetLeft - cards[i].offsetLeft,
          y: (i) => mid.offsetTop - cards[i].offsetTop + i * 10,
          rotation: (i) => PILE_ROTATION[i],
          duration: 1.2,
          ease: "back.out(1.2)",
          stagger: 0.18,
          delay: 0.15,
          // Trigger on the card list itself (it sits ~400px below the section top), so the deal
          // happens when the cards are actually 40% into view, not while they're still off-screen.
          scrollTrigger: { trigger: cards[0].parentElement, start: ENTER, once: true },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="what-we-do"
      className="relative overflow-hidden bg-paper px-[clamp(20px,4.17vw,72px)] py-[clamp(72px,7vw,120px)]"
    >
      <header className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
        <div>
          <p data-eyebrow className="text-sm font-medium uppercase tracking-[0.06em] text-ink/55">
            (02)&nbsp;&nbsp;What we do
          </p>
          <h2
            data-reveal
            className="invisible mt-4 text-balance text-[clamp(34px,8.5vw,48px)] font-semibold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[clamp(40px,5.5vw,56px)] lg:max-w-[24ch] lg:text-[clamp(48px,3.7vw,64px)]"
          >
            Creative marketing that gets brands known at first <span className="text-brand">sight.</span>
          </h2>
        </div>
        <div className="lg:mt-[calc(1.25rem+1.4em)]">
          <p
            data-reveal
            className="invisible max-w-[34ch] text-base leading-snug text-ink/70 sm:text-lg lg:max-w-[28ch] xl:text-xl"
          >
            A creative studio building brands, films and campaigns that people notice — and remember.
          </p>
          <CtaLink href="#contact" className="mt-6">Start a project</CtaLink>
        </div>
      </header>

      <ol className="mt-[clamp(48px,6vw,112px)] grid gap-4 lg:grid-cols-3 lg:gap-0">
        {CARDS.map((card, i) => (
          <li
            key={card.label}
            data-card
            // Stepped tops on desktop; self-start + equal content keeps every card the same height.
            style={{ "--step": `${i * 96}px` } as React.CSSProperties}
            className="relative bg-paper border border-dotted border-zing/60 p-6 sm:p-8 lg:mt-[var(--step)] lg:self-start lg:[&:not(:first-child)]:-ml-px"
          >
            <p className="text-[15px] font-medium text-zing">
              0{i + 1}&nbsp;&nbsp;·&nbsp;&nbsp;{card.label}
            </p>
            <h3 className="mt-5 max-w-[20ch] text-[clamp(24px,2vw,30px)] font-medium leading-[1.2] tracking-[-0.02em] text-ink">
              {card.title}
            </h3>
            <div className={`relative mt-8 overflow-hidden rounded-[14px] ${card.aspect}`}>
              <Image src={card.src} alt="" fill sizes="(min-width: 1024px) 30vw, 100vw" className="object-cover" />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
