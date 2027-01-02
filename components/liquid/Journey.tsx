"use client";
/**
 * Sunrise → Moon Lake journey (GSAP ScrollTrigger, scrubbed).
 * Locked palette only: warm ivory ground (60) → lake teal depth (30);
 * marigold stays buttons-only, so sun/moon discs are ivory/teal.
 * Also installs global button hover/press/success feedback.
 */
import { useEffect, useRef } from "react";

export default function Journey() {
  const sunRef = useRef<HTMLDivElement>(null);
  const moonRef = useRef<HTMLDivElement>(null);
  const lakeRef = useRef<HTMLDivElement>(null);
  const duskRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.journey = "0.00";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Button success feedback: any button/link activation flashes a
       teal success ring + data-success for 900ms (hover/press in CSS). */
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("button, a[href]");
      if (!el || el.hasAttribute("disabled")) return;
      el.dataset.success = "true";
      window.setTimeout(() => { delete el.dataset.success; }, 900);
    };
    document.addEventListener("click", onClick, true);
    if (reduce) return () => document.removeEventListener("click", onClick, true);

    let ctx: { revert: () => void } | undefined;
    let cancelled = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"), import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.6,
            onUpdate: (self) => { root.dataset.journey = self.progress.toFixed(2); },
          },
        });
        /* Ink journey: teal-deep text on ivory sunrise → ivory text on teal moon lake */
        tl.to(root, {
          "--ink": "#F7EFDC", "--muted": "rgba(247,239,220,0.78)",
          "--accent-text": "#F7EFDC", "--hairline": "rgba(247,239,220,0.22)",
          "--surface": "rgba(247,239,220,0.08)", duration: 0.34,
        }, 0.42)
          .to(duskRef.current, { opacity: 1, duration: 0.78 }, 0.08)
          .to(sunRef.current, { y: "46vh", x: "-18vw", opacity: 0, duration: 0.55 }, 0)
          .fromTo(moonRef.current, { y: "30vh", opacity: 0 }, { y: "0vh", opacity: 1, duration: 0.5 }, 0.5)
          .to(lakeRef.current, { opacity: 1, duration: 0.6 }, 0.4);
      });
    })().catch(() => { /* static sunrise remains */ });
    return () => {
      cancelled = true;
      document.removeEventListener("click", onClick, true);
      ctx?.revert();
      root.style.removeProperty("--ink");
      root.style.removeProperty("--muted");
      root.style.removeProperty("--accent-text");
      root.style.removeProperty("--hairline");
      root.style.removeProperty("--surface");
    };
  }, []);

  return (
    <div aria-hidden data-testid="journey-backdrop" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Sunrise: warm ivory with teal light (not plain white) */}
      <div className="absolute inset-0" style={{
        background:
          "radial-gradient(90% 60% at 78% -10%, rgba(23,128,111,0.20), transparent 60%)," +
          "radial-gradient(70% 50% at 8% 18%, rgba(247,239,220,0.55), transparent 55%)," +
          "linear-gradient(180deg, #FFF8E8 0%, #F7EFDC 46%, #EFE3C4 100%)",
      }} />
      {/* Dusk → moon lake teal depth */}
      <div ref={duskRef} data-testid="journey-dusk" className="absolute inset-0 opacity-0" style={{
        background:
          "radial-gradient(80% 55% at 82% 0%, rgba(23,128,111,0.45), transparent 62%)," +
          "linear-gradient(180deg, #0E5A52 0%, #07332F 58%, #052622 100%)",
      }} />
      {/* Ivory sun (marigold is buttons-only) */}
      <div ref={sunRef} data-testid="journey-sun" className="absolute right-[12%] top-[9%] h-24 w-24 rounded-full"
        style={{ background: "radial-gradient(circle at 38% 34%, #FFF8E8, #F7EFDC 58%, rgba(247,239,220,0) 72%)",
          boxShadow: "0 0 96px 40px rgba(247,239,220,0.75), 0 0 160px 72px rgba(23,128,111,0.18)" }} />
      {/* Ivory moon */}
      <div ref={moonRef} data-testid="journey-moon" className="absolute right-[14%] top-[10%] h-16 w-16 rounded-full opacity-0"
        style={{ background: "radial-gradient(circle at 36% 32%, #FFF8E8, #F7EFDC 62%, #EFE3C4)",
          boxShadow: "0 0 64px 24px rgba(247,239,220,0.35)" }} />
      {/* Lake reflection lines */}
      <div ref={lakeRef} className="absolute inset-x-0 bottom-0 h-[32vh] opacity-0" style={{
        background:
          "repeating-linear-gradient(180deg, rgba(247,239,220,0.08) 0 2px, transparent 2px 18px)," +
          "linear-gradient(180deg, transparent, rgba(23,128,111,0.35))",
        maskImage: "linear-gradient(180deg, transparent, black 40%)",
        WebkitMaskImage: "linear-gradient(180deg, transparent, black 40%)",
      }} />
      {/* Grain/texture so ivory never reads cheap flat white */}
      <div className="absolute inset-0 opacity-[0.35] mix-blend-multiply" style={{
        backgroundImage: "radial-gradient(rgba(14,90,82,0.10) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }} />
    </div>
  );
}
