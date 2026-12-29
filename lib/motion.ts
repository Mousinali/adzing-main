import gsap from "gsap";

// Reduced motion (OS "reduce motion" / Windows "animation effects off"): no movement,
// just a gentle fade per block so the page doesn't look broken or static.
export function softFade(section: Element) {
  return gsap.from(section.children, {
    autoAlpha: 0,
    duration: 0.8,
    stagger: 0.12,
    ease: "power1.out",
    scrollTrigger: { trigger: section, start: "clamp(top 75%)", once: true },
  });
}

// Section CTAs rise in when they reach the viewport. yPercent (not y) so it doesn't fight the magnetic x/y.
export function ctaIn(scope: Element) {
  scope.querySelectorAll("[data-cta-in]").forEach((el) =>
    gsap.from(el, { yPercent: 60, autoAlpha: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "clamp(top 92%)", once: true } }),
  );
}
