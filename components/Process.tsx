"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { softFade, ctaIn } from "@/lib/motion";
import CtaLink from "./CtaLink";
import Image from "next/image";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const ENTER = "clamp(top 60%)"; // same rule as the other sections: run once 40% into the viewport

// Diagram drawn in a 1100 × 620 design space (from the Adzing 2026 frame); HTML text is placed by % of it.
const W = 1100;
const H = 620;
const PATH = "M60 25 C60 120 100 151 190 151 H860 C960 151 1035 230 1035 325 C1035 420 960 499 860 499 H387";

type Step = { n: string; title: string; body: string; node: [number, number]; badge: [number, number]; text: [number, number]; align?: "right" };
const STEPS: Step[] = [
  { n: "01", title: "Discovery & Audit", body: "Your brand, funnel, competitors and current ad accounts, under a microscope.", node: [282, 151], badge: [282, 77], text: [271, 182] },
  { n: "02", title: "Strategy & Media Plan", body: "Channel mix, budget split and KPIs mapped to your monthly ₹ budget.", node: [520, 151], badge: [520, 77], text: [508, 182] },
  { n: "03", title: "Creative & Content", body: "Ad creatives, landing pages and content built to convert.", node: [757, 151], badge: [757, 77], text: [745, 182] },
  { n: "04", title: "Campaign Launch", body: "Tracking set up and campaigns live across every chosen channel.", node: [1035, 325], badge: [964, 325], text: [928, 293], align: "right" },
  { n: "05", title: "Test & Optimise", body: "Weekly A/B tests on audiences, creatives and bids.", node: [802, 499], badge: [653, 551], text: [705, 522] },
  { n: "06", title: "Report & Scale", body: "Live dashboard, monthly review, and more budget behind what works.", node: [387, 499], badge: [386, 432], text: [375, 528] },
];
const pct = ([x, y]: [number, number]) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });

export default function Process() {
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
        const head = { trigger: el, start: ENTER, once: true };
        gsap.from("[data-bg]", { autoAlpha: 0, scale: 1.06, duration: 2, ease: "power2.out", scrollTrigger: head });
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
      });

      // Desktop diagram: the path draws itself and each step lights up as the line reaches its node.
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const path = el.querySelector<SVGPathElement>("[data-path]")!;
        const len = path.getTotalLength();
        // where along the line each node sits (0–1), so its step appears exactly when the line arrives
        const samples = Array.from({ length: 401 }, (_, i) => path.getPointAtLength((len * i) / 400));
        const at = ([x, y]: [number, number]) => {
          let best = 0;
          samples.forEach((p, i) => { if (Math.hypot(p.x - x, p.y - y) < Math.hypot(samples[best].x - x, samples[best].y - y)) best = i; });
          return best / 400;
        };
        const DRAW = 2.6;
        const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-diagram]", start: ENTER, once: true }, defaults: { ease: "power3.out" } });
        tl.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: DRAW, ease: "power1.inOut" }, 0);
        tl.from("[data-start]", { scale: 0, transformOrigin: "50% 50%", duration: 0.5, ease: "back.out(2)" }, 0);
        STEPS.forEach((s, i) => {
          const t = at(s.node) * DRAW;
          tl.from(`[data-node="${i}"]`, { scale: 0, transformOrigin: "50% 50%", duration: 0.5, ease: "back.out(2.5)" }, t);
          tl.from(`[data-badge="${i}"]`, { scale: 0.6, autoAlpha: 0, transformOrigin: "50% 50%", duration: 0.6, ease: "back.out(2)" }, t + 0.05);
          tl.from(`[data-step="${i}"] > *`, { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.06 }, t + 0.1);
        });
        tl.from("[data-extra]", { autoAlpha: 0, scale: 0.85, transformOrigin: "50% 50%", duration: 0.7, stagger: 0.1 }, DRAW * 0.75);
        const comet = el.querySelector<SVGCircleElement>("[data-comet]")!;
        const pos = { p: 0 };
        const travel = gsap.to(pos, {
          p: 1, duration: 9, ease: "none", repeat: -1, paused: true,
          onUpdate: () => { const pt = path.getPointAtLength(pos.p * len); comet.setAttribute("cx", `${pt.x}`); comet.setAttribute("cy", `${pt.y}`); comet.style.opacity = `${Math.min(1, pos.p * 12, (1 - pos.p) * 12)}`; },
        });
        tl.add(() => { travel.play(0); }, DRAW);
      });

      // Phone: one segment per gap (start → 01 → … → 06), drawn in order with the scroll. The draw runs from the
      // start node to the last node passing 75% of the viewport; each step lights up when its node hits that line.
      mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => {
        const segs = gsap.utils.toArray<HTMLElement>("[data-mseg]");
        const nodes = gsap.utils.toArray<HTMLElement>("[data-mnode]");
        const draw = gsap.timeline({
          scrollTrigger: { trigger: "[data-mstart]", start: "center 75%", endTrigger: nodes[nodes.length - 1], end: "clamp(center 75%)", scrub: 0.4 },
        });
        segs.forEach((seg) => draw.from(seg, { scaleY: 0, transformOrigin: "50% 0%", ease: "none", duration: seg.offsetHeight }));
        gsap.from("[data-mstart]", { scale: 0, duration: 0.5, ease: "back.out(2)", scrollTrigger: { trigger: "[data-mstart]", start: "clamp(center 85%)", once: true } });
        gsap.utils.toArray<HTMLElement>("[data-mstep]").forEach((step) => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: step.querySelector("[data-mnode]"), start: "clamp(center 75%)", once: true }, defaults: { ease: "power3.out" } });
          tl.from(step.querySelector("[data-mnode]"), { scale: 0, duration: 0.45, ease: "back.out(2.5)" })
            .from(step.querySelector("[data-mbadge]"), { scale: 0.6, autoAlpha: 0, duration: 0.5, ease: "back.out(2)" }, 0.05)
            .from(step.querySelectorAll("[data-mcopy]"), { y: 16, autoAlpha: 0, duration: 0.55, stagger: 0.06 }, 0.1);
        });
        gsap.from("[data-mend]", { y: 16, autoAlpha: 0, duration: 0.6, ease: "power3.out", scrollTrigger: { trigger: "[data-mend]", start: "clamp(top 85%)", once: true } });
      });
    },
    { scope: root },
  );

  const ring = "stroke-[#b9c6d8] [stroke-dasharray:4_5]";
  return (
    <section ref={root} id="process" className="relative isolate overflow-hidden bg-paper px-[clamp(20px,4.17vw,72px)] py-[clamp(72px,7vw,120px)]">
      {/* Subtle background image; edges fade into the paper so it blends with the sections around it */}
      <div data-bg aria-hidden className="absolute inset-0 -z-10 opacity-45 [mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_82%,transparent)]">
        <Image src="/media/process-bg.jpg" alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <header className="flex flex-col items-center text-center">
        <p data-eyebrow className="text-sm font-medium uppercase tracking-[0.06em] text-ink/55">
          (04)&nbsp;&nbsp;How we work
        </p>
        <h2 data-reveal className="invisible mt-4 text-[clamp(38px,8vw,48px)] font-semibold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[clamp(42px,5.5vw,56px)] lg:text-[clamp(48px,3.7vw,64px)]">
          Our work <span className="text-brand">process.</span>
        </h2>
        <p data-reveal className="invisible mt-5 max-w-[46ch] text-base leading-snug text-ink/65 sm:text-lg">
          From first call to compounding growth, in six clear steps.
        </p>
      </header>

      {/* Desktop: the path diagram. Everything scales with the container (cqw), so it keeps the design's proportions. */}
      <div data-diagram className="@container relative mx-auto mt-[clamp(40px,4vw,64px)] hidden w-full max-w-[1240px] lg:block" style={{ aspectRatio: `${W} / ${H}` }}>
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
          <path data-path d={PATH} className="fill-none stroke-brand" strokeWidth={2.5} strokeLinecap="round" />
          <circle data-comet cx={60} cy={25} r={5} className="fill-brand opacity-0 [filter:drop-shadow(0_0_6px_rgba(24,76,160,0.9))]" />
          <g data-start>
            <circle cx={60} cy={25} r={11} className="fill-white stroke-brand" strokeWidth={2.5} />
            <circle cx={60} cy={25} r={4} className="fill-brand" />
          </g>
          {STEPS.map((s, i) => (
            <g key={s.n}>
              <g data-node={i}>
                <circle cx={s.node[0]} cy={s.node[1]} r={11} className="fill-white stroke-brand" strokeWidth={2.5} />
                <circle cx={s.node[0]} cy={s.node[1]} r={4} className="fill-brand" />
              </g>
              <g data-badge={i}>
                {s.n === "05" && <circle cx={s.badge[0]} cy={s.badge[1]} r={46} className={`fill-none ${ring} animate-[spin_24s_linear_infinite] [transform-box:fill-box] [transform-origin:center]`} />}
                <circle cx={s.badge[0]} cy={s.badge[1]} r={26} className={`fill-[#eef2f8] ${ring}`} />
                <text x={s.badge[0]} y={s.badge[1]} dy="0.35em" textAnchor="middle" className="fill-ink/70 text-[12px] font-medium">{s.n}</text>
              </g>
            </g>
          ))}
          {[["A/B TEST", 741], ["LEARN", 861]].map(([label, x]) => (
            <g key={label} data-extra>
              <circle cx={x} cy={440} r={44} className={`fill-none ${ring} animate-[spin_30s_linear_infinite] [transform-box:fill-box] [transform-origin:center]`} />
              <text x={x} y={440} dy="0.35em" textAnchor="middle" className="fill-ink/60 text-[9.5px] font-medium tracking-[0.06em]">{label}</text>
            </g>
          ))}
        </svg>

        <div data-extra className="absolute" style={pct([431, 412])}>
          <p className="text-[0.85cqw] font-medium uppercase leading-[1.6] tracking-[0.06em] text-ink/60">Audit — Strategy — Create —<br />Launch — Optimise — Scale</p>
          <p className="mt-1 text-[1.6cqw] font-medium tracking-[-0.02em] text-zing">Work flow</p>
        </div>

        {STEPS.map((s, i) => (
          <div key={s.n} data-step={i} className={`absolute w-[21%] ${s.align === "right" ? "-translate-x-full text-right" : ""}`} style={pct(s.text)}>
            <h3 className="text-[1.85cqw] font-medium leading-tight tracking-[-0.02em] text-ink">{s.title}</h3>
            <p className="mt-2 text-[max(13px,1.15cqw)] leading-[1.55] text-ink/60">{s.body}</p>
          </div>
        ))}
      </div>

      {/* Phone / tablet: the same path concept, vertical — start node, blue line, ring nodes, dashed number badges */}
      <div data-mlist className="relative mx-auto mt-12 max-w-[560px] lg:hidden">
        <div className="relative pb-8">
          <span data-mseg aria-hidden className="absolute left-[11px] top-[12px] bottom-[-14px] w-[2.5px] -translate-x-1/2 rounded-full bg-brand" />
          <span data-mstart aria-hidden className="relative grid size-6 -translate-x-[1px] place-items-center rounded-full border-[2.5px] border-brand bg-white">
          <span className="size-2 rounded-full bg-brand" />
          </span>
        </div>
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.n} data-mstep className="relative pb-10 pl-12 pr-14">
              {i < STEPS.length - 1 && <span data-mseg aria-hidden className="absolute left-[11px] top-[14px] bottom-[-14px] w-[2.5px] -translate-x-1/2 rounded-full bg-brand" />}
              <span data-mnode aria-hidden className="absolute left-0 top-0.5 grid size-6 -translate-x-[1px] place-items-center rounded-full border-[2.5px] border-brand bg-white">
                <span className="size-2 rounded-full bg-brand" />
              </span>
              <span data-mbadge className="absolute right-0 top-[-6px] grid size-11 place-items-center rounded-full border border-dashed border-[#b9c6d8] bg-[#eef2f8] text-[13px] font-medium text-ink/70">
                {s.n}
              </span>
              <h3 data-mcopy className="text-xl font-medium leading-tight tracking-[-0.02em] text-ink">{s.title}</h3>
              <p data-mcopy className="mt-2 text-[15px] leading-relaxed text-ink/60">{s.body}</p>
            </li>
          ))}
        </ol>
        <div data-mend className="pl-12">
          <p className="text-[11px] font-medium uppercase leading-[1.6] tracking-[0.06em] text-ink/60">Audit — Strategy — Create —<br />Launch — Optimise — Scale</p>
          <p className="mt-1 text-lg font-medium tracking-[-0.02em] text-zing">Work flow</p>
        </div>
      </div>
      <div className="mt-[clamp(40px,4vw,64px)] flex justify-center">
        <CtaLink href="#contact">Start with a discovery call</CtaLink>
      </div>
    </section>
  );
}
