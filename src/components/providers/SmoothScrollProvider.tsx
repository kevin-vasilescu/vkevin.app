"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type Lenis from "lenis";
import { MotionConfig } from "framer-motion";

interface ScrollContextValue {
  prefersReducedMotion: boolean;
  scrollToSection: (targetId: string) => void;
  scrollToY: (y: number) => void;
}

const ScrollContext = createContext<ScrollContextValue>({
  prefersReducedMotion: false,
  scrollToSection: () => {},
  scrollToY: () => {},
});

export function usePortfolioScroll() {
  return useContext(ScrollContext);
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    syncPreference();
    mediaQuery.addEventListener("change", syncPreference);
    return () => mediaQuery.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    const initSmoothScroll = async () => {
      const [{ default: LenisCtor }, gsapMod, stMod] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;

      const gsap = gsapMod.default;
      const ScrollTrigger = stMod.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);

      const lenis = new LenisCtor({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5,
      });

      lenisRef.current = lenis;

      const handleLenisScroll = () => {
        ScrollTrigger.update();
      };
      lenis.on("scroll", handleLenisScroll);

      const tick = (time: number) => {
        lenis.raf(time * 1000);
      };

      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      cleanup = () => {
        lenis.off("scroll", handleLenisScroll);
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef.current = null;
      };
    };

    const timer = window.setTimeout(initSmoothScroll, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, [prefersReducedMotion]);

  const scrollToSection = useCallback(
    (targetId: string) => {
      const element = document.getElementById(targetId);
      if (!element) return;

      if (lenisRef.current && !prefersReducedMotion) {
        lenisRef.current.scrollTo(element, { offset: -64 });
      } else {
        element.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    },
    [prefersReducedMotion],
  );

  const scrollToY = useCallback(
    (y: number) => {
      if (lenisRef.current && !prefersReducedMotion) {
        lenisRef.current.scrollTo(y);
      } else {
        window.scrollTo({
          top: y,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    },
    [prefersReducedMotion],
  );

  return (
    <MotionConfig reducedMotion="user">
      <ScrollContext.Provider
        value={{ prefersReducedMotion, scrollToSection, scrollToY }}
      >
        {children}
      </ScrollContext.Provider>
    </MotionConfig>
  );
}
