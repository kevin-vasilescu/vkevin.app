"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SKILL_CATEGORIES } from "@/data/portfolio";
import { usePortfolioScroll } from "@/components/providers/SmoothScrollProvider";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { tr, useLanguage } from "@/components/providers/LanguageProvider";

interface ConstellationNode {
  id: string;
  label: string;
  categoryId: string;
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface ClusterAnchor {
  id: string;
  name: string;
  shortCode: string;
  x: number;
  y: number;
}

const DESKTOP_CENTERS: Array<[number, number]> = [
  [0.18, 0.27],
  [0.5, 0.25],
  [0.82, 0.27],
  [0.19, 0.74],
  [0.5, 0.76],
  [0.81, 0.74],
];

const MOBILE_CENTERS: Array<[number, number]> = [
  [0.49, 0.11],
  [0.51, 0.27],
  [0.49, 0.43],
  [0.51, 0.59],
  [0.49, 0.75],
  [0.51, 0.91],
];

function computeLayout(width: number, height: number): {
  nodes: ConstellationNode[];
  anchors: ClusterAnchor[];
} {
  const isNarrow = width < 720;
  const centers = isNarrow ? MOBILE_CENTERS : DESKTOP_CENTERS;
  const orbitRadiusX = isNarrow
    ? Math.max(104, width * 0.3)
    : Math.max(76, Math.min(118, width * 0.092));
  const orbitRadiusY = isNarrow
    ? 60
    : Math.max(66, Math.min(98, height * 0.145));

  const anchors: ClusterAnchor[] = [];
  const nodes: ConstellationNode[] = [];

  SKILL_CATEGORIES.forEach((cat, catIdx) => {
    const [cxNorm, cyNorm] = centers[catIdx];
    const cx = cxNorm * width;
    const cy = cyNorm * height;

    anchors.push({
      id: cat.id,
      name: cat.name,
      shortCode: cat.shortCode,
      x: cx,
      y: cy,
    });

    const count = cat.skills.length;
    cat.skills.forEach((skill, idx) => {
      const angle = (idx / count) * Math.PI * 2 - Math.PI / 2 + catIdx * 0.35;
      const rx = orbitRadiusX * (idx % 2 === 0 ? 1 : 0.78);
      const ry = orbitRadiusY * (idx % 2 === 0 ? 0.92 : 1.05);
      const nx = Math.max(58, Math.min(width - 58, cx + Math.cos(angle) * rx));
      const ny = Math.max(32, Math.min(height - 32, cy + Math.sin(angle) * ry));

      nodes.push({
        id: `${cat.id}-${skill}`,
        label: skill,
        categoryId: cat.id,
        homeX: nx,
        homeY: ny,
        x: nx,
        y: ny,
        vx: 0,
        vy: 0,
      });
    });
  });

  return { nodes, anchors };
}

export function SkillsConstellation() {
  const { language } = useLanguage();
  const { prefersReducedMotion } = usePortfolioScroll();
  const stageRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<ConstellationNode[]>([]);
  const anchorsRef = useRef<ClusterAnchor[]>([]);
  const draggingIdRef = useRef<string | null>(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);

  const [size, setSize] = useState({ width: 1120, height: 640 });
  const [renderNodes, setRenderNodes] = useState<ConstellationNode[]>([]);
  const [renderAnchors, setRenderAnchors] = useState<ClusterAnchor[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const rebuildLayout = useCallback((w: number, h: number) => {
    const { nodes, anchors } = computeLayout(w, h);
    nodesRef.current = nodes;
    anchorsRef.current = anchors;
    setRenderNodes(nodes);
    setRenderAnchors(anchors);
  }, []);

  useEffect(() => {
    if (!stageRef.current) return;
    const el = stageRef.current;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.max(300, Math.round(rect.width));
      const h = w < 720 ? 1280 : 620;
      setSize({ width: w, height: h });
      rebuildLayout(w, h);
    };

    const ro = new ResizeObserver(() => {
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(updateSize, { timeout: 250 });
      } else {
        window.requestAnimationFrame(updateSize);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [rebuildLayout]);

  const startPhysicsLoop = useCallback(() => {
    if (prefersReducedMotion || rafRef.current !== null) return;

    const step = () => {
      const nodes = nodesRef.current;
      let moving = draggingIdRef.current !== null;
      const maxW = size.width - 52;
      const maxH = size.height - 28;

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        if (node.id === draggingIdRef.current) continue;

        const dx = node.homeX - node.x;
        const dy = node.homeY - node.y;
        node.vx += dx * 0.065;
        node.vy += dy * 0.065;

        // Light node-to-node separation so dragged pills push neighbors smoothly
        for (let j = i + 1; j < nodes.length; j++) {
          const other = nodes[j];
          const sx = node.x - other.x;
          const sy = node.y - other.y;
          const dSq = sx * sx + sy * sy;
          const minSep = 54;
          if (dSq > 0.1 && dSq < minSep * minSep) {
            const d = Math.sqrt(dSq);
            const push = ((minSep - d) / minSep) * 0.45;
            const ux = sx / d;
            const uy = sy / d;
            if (node.id !== draggingIdRef.current) {
              node.vx += ux * push;
              node.vy += uy * push;
            }
            if (other.id !== draggingIdRef.current) {
              other.vx -= ux * push;
              other.vy -= uy * push;
            }
          }
        }

        node.vx *= 0.82;
        node.vy *= 0.82;
        node.x = Math.max(52, Math.min(maxW, node.x + node.vx));
        node.y = Math.max(28, Math.min(maxH, node.y + node.vy));

        if (Math.abs(node.vx) > 0.06 || Math.abs(node.vy) > 0.06) {
          moving = true;
        }
      }

      setRenderNodes(nodes.map((n) => ({ ...n })));

      if (moving) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [prefersReducedMotion, size.height, size.width]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    nodeId: string,
  ) => {
    if (!stageRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const stageRect = stageRef.current.getBoundingClientRect();
    const targetNode = nodesRef.current.find((n) => n.id === nodeId);
    if (!targetNode) return;

    draggingIdRef.current = nodeId;
    dragOffsetRef.current = {
      x: e.clientX - stageRect.left - targetNode.x,
      y: e.clientY - stageRect.top - targetNode.y,
    };
    setActiveCategory(targetNode.categoryId);
    startPhysicsLoop();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingIdRef.current || !stageRef.current) return;
    const stageRect = stageRef.current.getBoundingClientRect();
    const node = nodesRef.current.find((n) => n.id === draggingIdRef.current);
    if (!node) return;

    const nextX = e.clientX - stageRect.left - dragOffsetRef.current.x;
    const nextY = e.clientY - stageRect.top - dragOffsetRef.current.y;
    node.x = Math.max(52, Math.min(size.width - 52, nextX));
    node.y = Math.max(28, Math.min(size.height - 28, nextY));
    node.vx = 0;
    node.vy = 0;

    if (prefersReducedMotion) {
      setRenderNodes(nodesRef.current.map((n) => ({ ...n })));
    }
  };

  const handlePointerUp = () => {
    if (!draggingIdRef.current) return;
    draggingIdRef.current = null;
    startPhysicsLoop();
  };

  const handleNodeKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    nodeId: string,
  ) => {
    const step = 18;
    let dx = 0;
    let dy = 0;
    if (e.key === "ArrowLeft") dx = -step;
    if (e.key === "ArrowRight") dx = step;
    if (e.key === "ArrowUp") dy = -step;
    if (e.key === "ArrowDown") dy = step;

    if (dx === 0 && dy === 0) return;
    e.preventDefault();

    const node = nodesRef.current.find((n) => n.id === nodeId);
    if (!node) return;
    node.x = Math.max(52, Math.min(size.width - 52, node.x + dx));
    node.y = Math.max(28, Math.min(size.height - 28, node.y + dy));
    setRenderNodes(nodesRef.current.map((n) => ({ ...n })));
  };

  // Compute SVG constellation edges within each category
  const edges = useMemo(() => {
    const list: Array<{
      key: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      categoryId: string;
    }> = [];

    SKILL_CATEGORIES.forEach((cat) => {
      const catNodes = renderNodes.filter((n) => n.categoryId === cat.id);
      const anchor = renderAnchors.find((a) => a.id === cat.id);
      catNodes.forEach((node, idx) => {
        if (anchor) {
          list.push({
            key: `spoke-${node.id}`,
            x1: anchor.x,
            y1: anchor.y,
            x2: node.x,
            y2: node.y,
            categoryId: cat.id,
          });
        }
        const next = catNodes[(idx + 1) % catNodes.length];
        if (next && next.id !== node.id) {
          list.push({
            key: `ring-${node.id}-${next.id}`,
            x1: node.x,
            y1: node.y,
            x2: next.x,
            y2: next.y,
            categoryId: cat.id,
          });
        }
      });
    });

    return list;
  }, [renderAnchors, renderNodes]);

  const totalSkills = SKILL_CATEGORIES.reduce(
    (sum, cat) => sum + cat.skills.length,
    0,
  );

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative border-b border-[var(--line)] bg-[#111111] py-24 sm:py-32"
    >
      <span id="skills-heading" className="sr-only">
        Technical Skills Constellation
      </span>

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <SectionHeader
          index="03"
          eyebrow="CAPABILITIES // TOOLING MATRIX"
          title="Skills Constellation"
        />

        {/* Controls Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter skill categories"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "all"}
              onClick={() => setActiveCategory("all")}
              className={`border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                activeCategory === "all"
                  ? "border-[#F2F0EC] bg-[#F2F0EC] text-[#111111]"
                  : "border-[var(--line)] bg-[#141414] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[#F2F0EC]"
              }`}
            >
              {tr("All", language)} ({totalSkills})
            </button>

            {SKILL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.id}
                onClick={() =>
                  setActiveCategory((prev) =>
                    prev === cat.id ? "all" : cat.id,
                  )
                }
                className={`border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                  activeCategory === cat.id
                    ? "border-[#F2F0EC] bg-[#F2F0EC] text-[#111111]"
                    : "border-[var(--line)] bg-[#141414] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[#F2F0EC]"
                }`}
              >
                {tr(cat.name, language)}
              </button>
            ))}
          </div>

        </div>

        {/* Interactive Constellation Stage */}
        <div
          ref={stageRef}
          style={{ height: size.height }}
          className="relative w-full overflow-hidden border border-[var(--line-strong)] bg-[#141414] bg-arch-grid select-none"
        >
          {/* SVG Tether Lines & Category Rings */}
          <svg
            width={size.width}
            height={size.height}
            viewBox={`0 0 ${size.width} ${size.height}`}
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            {renderAnchors.map((anchor) => {
              const highlighted =
                activeCategory === "all" || activeCategory === anchor.id;
              return (
                <circle
                  key={`ring-${anchor.id}`}
                  cx={anchor.x}
                  cy={anchor.y}
                  r={size.width < 720 ? 64 : 88}
                  fill="none"
                  stroke="#F2F0EC"
                  strokeOpacity={highlighted ? 0.1 : 0.03}
                  strokeDasharray="3 5"
                />
              );
            })}

            {edges.map((edge) => {
              const highlighted =
                activeCategory === "all" || activeCategory === edge.categoryId;
              return (
                <line
                  key={edge.key}
                  x1={edge.x1}
                  y1={edge.y1}
                  x2={edge.x2}
                  y2={edge.y2}
                  stroke="#F2F0EC"
                  strokeWidth={highlighted ? 1.1 : 0.75}
                  strokeOpacity={
                    activeCategory === edge.categoryId
                      ? 0.45
                      : highlighted
                        ? 0.2
                        : 0.06
                  }
                />
              );
            })}

            {renderAnchors.map((anchor) => {
              const highlighted =
                activeCategory === "all" || activeCategory === anchor.id;
              const isNarrow = size.width < 720;
              const labelText =
                isNarrow && anchor.shortCode !== anchor.name.toUpperCase()
                  ? `${anchor.shortCode} // ${anchor.name.toUpperCase()}`
                  : anchor.name.toUpperCase();
              const badgeWidth = Math.max(64, labelText.length * 6.8 + 16);
              const badgeY = isNarrow ? anchor.y - 104 : anchor.y - 10;
              const textY = badgeY + 13.5;

              return (
                <g key={anchor.id} opacity={highlighted ? 1 : 0.3}>
                  {isNarrow && (
                    <circle
                      cx={anchor.x}
                      cy={anchor.y}
                      r="3"
                      fill="#F2F0EC"
                      fillOpacity="0.6"
                    />
                  )}
                  <rect
                    x={anchor.x - badgeWidth / 2}
                    y={badgeY}
                    width={badgeWidth}
                    height={20}
                    fill="#141414"
                    stroke="#F2F0EC"
                    strokeOpacity={activeCategory === anchor.id ? 0.7 : 0.25}
                  />
                  <text
                    x={anchor.x}
                    y={textY}
                    textAnchor="middle"
                    fill="#F2F0EC"
                    fillOpacity={activeCategory === anchor.id ? 0.98 : 0.78}
                    fontSize="9.5"
                    fontFamily="monospace"
                    letterSpacing="1.2"
                  >
                    {labelText}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Draggable & Keyboard-Focusable Skill Nodes */}
          {renderNodes.map((node) => {
            const cat = SKILL_CATEGORIES.find((c) => c.id === node.categoryId);
            const highlighted =
              activeCategory === "all" || activeCategory === node.categoryId;

            return (
              <button
                key={node.id}
                type="button"
                data-cursor="DRAG"
                aria-label={`${node.label} in ${cat?.name ?? "Skills"} (drag or press arrow keys to reposition)`}
                onPointerDown={(e) => handlePointerDown(e, node.id)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onFocus={() => setActiveCategory(node.categoryId)}
                onKeyDown={(e) => handleNodeKeyDown(e, node.id)}
                style={{
                  transform: `translate3d(${node.x}px, ${node.y}px, 0) translate(-50%, -50%)`,
                  touchAction: "none",
                }}
                className={`absolute left-0 top-0 whitespace-nowrap border px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em] transition-opacity focus-visible:z-20 sm:px-3 sm:py-1.5 sm:text-xs ${
                  highlighted
                    ? "border-[var(--line-strong)] bg-[#111111] text-[#F2F0EC] opacity-100 hover:border-[#F2F0EC] hover:bg-[#F2F0EC] hover:text-[#111111]"
                    : "border-[var(--line)] bg-[#111111]/70 text-[var(--ink-soft)] opacity-35"
                }`}
              >
                {node.label}
              </button>
            );
          })}

          <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--ink-soft)]">
            <span>{tr("Drag any node · Arrow keys move focused node", language)}</span>
            <span>{tr("Grouped by category", language)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
