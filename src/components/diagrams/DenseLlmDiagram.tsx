"use client";

import { motion } from "framer-motion";
import { usePortfolioScroll } from "@/components/providers/SmoothScrollProvider";

export function DenseLlmDiagram() {
  const { prefersReducedMotion } = usePortfolioScroll();

  const curvePath =
    "M 56 34 C 86 38, 102 92, 148 118 C 194 144, 250 156, 310 163 C 356 168, 392 170, 424 171";

  return (
    <svg
      viewBox="0 0 460 220"
      className="h-full w-full"
      role="img"
      aria-label="Conceptual training loss curve illustration for 1B Dense LLM, not real results"
    >
      {/* Grid */}
      {[50, 90, 130, 170].map((y) => (
        <line
          key={y}
          x1="52"
          y1={y}
          x2="430"
          y2={y}
          stroke="#F2F0EC"
          strokeOpacity="0.08"
          strokeDasharray="3 4"
        />
      ))}
      {[120, 200, 280, 360].map((x) => (
        <line
          key={x}
          x1={x}
          y1="26"
          x2={x}
          y2="184"
          stroke="#F2F0EC"
          strokeOpacity="0.08"
          strokeDasharray="3 4"
        />
      ))}

      {/* Axes */}
      <line
        x1="52"
        y1="24"
        x2="52"
        y2="184"
        stroke="#F2F0EC"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      <line
        x1="52"
        y1="184"
        x2="432"
        y2="184"
        stroke="#F2F0EC"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />

      {/* Conceptual axis labels (no fabricated numbers) */}
      <text
        x="24"
        y="108"
        textAnchor="middle"
        transform="rotate(-90 24 108)"
        fill="#F2F0EC"
        fillOpacity="0.6"
        fontSize="8.5"
        fontFamily="monospace"
        letterSpacing="1.4"
      >
        CONCEPTUAL LOSS
      </text>
      <text
        x="242"
        y="206"
        textAnchor="middle"
        fill="#F2F0EC"
        fillOpacity="0.6"
        fontSize="8.5"
        fontFamily="monospace"
        letterSpacing="1.4"
      >
        PRETRAINING PROGRESSION · 25B TOKENS · MIXED PRECISION
      </text>

      {/* Ghost baseline curve */}
      <path
        d={curvePath}
        fill="none"
        stroke="#F2F0EC"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      />

      {/* Animated drawing curve */}
      {prefersReducedMotion ? (
        <path
          d={curvePath}
          fill="none"
          stroke="#F2F0EC"
          strokeWidth="2"
        />
      ) : (
        <motion.path
          d={curvePath}
          fill="none"
          stroke="#F2F0EC"
          strokeWidth="2"
          initial={{ pathLength: 0.05 }}
          animate={{ pathLength: [0.05, 1, 1] }}
          transition={{
            duration: 3.8,
            times: [0, 0.78, 1],
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}

      {/* Hardware badge */}
      <rect
        x="266"
        y="30"
        width="158"
        height="34"
        fill="#141414"
        stroke="#F2F0EC"
        strokeOpacity="0.35"
      />
      <text
        x="345"
        y="45"
        textAnchor="middle"
        fill="#F2F0EC"
        fontSize="8.5"
        fontFamily="monospace"
      >
        1× M4 MAX MAC STUDIO
      </text>
      <text
        x="345"
        y="57"
        textAnchor="middle"
        fill="#F2F0EC"
        fillOpacity="0.62"
        fontSize="8"
        fontFamily="monospace"
      >
        MLX · FROM SCRATCH
      </text>

      {/* Moving point indicator */}
      {!prefersReducedMotion && (
        <motion.circle
          r="3.8"
          fill="#F2F0EC"
          animate={{
            cx: [56, 102, 148, 220, 310, 424],
            cy: [34, 88, 118, 147, 163, 171],
            opacity: [1, 1, 1, 1, 1, 0.3],
          }}
          transition={{
            duration: 3.8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}
    </svg>
  );
}
