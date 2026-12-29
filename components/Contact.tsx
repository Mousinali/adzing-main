"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { softFade } from "@/lib/motion";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const ENTER = "clamp(top 60%)";
const SERVICES = ["Branding", "Brand film", "Motion", "Digital campaigns"];
const BUDGETS = ["Under ₹50K", "₹50K – ₹1L", "₹1L – ₹2L", "₹2L+"];
// shortcut: phone is the placeholder from the design; it isn't a tap-to-call link until it's a real number.
const PHONE = "+91 98XXX XXXXX";
const EMAIL = "hello@adzing.in";
const POINTS = ["Brand identity that people remember", "Films and motion made to be noticed", "Digital campaigns built to perform"];

const field =
  "h-12 w-full rounded-xl bg-ice px-4 text-[15px] text-ink outline-none ring-brand/40 transition placeholder:text-ink/45 focus:bg-white focus:ring-2";
const chip =
  "flex h-11 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-line px-4 text-sm font-medium text-ink transition peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40 hover:border-brand/50";

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const [sent, setSent] = useState(false);

  useGSAP(
    () => {
      const el = root.current!;
      const reveal = el.querySelectorAll("[data-reveal]"); // explicit: SplitText ignores the useGSAP scope
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(reveal, { visibility: "visible" });
        softFade(el.querySelector("[data-grid]")!);
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Inner parallax: the photo (taller than the section) slides inside its frame as you scroll.
        gsap.fromTo("[data-cbg]", { yPercent: -16 }, { yPercent: 16, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "clamp(bottom top)", scrub: 0.6 } });

        const head = { trigger: el, start: ENTER, once: true };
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
        gsap.from("[data-point]", { x: -20, autoAlpha: 0, duration: 0.7, stagger: 0.1, delay: 0.5, ease: "power3.out", scrollTrigger: head });

        // Form card rises, then its rows fill in top to bottom.
        gsap.timeline({ scrollTrigger: { trigger: "[data-form]", start: ENTER, once: true }, defaults: { ease: "power3.out" } })
          .from("[data-form]", { y: 80, autoAlpha: 0, duration: 1.1, ease: "expo.out" })
          .from("[data-row]", { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.07 }, 0.3);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="contact" className="relative isolate overflow-hidden bg-navy px-[clamp(20px,4.17vw,72px)] py-[clamp(88px,8.5vw,148px)] text-white">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div data-cbg className="absolute inset-x-0 -inset-y-[25%]">
          <Image src="/media/contact-bg.jpg" alt="" fill sizes="100vw" className="object-cover" />
        </div>
        {/* Brand-blue overlay; darker on the left so the heading always reads */}
        <div className="absolute inset-0 bg-[#0e2a63]/45 mix-blend-multiply" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,20,48,0.6),rgba(8,20,48,0.2)_60%,rgba(8,20,48,0.05))]" />
      </div>

      <div data-grid className="mx-auto grid max-w-[1440px] items-center gap-14 lg:grid-cols-[1fr_minmax(0,640px)] lg:gap-[clamp(40px,5vw,96px)]">
        <div>
          <p data-eyebrow className="inline-flex rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.08em] text-white/85">
            (06)&nbsp;&nbsp;Let&rsquo;s talk
          </p>
          <h2 data-reveal className="invisible mt-6 max-w-[16ch] text-[clamp(34px,8.5vw,44px)] font-semibold leading-[1.05] tracking-[-0.04em] sm:text-[clamp(40px,5vw,52px)] lg:text-[clamp(40px,3.25vw,56px)]">
            Let&rsquo;s make your brand <span className="text-[#b9d1ff]">known at first sight.</span>
          </h2>
          <p data-reveal className="invisible mt-6 max-w-[46ch] text-base leading-relaxed text-white/75 sm:text-lg">
            Tell us what you&rsquo;re building. We&rsquo;ll come back with a clear plan for your brand, film and campaigns.
          </p>
          <ul className="mt-8 space-y-3">
            {POINTS.map((p) => (
              <li key={p} data-point className="flex items-center gap-3 text-[15px] text-white/90 sm:text-base">
                <span aria-hidden className="text-lg leading-none">✓</span>
                {p}
              </li>
            ))}
          </ul>
          <dl data-point className="mt-10 flex flex-wrap gap-x-12 gap-y-5">
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-white/60">Call</dt>
              <dd className="mt-1.5 text-lg font-medium">
                {/X/.test(PHONE) ? PHONE : <a href={`tel:${PHONE.replace(/\s/g, "")}`} className="hover:underline">{PHONE}</a>}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-white/60">Email</dt>
              <dd className="mt-1.5 text-lg font-medium">
                <a href={`mailto:${EMAIL}`} className="hover:underline">{EMAIL}</a>
              </dd>
            </div>
          </dl>
        </div>

        <form
          data-form
          className="rounded-[28px] bg-white p-6 text-ink shadow-[0_40px_80px_rgba(4,10,30,0.3)] sm:p-10"
          onSubmit={(e) => {
            e.preventDefault();
            // shortcut: not sent anywhere yet. Wire to an API route / email service before launch.
            setSent(true);
          }}
        >
          {sent ? (
            <div className="grid min-h-[420px] place-items-center text-center" role="status">
              <div>
                <p className="text-[28px] font-semibold tracking-[-0.03em]">Thanks, we&rsquo;ve got it.</p>
                <p className="mt-2 text-ink/60">We&rsquo;ll be in touch soon.</p>
              </div>
            </div>
          ) : (
            <>
              <div data-row>
                <h3 className="text-[clamp(24px,2vw,30px)] font-semibold tracking-[-0.03em]">Start a project</h3>
                <p className="mt-1.5 text-sm text-ink/60">A few details and we&rsquo;ll take it from here.</p>
              </div>

              <div data-row className="mt-6 grid gap-3 sm:grid-cols-2">
                <input required name="name" autoComplete="name" placeholder="Full name" aria-label="Full name" className={field} />
                <div className="relative">
                  <span aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[15px] text-ink/60">+91</span>
                  <input required name="phone" type="tel" inputMode="numeric" pattern="[0-9 ]{10,12}" autoComplete="tel-national" placeholder="Phone" aria-label="Phone number" className={`${field} pl-12`} />
                </div>
              </div>
              <div data-row className="mt-3">
                <input required name="email" type="email" autoComplete="email" placeholder="Work email" aria-label="Work email" className={field} />
              </div>
              <div data-row className="mt-3">
                <input name="website" type="url" placeholder="Brand or company website" aria-label="Brand or company website" className={field} />
              </div>

              <fieldset data-row className="mt-6">
                <legend className="text-xs font-medium uppercase tracking-[0.08em] text-ink/55">What do you need?</legend>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {SERVICES.map((s) => (
                    <label key={s} className="relative">
                      <input type="checkbox" name="services" value={s} defaultChecked={s === "Branding"} className="peer sr-only" />
                      <span className={chip}>{s}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset data-row className="mt-5">
                <legend className="text-xs font-medium uppercase tracking-[0.08em] text-ink/55">Monthly budget</legend>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {BUDGETS.map((b, i) => (
                    <label key={b} className="relative">
                      <input type="radio" name="budget" value={b} defaultChecked={i === 1} className="peer sr-only" />
                      <span className={`${chip} px-2 text-[13px]`}>{b}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div data-row className="mt-5">
                <textarea name="message" rows={3} placeholder="Tell us about your project" aria-label="Tell us about your project" className={`${field} h-auto resize-none py-3`} />
              </div>

              <div data-row className="mt-5">
                <button data-magnetic type="submit" className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-zing text-base font-medium text-white transition-colors hover:bg-[#d24e1b]">
                  <span data-magnetic-label className="flex items-center gap-3">
                    Send my brief
                    <span aria-hidden className="grid size-8 place-items-center rounded-full bg-white text-zing">↗</span>
                  </span>
                </button>
                <p className="mt-3 text-center text-xs text-ink/50">No spam. Your details stay with us.</p>
              </div>
            </>
          )}
        </form>
      </div>
    </section>
  );
}
