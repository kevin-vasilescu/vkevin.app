"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import {
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { usePortfolioScroll } from "@/components/providers/SmoothScrollProvider";

type AnchorProps = {
  as: "a";
  children: ReactNode;
  strength?: number;
  className?: string;
} & AnchorHTMLAttributes<HTMLAnchorElement>;

type ButtonProps = {
  as?: "button";
  children: ReactNode;
  strength?: number;
  className?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>;

type MagneticButtonProps = AnchorProps | ButtonProps;

export function MagneticButton(props: MagneticButtonProps) {
  const { prefersReducedMotion } = usePortfolioScroll();
  const [finePointer, setFinePointer] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 18, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 260, damping: 18, mass: 0.5 });

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const strength = props.strength ?? 0.3;
  const active = finePointer && !prefersReducedMotion;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!active || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(dx * strength);
    rawY.set(dy * strength);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  if (props.as === "a") {
    const {
      as: _as,
      strength: _s,
      className = "",
      children,
      ...rest
    } = props;
    void _as;
    void _s;
    return (
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="inline-block max-w-full"
      >
        <motion.div
          className="max-w-full"
          style={active ? { x, y } : undefined}
        >
          <a className={className} {...rest}>
            {children}
          </a>
        </motion.div>
      </div>
    );
  }

  const {
    as: _as,
    strength: _s,
    className = "",
    children,
    ...rest
  } = props;
  void _as;
  void _s;
  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="inline-block max-w-full"
    >
      <motion.div
        className="max-w-full"
        style={active ? { x, y } : undefined}
      >
        <button className={className} {...rest}>
          {children}
        </button>
      </motion.div>
    </div>
  );
}
