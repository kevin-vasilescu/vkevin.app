"use client";

import { useEffect, useRef } from "react";
import { IDENTITY } from "@/data/portfolio";
import { usePortfolioScroll } from "@/components/providers/SmoothScrollProvider";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { tr, useLanguage } from "@/components/providers/LanguageProvider";

export function AboutSection() {
  const { prefersReducedMotion } = usePortfolioScroll();
  const { language } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const translatedAbout = tr(IDENTITY.aboutWords, language);
  const words = translatedAbout.split(" ");

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const rm =
      prefersReducedMotion ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (rm) {
      el.querySelectorAll<HTMLElement>(".about-word").forEach((word) => {
        word.style.opacity = "1";
      });
      return;
    }

    let cancelled = false;
    let revertFn: (() => void) | undefined;

    const setup = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled || !sectionRef.current) return;
      gsap.registerPlugin(ScrollTrigger);

      const ctx = gsap.context(() => {
        const wordEls = gsap.utils.toArray<HTMLElement>(".about-word");
        if (wordEls.length === 0) return;

        gsap.fromTo(
          wordEls,
          { opacity: 0.42 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.08,
            scrollTrigger: {
              trigger: el,
              start: "top 72%",
              end: "bottom 65%",
              scrub: 0.55,
            },
          },
        );
      }, sectionRef);

      revertFn = () => ctx.revert();
    };

    setup();

    return () => {
      cancelled = true;
      revertFn?.();
    };
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="relative border-b border-[var(--line)] bg-[#111111] py-24 sm:py-32"
    >
      <span id="about-heading" className="sr-only">
        About Kevin Vasilescu
      </span>

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <SectionHeader
          index="01"
          eyebrow="PROFILE // BACKGROUND"
          title="Systems & Infrastructure"
        />

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Word-by-word scroll-lit statement */}
          <div className="lg:col-span-12">
            <p className="font-display text-[clamp(1.75rem,3.6vw,3.35rem)] font-medium leading-[1.18] tracking-[-0.025em] text-[#F2F0EC]">
              <span className="sr-only">{translatedAbout}</span>
              <span aria-hidden="true">
                {words.map((word, idx) => (
                  <span
                    key={`${word}-${idx}`}
                    className="about-word mr-[0.28em] inline-block"
                  >
                    {word}
                  </span>
                ))}
              </span>
            </p>
          </div>

        </div>
      </div>
    </section>
  );
}
