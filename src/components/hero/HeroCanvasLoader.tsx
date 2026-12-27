"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { usePortfolioScroll } from "@/components/providers/SmoothScrollProvider";

const LazyHeroScene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => null,
});

interface HeroCanvasLoaderProps {
  onAssembled: () => void;
  titleBoundsRef: React.RefObject<HTMLHeadingElement | null>;
}

function StaticNetworkFallback() {
  return (
    <svg
      className="h-full w-full opacity-30"
      viewBox="0 0 1200 720"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="#F2F0EC" strokeOpacity="0.22" strokeWidth="1">
        <line x1="140" y1="120" x2="360" y2="210" />
        <line x1="360" y1="210" x2="590" y2="110" />
        <line x1="590" y1="110" x2="880" y2="180" />
        <line x1="880" y1="180" x2="1060" y2="105" />
        <line x1="360" y1="210" x2="430" y2="480" />
        <line x1="430" y1="480" x2="770" y2="530" />
        <line x1="770" y1="530" x2="880" y2="180" />
        <line x1="210" y1="540" x2="430" y2="480" />
        <line x1="880" y1="180" x2="1010" y2="490" />
        <line x1="770" y1="530" x2="1010" y2="490" />
      </g>
      {[
        [140, 120],
        [360, 210],
        [590, 110],
        [880, 180],
        [1060, 105],
        [430, 480],
        [770, 530],
        [210, 540],
        [1010, 490],
      ].map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r="3"
          fill="#F2F0EC"
          fillOpacity="0.65"
        />
      ))}
    </svg>
  );
}

export function HeroCanvasLoader({
  onAssembled,
  titleBoundsRef,
}: HeroCanvasLoaderProps) {
  const { prefersReducedMotion } = usePortfolioScroll();
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [sceneConfig, setSceneConfig] = useState<{
    ready: boolean;
    webgl: boolean;
    isMobile: boolean;
  }>({ ready: false, webgl: false, isMobile: false });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.01 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const checkViewport = () => {
      setSceneConfig((prev) => ({
        ...prev,
        isMobile: window.innerWidth < 768,
      }));
    };

    const mountScene = () => {
      let webglSupported = false;
      try {
        const probe = document.createElement("canvas");
        const gl =
          probe.getContext("webgl2") ||
          probe.getContext("webgl") ||
          probe.getContext("experimental-webgl");
        webglSupported = Boolean(gl);
      } catch {
        webglSupported = false;
      }

      setSceneConfig({
        ready: true,
        webgl: webglSupported,
        isMobile: window.innerWidth < 768,
      });
    };

    let idleId: number | null = null;
    let timerId: number | null = null;

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(mountScene, { timeout: 600 });
    } else {
      timerId = window.setTimeout(mountScene, 300);
    }

    window.addEventListener("resize", checkViewport);

    return () => {
      if (idleId !== null && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) window.clearTimeout(timerId);
      window.removeEventListener("resize", checkViewport);
    };
  }, []);

  if (prefersReducedMotion || (sceneConfig.ready && !sceneConfig.webgl)) {
    return (
      <div
        ref={containerRef}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <StaticNetworkFallback />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {!sceneConfig.ready && <StaticNetworkFallback />}
      {sceneConfig.ready && sceneConfig.webgl && (
        <LazyHeroScene
          isMobile={sceneConfig.isMobile}
          active={inView}
          onAssembled={onAssembled}
          titleBoundsRef={titleBoundsRef}
        />
      )}
    </div>
  );
}
