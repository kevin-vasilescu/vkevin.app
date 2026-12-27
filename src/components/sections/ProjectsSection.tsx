"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import { PROJECTS, type ProjectItem } from "@/data/portfolio";
import { usePortfolioScroll } from "@/components/providers/SmoothScrollProvider";
import { AsyncRlDiagram } from "@/components/diagrams/AsyncRlDiagram";
import { DenseLlmDiagram } from "@/components/diagrams/DenseLlmDiagram";
import { InframeProofDiagram } from "@/components/diagrams/InframeProofDiagram";
import { SandboxScaleDiagram } from "@/components/diagrams/SandboxScaleDiagram";
import { tr, useLanguage } from "@/components/providers/LanguageProvider";

function renderDiagram(kind: ProjectItem["diagramKind"]) {
  switch (kind) {
    case "agents-workers":
      return <AsyncRlDiagram />;
    case "loss-curve":
      return <DenseLlmDiagram />;
    case "proof-tree":
      return <InframeProofDiagram />;
    case "scale-to-zero":
      return <SandboxScaleDiagram />;
  }
}

interface TiltCardProps {
  project: ProjectItem;
  tiltEnabled: boolean;
}

function ProjectTiltCard({ project, tiltEnabled }: TiltCardProps) {
  const { language } = useLanguage();
  const cardRef = useRef<HTMLElement>(null);
  const [transform, setTransform] = useState(
    "perspective(1200px) rotateX(0deg) rotateY(0deg)",
  );
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50, active: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!tiltEnabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 9;
    const rotateX = (0.5 - py) * 7;

    setTransform(
      `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`,
    );
    setGlowPos({ x: px * 100, y: py * 100, active: true });
  };

  const handlePointerLeave = () => {
    setTransform("perspective(1200px) rotateX(0deg) rotateY(0deg)");
    setGlowPos((prev) => ({ ...prev, active: false }));
  };

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      data-cursor="TILT"
      style={{
        transform: tiltEnabled ? transform : undefined,
        transition: glowPos.active
          ? "transform 90ms ease-out"
          : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className="relative flex h-full w-full flex-col justify-between border border-[var(--line-strong)] bg-[#141414] p-6 sm:p-8"
    >
      {/* Subtle monochrome specular sheen */}
      {tiltEnabled && glowPos.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            background: `radial-gradient(420px circle at ${glowPos.x}% ${glowPos.y}%, rgba(242, 240, 236, 0.35), transparent 65%)`,
          }}
        />
      )}

      {/* Corner crosshairs */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-2.5 font-mono text-xs text-[var(--ink-soft)]"
      >
        +
      </span>

      <div className="relative z-10">
        {/* Top Row */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-4 font-mono text-xs uppercase tracking-[0.14em]">
          <span className="text-[#F2F0EC]">{tr("PROJECT", language)} {"//"} {project.index}</span>
        </div>

        {/* Title & Description */}
        <h3 className="font-display text-2xl font-bold uppercase tracking-[-0.025em] text-[#F2F0EC] sm:text-3xl">
          {tr(project.title, language)}
        </h3>
        <p className="mt-3 min-h-[3rem] text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
          {tr(project.description, language)}
        </p>

        {/* Animated Diagram Stage */}
        <div className="mt-6 border border-[var(--line)] bg-[#111111] p-3">
          {project.diagramLabel && (
            <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-soft)]">
              <span>{tr(project.diagramLabel, language)}</span>
            </div>
          )}
          <div className="aspect-[460/220] w-full overflow-hidden">
            {renderDiagram(project.diagramKind)}
          </div>
          {project.diagramCaption && (
            <p className="mt-2 border-t border-[var(--line)] pt-2 font-mono text-[10px] leading-snug text-[var(--ink-soft)]">
              {tr(project.diagramCaption, language)}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Stack Tags */}
      <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
        <ul className="flex flex-wrap gap-2" aria-label="Technologies used">
          {project.stack.map((tech) => (
            <li
              key={tech}
              className="border border-[var(--line-strong)] bg-[#111111] px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F2F0EC]"
            >
              {tech}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function ProjectsSection() {
  const { language } = useLanguage();
  const { prefersReducedMotion, scrollToY } = usePortfolioScroll();
  const sectionRef = useRef<HTMLElement>(null);
  const pinContainerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTriggerType | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [finePointer, setFinePointer] = useState(false);
  const [diagramsInView, setDiagramsInView] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const sync = () => setFinePointer(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Gate infinite SVG diagram animations to when the Projects section is near/in viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        setDiagramsInView(entries.some((e) => e.isIntersecting));
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !pinContainerRef.current || !trackRef.current) {
      triggerRef.current = null;
      return;
    }

    let cancelled = false;
    let revertFn: (() => void) | undefined;

    const setupHorizontal = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled || !pinContainerRef.current || !trackRef.current) return;
      gsap.registerPlugin(ScrollTrigger);

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const container = pinContainerRef.current;
        const track = trackRef.current;
        if (!container || !track) return;

        const getDistance = () =>
          Math.max(0, track.scrollWidth - container.clientWidth);

        const tween = gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: () => `+=${Math.max(getDistance(), 900)}`,
            pin: true,
            scrub: 0.75,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              const idx = Math.min(
                PROJECTS.length - 1,
                Math.round(self.progress * (PROJECTS.length - 1)),
              );
              setActiveIndex(idx);
            },
          },
        });

        triggerRef.current = tween.scrollTrigger ?? null;

        return () => {
          triggerRef.current = null;
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      });

      revertFn = () => mm.revert();
    };

    setupHorizontal();

    return () => {
      cancelled = true;
      triggerRef.current = null;
      revertFn?.();
    };
  }, [prefersReducedMotion]);

  const jumpToProject = useCallback(
    (idx: number) => {
      setActiveIndex(idx);
      const st = triggerRef.current;
      if (st) {
        const targetY =
          st.start +
          ((st.end - st.start) * idx) / Math.max(1, PROJECTS.length - 1);
        scrollToY(targetY);
      } else {
        const el = document.getElementById(`project-card-${idx}`);
        el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    },
    [scrollToY],
  );

  const tiltEnabled = finePointer && !prefersReducedMotion;

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-labelledby="projects-heading"
      className="relative border-b border-[var(--line)] bg-[#111111]"
    >
      <span id="projects-heading" className="sr-only">
        Selected Engineering Projects
      </span>

      <div
        ref={pinContainerRef}
        className="mx-auto flex min-h-[100svh] max-w-[1440px] flex-col justify-center overflow-hidden px-5 py-20 sm:px-8 lg:px-12"
      >
        <div className="mb-8 flex flex-col justify-between gap-6 border-b border-[var(--line)] pb-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.18em] text-[var(--ink-muted)]">
              <span className="border border-[var(--line-strong)] px-2 py-0.5 text-[#F2F0EC]">
                02
              </span>
              <span>{tr("SYSTEMS // ARCHITECTURE & ML", language)}</span>
            </div>
            <h2 className="font-display text-[clamp(2.35rem,5.5vw,4.75rem)] font-bold uppercase leading-[0.94] tracking-[-0.035em] text-[#F2F0EC]">
              {tr("SELECTED SYSTEMS", language)}
            </h2>
          </div>

          {/* Desktop Index & Jump Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 font-mono text-xs uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              0{activeIndex + 1} / 0{PROJECTS.length}
            </span>
            {PROJECTS.map((proj, idx) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => jumpToProject(idx)}
                aria-label={`${proj.index} — Jump to ${tr(proj.title, language)}`}
                title={tr(proj.title, language)}
                className={`border px-3 py-1.5 font-mono text-xs uppercase tracking-[0.14em] transition-colors ${
                  activeIndex === idx
                    ? "border-[#F2F0EC] bg-[#F2F0EC] text-[#111111]"
                    : "border-[var(--line)] bg-[#141414] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[#F2F0EC]"
                }`}
              >
                {proj.index}
              </button>
            ))}
          </div>
        </div>

        {/* Horizontal track on desktop (when reduced motion off); clean stack on mobile */}
        <MotionConfig reducedMotion={diagramsInView ? "user" : "always"}>
          <div
            ref={trackRef}
            className={`flex gap-6 ${
              prefersReducedMotion
                ? "grid grid-cols-1 md:grid-cols-2"
                : "flex-col lg:flex-row lg:flex-nowrap"
            }`}
          >
            {PROJECTS.map((project, idx) => (
              <div
                key={project.id}
                id={`project-card-${idx}`}
                className={
                  prefersReducedMotion
                    ? "w-full"
                    : "w-full shrink-0 lg:w-[min(48vw,640px)]"
                }
              >
                <ProjectTiltCard project={project} tiltEnabled={tiltEnabled} />
              </div>
            ))}
          </div>
        </MotionConfig>

      </div>
    </section>
  );
}
