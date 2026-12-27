"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IDENTITY, SOCIAL_LINKS } from "@/data/portfolio";
import { usePortfolioScroll } from "@/components/providers/SmoothScrollProvider";
import { HeroCanvasLoader } from "./HeroCanvasLoader";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { tr, useLanguage } from "@/components/providers/LanguageProvider";

export function HeroSection() {
  const { prefersReducedMotion } = usePortfolioScroll();
  const { language } = useLanguage();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [assembled, setAssembled] = useState(false);

  const handleAssembled = useCallback(() => {
    setAssembled(true);
  }, []);

  // Guarantee headline settles cleanly even if fonts/device throttle delays WebGL callback
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAssembled(true);
    }, 1900);
    return () => window.clearTimeout(timer);
  }, []);

  const showSolidHeadline = prefersReducedMotion || assembled;

  return (
    <section
      id="hero"
      aria-label="Introduction"
      className="relative flex min-h-[100svh] flex-col justify-between border-b border-[var(--line)] bg-arch-grid pt-20"
    >
      <HeroCanvasLoader
        onAssembled={handleAssembled}
        titleBoundsRef={titleRef}
      />

      {/* Top architectural status bar */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pt-4 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
          <span className="flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 bg-[#F2F0EC]" />
            SYS.00 // {tr("PORTFOLIO NODE", language)}
          </span>
          <span>{tr(IDENTITY.roleLine, language)}</span>
          <span className="hidden sm:inline">{IDENTITY.institution}</span>
        </div>
      </div>

      {/* Center Display Stage */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center px-5 py-12 text-center sm:px-8 lg:px-12">
        <h1
          ref={titleRef}
          className="font-display select-none text-[clamp(3.15rem,10.8vw,9.75rem)] font-bold uppercase leading-[0.88] tracking-[-0.045em] transition-all duration-700"
          style={{
            color: showSolidHeadline
              ? "#F2F0EC"
              : "rgba(242, 240, 236, 0.55)",
            WebkitTextStroke: showSolidHeadline
              ? "0px transparent"
              : "1px rgba(242, 240, 236, 0.65)",
          }}
        >
          <span className="block">{IDENTITY.firstName}</span>
          <span className="block">{IDENTITY.lastName}</span>
        </h1>

        <div className="mt-8 flex w-full max-w-[1440px] flex-wrap justify-center gap-3">
          {SOCIAL_LINKS.map((link) => (
            <MagneticButton
              key={link.id}
              as="a"
              href={link.href}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noopener noreferrer" : undefined}
              aria-label={tr(link.label, language)}
              data-cursor="OPEN"
              className="flex h-20 w-20 flex-col items-center justify-center gap-2 border border-[#F2F0EC] bg-[#111111] text-[#F2F0EC] transition-colors hover:bg-[#F2F0EC] hover:text-[#111111]"
            >
              <span aria-hidden="true" className="font-display text-xl font-bold tracking-tight">
                {link.id === "linkedin" ? "in" : link.id === "github" ? "GH" : "@"}
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.08em]">
                {tr(link.label, language)}
              </span>
            </MagneticButton>
          ))}
        </div>

      </div>

    </section>
  );
}
