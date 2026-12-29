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
const BUFFER_TARGET = 4; // seconds of film buffered = 100% on the loader
const MIN_SHOW_MS = 900; // keep the loader up long enough to read as intentional
const MAX_WAIT_MS = 4000;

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
  const loader = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const h = hero.current!, c = card.current!, f = film.current!, v = video.current!;
      const play = () => v.play().then(() => v.classList.remove("opacity-0")).catch(() => {}); // muted autoplay; ignore if blocked
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // ---- Preloader: hold the page until the film can play through, then run the opening ----
      window.scrollTo(0, 0);
      document.documentElement.style.overflow = "hidden";
      const shown = { pct: 0 };
      const showPct = (to: number, duration = 0.4) =>
        gsap.to(shown, {
          pct: to, duration, ease: "power2.out", overwrite: true,
          onUpdate: () => {
            count.current!.textContent = `${Math.round(shown.pct)}%`;
            gsap.set(bar.current!, { scaleX: shown.pct / 100 });
          },
        });
      // Progress = how much of the first few seconds is buffered (canplaythrough fires long before the whole file).
      const onProgress = () => {
        if (!v.buffered.length) return;
        const secs = v.buffered.end(v.buffered.length - 1) - 1; // sources start at #t=1
        showPct(Math.min(95, (secs / BUFFER_TARGET) * 100));
      };
      let done = false;
      const ready = new Promise<void>((resolve) => {
        const finish = () => { if (!done) { done = true; resolve(); } };
        v.addEventListener("progress", onProgress);
        v.addEventListener("canplaythrough", finish, { once: true });
        v.addEventListener("canplay", () => setTimeout(finish, 600), { once: true }); // iOS often stops at canplay
        if (v.readyState >= 4) finish();
        setTimeout(finish, MAX_WAIT_MS); // slow network: don't hold the page hostage
      });
      v.preload = "auto";
      v.load();

      let lineTween: gsap.core.Tween | undefined;
      let revealed = false;
      const navIn = gsap.from("[data-hero-nav] > *", { autoAlpha: 0, y: 14, duration: 0.8, ease: "power3.out", stagger: 0.06, paused: true });

      const exit = contextSafe!(() => {
        v.removeEventListener("progress", onProgress);
        showPct(100, 0.35).then(() => {
          gsap.timeline({
            onComplete: () => {
              loader.current!.remove();
              document.documentElement.style.overflow = "";
              ScrollTrigger.refresh();
            },
          })
            .to(loader.current!, reduced ? { autoAlpha: 0, duration: 0.4 } : { yPercent: -100, duration: 0.9, ease: "power4.inOut" })
            .add(() => { revealed = true; lineTween?.play(); navIn.play(); }, reduced ? 0 : 0.45);
        });
      });
      Promise.all([ready, new Promise((r) => setTimeout(r, MIN_SHOW_MS))]).then(exit);

      const reveal = h.querySelectorAll("[data-reveal]"); // explicit: SplitText ignores the useGSAP scope
      const mm = gsap.matchMedia();

      // Reduced motion: no slide-ins or scroll expansion; the card plays in place.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        const setCard = () => gsap.set(f, { clipPath: cardInset(h, c) });
        setCard();
        gsap.set(reveal, { visibility: "visible" });
        ready.then(play);
        window.addEventListener("resize", setCard);
        return () => window.removeEventListener("resize", setCard);
      });

      // Opening after the preloader: text lines rise from below, then one scroll opens the film full screen.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Each line rises inside an overflow-hidden mask. autoSplit re-splits after fonts load and on
        // resize; the tween waits (paused) until the preloader has gone.
        SplitText.create(reveal, {
          type: "lines",
          mask: "lines",
          linesClass: "reveal-line", // masks get "reveal-line-mask" (see globals.css)
          autoSplit: true,
          onSplit: (self) => {
            gsap.set(reveal, { visibility: "visible" });
            lineTween = gsap.from(self.lines, { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.09, paused: !revealed });
            return lineTween;
          },
        });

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
          onEnter: () => open.play(),
          onLeaveBack: () => open.reverse(), // once started, the film keeps playing, in the card too
        });
      });

      return () => {
        v.removeEventListener("progress", onProgress);
        document.documentElement.style.overflow = "";
      };
    },
    { scope: hero },
  );

  return (
    <>
      <div
        ref={loader}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-paper"
        role="status"
        aria-label="Loading"
      >
        <Logo className="h-14 w-auto sm:h-16" />
        <div className="mt-8 h-0.5 w-40 overflow-hidden rounded-full bg-line sm:w-48">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-brand" />
        </div>
        <span ref={count} className="mt-3 text-sm tabular-nums text-ink/55">0%</span>
      </div>

    <section
      ref={hero}
      className="relative isolate flex h-svh min-h-[560px] flex-col overflow-hidden bg-paper px-[clamp(20px,4.17vw,72px)]"
    >
      {/* Full-screen film, clipped down to the card until the user scrolls */}
      <div ref={film} className="absolute inset-0 -z-10 [clip-path:inset(100%)]" aria-hidden>
        {/* Still frame (served as AVIF/WebP at the right width) shows until the film is playing */}
        <Image src="/media/film-poster.jpg" alt="" fill sizes="100vw" loading="eager" fetchPriority="high" className="object-cover" />
        <video
          ref={video}
          className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500"
          muted
          loop
          playsInline
          preload="none" // the preloader switches this to auto and loads it
        >
          {/* HEVC first (about 40% smaller), H.264 for browsers without it; 1080p only on wide screens.
              #t=1 skips the film's black fade-in. */}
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
            data-magnetic
            className="whitespace-nowrap rounded-full bg-brand px-4 py-2.5 text-sm font-medium leading-5 text-white transition-colors hover:bg-brand-hover sm:px-[22px] sm:py-3 sm:text-[15px]"
          >
            <span data-magnetic-label className="inline-block">Start a project →</span>
          </a>
          <button
            type="button"
            data-magnetic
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

      <div data-hero-copy className="mt-[clamp(28px,5vw,54px)] flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
        <h1 data-reveal className="invisible text-balance text-[clamp(40px,11.5vw,64px)] font-semibold sm:text-[clamp(48px,8vw,96px)] leading-[0.94] tracking-[-0.04em] text-ink lg:text-[clamp(56px,6.2vw,112px)]">
          Known at first <span className="text-brand">sight.</span>
        </h1>
        <p data-reveal className="invisible max-w-[34ch] shrink-0 text-base leading-snug text-ink/70 sm:text-lg lg:max-w-[26ch] lg:pt-[0.6em] xl:max-w-[32ch] xl:text-xl">
          Branding, film, motion and digital campaigns for brands that refuse to blend in.
        </p>
      </div>

      {/* Measured placeholder: where the film sits before it opens */}
      <div ref={card} className="mt-[clamp(28px,6vw,96px)] mb-[clamp(20px,3.5vw,60px)] flex-1" />
    </section>
    </>
  );
}
