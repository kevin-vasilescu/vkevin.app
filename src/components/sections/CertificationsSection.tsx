"use client";

import { useState } from "react";
import { CERTIFICATIONS, IDENTITY, type CertificationItem } from "@/data/portfolio";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { tr, useLanguage } from "@/components/providers/LanguageProvider";
import { usePortfolioScroll } from "@/components/providers/SmoothScrollProvider";

function CertGlyph({ id }: { id: string }) {
  if (id.includes("python")) {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="32" height="32" stroke="#F2F0EC" strokeOpacity="0.35" />
        <path d="M14 14L9 20L14 26M26 14L31 20L26 26M22 12L18 28" stroke="#F2F0EC" strokeWidth="1.4" />
      </svg>
    );
  }
  if (id.includes("ai-engineer")) {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9" fill="none" aria-hidden="true">
        <circle cx="11" cy="20" r="2.5" stroke="#F2F0EC" />
        <circle cx="29" cy="12" r="2.5" stroke="#F2F0EC" />
        <circle cx="29" cy="28" r="2.5" stroke="#F2F0EC" />
        <line x1="13.5" y1="19" x2="26.5" y2="13" stroke="#F2F0EC" strokeOpacity="0.6" />
        <line x1="13.5" y1="21" x2="26.5" y2="27" stroke="#F2F0EC" strokeOpacity="0.6" />
        <line x1="29" y1="14.5" x2="29" y2="25.5" stroke="#F2F0EC" strokeOpacity="0.4" />
      </svg>
    );
  }
  if (id.includes("data-scientist")) {
    return (
      <svg viewBox="0 0 40 40" className="h-9 w-9" fill="none" aria-hidden="true">
        <path d="M7 31H33M10 31V9" stroke="#F2F0EC" strokeOpacity="0.45" />
        <path d="M12 26L18 20L23 23L31 12" stroke="#F2F0EC" strokeWidth="1.5" />
        <circle cx="31" cy="12" r="2.2" fill="#F2F0EC" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9" fill="none" aria-hidden="true">
      <path d="M8 30C12 14 28 26 32 10" stroke="#F2F0EC" strokeWidth="1.5" />
      <rect x="6" y="28" width="4" height="4" fill="#F2F0EC" />
      <rect x="30" y="8" width="4" height="4" fill="#F2F0EC" />
      <line x1="8" y1="12" x2="32" y2="12" stroke="#F2F0EC" strokeOpacity="0.35" strokeDasharray="2 2" />
    </svg>
  );
}

function FlipCard({ cert }: { cert: CertificationItem }) {
  const { language } = useLanguage();
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="flip-perspective h-[320px] w-full">
      <button
        type="button"
        onClick={() => setFlipped((prev) => !prev)}
        aria-pressed={flipped}
        data-flipped={flipped ? "true" : "false"}
        data-cursor="FLIP"
        className="flip-card-trigger block h-full w-full text-left focus-visible:outline-offset-4"
      >
        <div className="flip-inner">
          {/* Front Face */}
          <div
            aria-hidden={flipped}
            className="flip-face flex flex-col justify-between border border-[var(--line-strong)] bg-[#141414] p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                {cert.issuer} {"//"} {cert.year}
              </span>
              <CertGlyph id={cert.id} />
            </div>

            <div>
              <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-soft)]">
                {tr(cert.trackLabel, language)}
              </p>
              <h3 className="font-display text-2xl font-bold leading-tight tracking-[-0.02em] text-[#F2F0EC]">
                {tr(cert.title, language)}
              </h3>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--line)] pt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ink-soft)]">
              <span>{tr("Hover or tap to flip", language)}</span>
              <span aria-hidden="true">↻</span>
            </div>
          </div>

          {/* Back Face (Inverted High-Contrast Monochrome) */}
          <div
            aria-hidden={!flipped}
            className="flip-face flip-face-back flex flex-col justify-between border border-[#F2F0EC] bg-[#F2F0EC] p-6 text-[#111111]"
          >
            <div className="flex items-center justify-between border-b border-[#111111]/20 pb-3 font-mono text-[11px] font-medium uppercase tracking-[0.16em]">
              <span>
                {cert.issuer} · {cert.year}
              </span>
              <span>VERIFIED ENTRY</span>
            </div>

            <ul className="space-y-2.5 text-sm leading-snug text-[#111111]">
              {cert.backFocus.map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <span aria-hidden="true" className="mt-1 font-mono text-xs">
                    ▪
                  </span>
                  <span>{tr(line, language)}</span>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between border-t border-[#111111]/25 pt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#111111]">
              <span>{tr(cert.title, language)}</span>
              <span aria-hidden="true">↺</span>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}

export function CertificationsSection() {
  const { scrollToSection } = usePortfolioScroll();
  const { language } = useLanguage();

  return (
    <section
      id="certifications"
      aria-labelledby="certifications-heading"
      className="relative border-b border-[var(--line)] bg-[#111111] py-24 sm:py-32"
    >
      <span id="certifications-heading" className="sr-only">
        Certifications
      </span>

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <SectionHeader
          index="04"
          eyebrow="CREDENTIALS // VERIFIED"
          title="Certifications"
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {CERTIFICATIONS.map((cert) => (
            <FlipCard key={cert.id} cert={cert} />
          ))}
        </div>

        <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-8 font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-soft)]">
          <span>© 2026 {IDENTITY.name}</span>
          <button
            type="button"
            onClick={() => scrollToSection("hero")}
            data-cursor="TOP"
            className="border border-[var(--line)] px-3.5 py-2 text-[#F2F0EC] transition-colors hover:bg-[#F2F0EC] hover:text-[#111111]"
          >
            {tr("Back to top ↑", language)}
          </button>
        </footer>
      </div>
    </section>
  );
}
