"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePortfolioScroll } from "@/components/providers/SmoothScrollProvider";

interface TextMaskProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function TextMask({ children, className = "", delay = 0 }: TextMaskProps) {
  const { prefersReducedMotion } = usePortfolioScroll();
  const containerRef = useRef<HTMLSpanElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || revealed) return;
    const el = containerRef.current;
    if (!el) return;

    const checkImmediate = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96 && rect.bottom > -80) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    if (checkImmediate()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "140px 0px 140px 0px" },
    );

    observer.observe(el);
    window.addEventListener("scroll", checkImmediate, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", checkImmediate);
    };
  }, [prefersReducedMotion, revealed]);

  if (prefersReducedMotion) {
    return <span className={`block ${className}`}>{children}</span>;
  }

  return (
    <span ref={containerRef} className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: "100%", opacity: 0.2 }}
        animate={revealed ? { y: "0%", opacity: 1 } : { y: "100%", opacity: 0.2 }}
        transition={{
          duration: 0.65,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}
