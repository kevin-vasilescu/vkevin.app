"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import { usePortfolioScroll } from "@/components/providers/SmoothScrollProvider";

export function CustomCursor() {
  const { prefersReducedMotion } = usePortfolioScroll();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [cursorMode, setCursorMode] = useState<{
    active: boolean;
    badge: string;
  }>({ active: false, badge: "" });
  const [isPressed, setIsPressed] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, { stiffness: 320, damping: 28, mass: 0.4 });
  const ringY = useSpring(mouseY, { stiffness: 320, damping: 28, mass: 0.4 });

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const sync = () => setEnabled(mq.matches && !prefersReducedMotion);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove("custom-cursor-active");
      return;
    }

    document.body.classList.add("custom-cursor-active");

    const lastPos = { x: -100, y: -100 };

    const updateTargetUnderPoint = (x: number, y: number) => {
      const el = document.elementFromPoint(x, y) as HTMLElement | null;
      const customTarget = el?.closest<HTMLElement>("[data-cursor]");
      const interactive = el?.closest<HTMLElement>("a, button");
      if (customTarget) {
        setCursorMode({
          active: true,
          badge: customTarget.getAttribute("data-cursor") ?? "",
        });
      } else if (interactive) {
        setCursorMode({ active: true, badge: "" });
      } else {
        setCursorMode({ active: false, badge: "" });
      }
    };

    const onMove = (e: PointerEvent) => {
      lastPos.x = e.clientX;
      lastPos.y = e.clientY;
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);
      updateTargetUnderPoint(e.clientX, e.clientY);
    };

    const onScroll = () => {
      if (lastPos.x >= 0 && lastPos.y >= 0) {
        updateTargetUnderPoint(lastPos.x, lastPos.y);
      }
    };

    const onLeave = () => setVisible(false);
    const onDown = () => setIsPressed(true);
    const onUp = () => setIsPressed(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);

    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled || !visible) return null;

  const hasBadge = cursorMode.badge.length > 0;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[150]"
      aria-hidden="true"
    >
      {/* Precision center dot */}
      <motion.div
        style={{ x: mouseX, y: mouseY }}
        className="fixed left-0 top-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F2F0EC] mix-blend-difference"
      />

      {/* Outer hollow ring + subtle corner badge that never covers target text */}
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          width: cursorMode.active ? 40 : 28,
          height: cursorMode.active ? 40 : 28,
          scale: isPressed ? 0.84 : 1,
          borderColor: cursorMode.active
            ? "rgba(242, 240, 236, 0.92)"
            : "rgba(242, 240, 236, 0.45)",
        }}
        transition={{ duration: 0.16 }}
        className="fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border mix-blend-difference"
      >
        {hasBadge && (
          <span className="absolute left-full top-1/2 ml-2 -translate-y-1/2 border border-[var(--line-strong)] bg-[#111111] px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-[#F2F0EC]">
            {cursorMode.badge}
          </span>
        )}
      </motion.div>
    </div>
  );
}
