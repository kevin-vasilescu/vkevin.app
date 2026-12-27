"use client";

import { useEffect, useState } from "react";
import { NAV_ITEMS } from "@/data/portfolio";
import { usePortfolioScroll } from "@/components/providers/SmoothScrollProvider";
import { tr, useLanguage, type Language } from "@/components/providers/LanguageProvider";

export function Navbar() {
  const { scrollToSection } = usePortfolioScroll();
  const { language, setLanguage } = useLanguage();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const updateProgress = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  const handleNavClick = (id: string) => {
    setMenuOpen(false);
    scrollToSection(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[var(--line)] bg-[#111111]/95">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick("hero");
          }}
          data-cursor="HOME"
          className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#F2F0EC] transition-opacity hover:opacity-75"
        >
          KV // WELCOME
        </a>

        {/* Desktop links */}
        <nav aria-label={tr("Primary navigation", language)} className="hidden items-center gap-6 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(item.id);
              }}
              data-cursor="JUMP"
              className="group flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)] transition-colors hover:text-[#F2F0EC]"
            >
              <span className="text-[var(--ink-soft)] group-hover:text-[#F2F0EC]">
                {item.index}
              </span>
              <span>{tr(item.label, language)}</span>
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1" role="group" aria-label={tr("Choose language", language)}>
            {([
              ["ro", "🇷🇴", "Română"],
              ["da", "🇩🇰", "Dansk"],
              ["en", "🇬🇧", "English"],
            ] as const).map(([code, flag, label]) => (
              <button
                key={code}
                type="button"
                onClick={() => setLanguage(code as Language)}
                aria-label={`Switch language to ${label}`}
                aria-pressed={language === code}
                className={`px-1.5 py-1 text-lg leading-none transition-opacity ${language === code ? "opacity-100" : "opacity-55 hover:opacity-100"}`}
              >
                {flag}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={tr(menuOpen ? "Close navigation menu" : "Open navigation menu", language)}
            className="border border-[var(--line-strong)] px-3 py-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#F2F0EC] transition-colors hover:bg-[#F2F0EC] hover:text-[#111111] md:hidden"
          >
            {tr(menuOpen ? "Close" : "Menu", language)}
          </button>
        </div>
      </div>

      {/* Scroll progress hairline */}
      <div
        aria-hidden="true"
        className="h-[1px] w-full origin-left bg-[#F2F0EC]"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-[var(--line)] bg-[#111111] px-5 py-4 md:hidden"
        >
          <ul className="flex flex-col divide-y divide-[var(--line)]">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className="flex items-center justify-between py-3.5 font-mono text-xs uppercase tracking-[0.16em] text-[#F2F0EC]"
                >
                  <span>
                    {item.index} {"//"} {tr(item.label, language)}
                  </span>
                  <span aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
