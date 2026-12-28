"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Logo from "./Logo";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const RADIUS = 28;
const FULL = "inset(0px 0px 0px 0px round 0px)";

// Card's rect inside the hero, as a clip-path inset. Clipping one full-screen layer
// (instead of resizing a box) keeps the opening on the compositor: no layout per frame.
function cardInset(hero: HTMLElement, card: HTMLElement) {
  const h = hero.getBoundingClientRect();
  const c = card.getBoundingClientRect();
  return `inset(${c.top - h.top}px ${h.right - c.right}px ${h.bottom - c.bottom}px ${c.left - h.left}px round ${RADIUS}px)`;
}

export default function HeroOpening() {
  const hero = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useGSAP(
    () => {
      const h = hero.current!, c = card.current!, f = film.current!, v = video.current!;
      const play = () => {
        v.preload = "auto";
        v.play().then(() => v.classList.remove("opacity-0")).catch(() => {}); // muted autoplay; ignore if blocked
      };

      const mm = gsap.matchMedia();

      // Reduced motion: no scroll expansion; the card plays in place.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        const setCard = () => gsap.set(f, { clipPath: cardInset(h, c) });
        setCard();
        play();
        gsap.set("[data-reveal]", { visibility: "visible" });
        window.addEventListener("resize", setCard);
        return () => window.removeEventListener("resize", setCard);
      });

      // Load-in text reveal, then one scroll opens the card to full screen and the film plays.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Load-in: each line rises from below inside an overflow-hidden mask.
        // autoSplit re-splits after fonts load and on resize, keeping the tween in sync.
        SplitText.create("[data-reveal]", {
          type: "lines",
          mask: "lines",
          linesClass: "reveal-line", // masks get "reveal-line-mask" (see globals.css)
          autoSplit: true,
          onSplit: (self) => {
            gsap.set("[data-reveal]", { visibility: "visible" });
            return gsap.from(self.lines, { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.09, delay: 0.1 });
          },
        });
        gsap.from("[data-hero-nav] > *", { autoAlpha: 0, y: 14, duration: 0.8, ease: "power3.out", stagger: 0.06, delay: 0.3 });

        // One scroll opens it: the first few px of scroll play the whole opening (not scrubbed);
        // scrolling back to the top reverses it. The hero stays pinned while it runs.
        const open = gsap.timeline({
          paused: true,
          defaults: { ease: "power3.inOut" },
          onComplete: play,
        })
          // function-based start + fromTo keeps both inset() strings at 4 values + radius,
          // so GSAP pairs the right numbers (computed clip-paths come back shortened).
          .fromTo(f, { clipPath: () => cardInset(h, c) }, { clipPath: FULL, duration: 1.2 }, 0)
          .to("[data-hero-copy]", { autoAlpha: 0, y: -40, duration: 0.5, ease: "power2.out" }, 0)
          .fromTo("[data-hero-logo]", { "--logo-ink": "#184ca0" }, { "--logo-ink": "#ffffff", duration: 0.6 }, 0.4);

        ScrollTrigger.create({
          trigger: h,
          start: "top top-=2",
          end: "+=100%",
          pin: true,
          pinSpacing: true,
          invalidateOnRefresh: true,
          onRefresh: () => { if (open.progress() === 0) open.invalidate().progress(0); }, // re-measure the card after a resize
          onEnter: () => { v.preload = "auto"; open.play(); },
          onLeaveBack: () => open.reverse(), // once started, the film keeps playing, in the card too
        });
      });
    },
    { scope: hero },
  );

  return (
    <section
      ref={hero}
      className="relative isolate flex h-svh min-h-[560px] flex-col overflow-hidden bg-paper px-[clamp(20px,4.17vw,72px)]"
    >
      {/* Full-screen film, clipped down to the card until the user scrolls */}
      <div ref={film} className="absolute inset-0 -z-10 [clip-path:inset(100%)]" aria-hidden>
        {/* Still frame (served as AVIF/WebP at the right width) shows until the film is playing */}
        <Image src="/media/film-poster.jpg" alt="" fill priority sizes="100vw" className="object-cover" />
        <video
          ref={video}
          className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500"
          muted
          loop
          playsInline
          preload="none"
        >
          {/* HEVC first (about 40% smaller), H.264 for browsers without it; 1080p only on wide screens.
              #t=1 skips the film's black fade-in. Nothing downloads until the user scrolls. */}
          <source src="/media/film-1080.hevc.mp4#t=1" type='video/mp4; codecs="hvc1"' media="(min-width: 1280px)" />
          <source src="/media/film-1080.h264.mp4#t=1" type="video/mp4" media="(min-width: 1280px)" />
          <source src="/media/film-720.hevc.mp4#t=1" type='video/mp4; codecs="hvc1"' />
          <source src="/media/film-720.h264.mp4#t=1" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(5_7_12/0.35),transparent_22%,transparent_70%,rgb(5_7_12/0.55))]" />
      </div>

      <header data-hero-nav className="flex items-center justify-between pt-[30px]">
        <Link href="/" data-hero-logo className="block">
          <Logo className="h-9 w-auto sm:h-11" />
        </Link>
        <nav className="flex items-center gap-2 sm:gap-2.5">
          <a
            href="#contact"
            className="whitespace-nowrap rounded-full bg-brand px-4 py-2.5 text-sm font-medium leading-5 text-white transition-colors hover:bg-brand-hover sm:px-[22px] sm:py-3 sm:text-[15px]"
          >
            Start a project →
          </a>
          <button
            type="button"
            className="flex items-center gap-2.5 whitespace-nowrap rounded-full border border-line bg-ice px-4 py-2.5 text-sm font-medium leading-5 text-navy sm:px-[22px] sm:py-3 sm:text-[15px]"
          >
            Menu
            <span aria-hidden className="flex w-4 flex-col gap-1.5">
              <span className="h-0.5 bg-current" />
              <span className="h-0.5 bg-current" />
            </span>
          </button>
        </nav>
      </header>

      <div data-hero-copy className="mt-[clamp(32px,5vw,54px)] flex flex-wrap items-start justify-between gap-6">
        <h1 data-reveal className="invisible text-[clamp(44px,6.5vw,112px)] font-semibold leading-[0.94] tracking-[-0.04em] text-ink">
          Known at first <span className="text-brand">sight.</span>
        </h1>
        <p data-reveal className="invisible max-w-[420px] pt-[0.4em] text-lg leading-snug text-ink/70 lg:text-xl">
          Branding, film, motion and digital campaigns for brands that refuse to blend in.
        </p>
      </div>

      {/* Measured placeholder: where the film sits before it opens */}
      <div ref={card} className="mt-[clamp(28px,6vw,96px)] mb-[clamp(20px,3.5vw,60px)] flex-1" />
    </section>
  );
}
