"use client";

import { motion } from "framer-motion";
import { usePortfolioScroll } from "@/components/providers/SmoothScrollProvider";

export function InframeProofDiagram() {
  const { prefersReducedMotion } = usePortfolioScroll();

  const leaves = [
    { x: 24, label: "⊢ acl_safe" },
    { x: 128, label: "⊢ net_iso" },
    { x: 238, label: "⊢ fs_bound" },
    { x: 342, label: "⊢ uid_map" },
  ];

  return (
    <svg
      viewBox="0 0 460 220"
      className="h-full w-full"
      role="img"
      aria-label="Conceptual deductive proof tree illustration for inframe formal verification"
    >
      {/* Leaf nodes (bottom level) */}
      {leaves.map((leaf, i) => (
        <g key={leaf.label}>
          {prefersReducedMotion ? (
            <rect
              x={leaf.x}
              y="162"
              width="92"
              height="32"
              fill="#141414"
              stroke="#F2F0EC"
              strokeOpacity="0.6"
            />
          ) : (
            <motion.rect
              x={leaf.x}
              y="162"
              width="92"
              height="32"
              fill="#141414"
              stroke="#F2F0EC"
              animate={{ strokeOpacity: [0.25, 0.95, 0.35] }}
              transition={{
                duration: 3.2,
                delay: i * 0.15,
                repeat: Infinity,
              }}
            />
          )}
          <text
            x={leaf.x + 46}
            y="181"
            textAnchor="middle"
            fill="#F2F0EC"
            fontSize="9"
            fontFamily="monospace"
          >
            {leaf.label}
          </text>
        </g>
      ))}

      {/* Inference connectors leaf -> mid */}
      <path
        d="M 70 162 L 70 144 L 174 144 L 174 162 M 122 144 L 122 126"
        stroke="#F2F0EC"
        strokeOpacity="0.4"
        fill="none"
      />
      <path
        d="M 284 162 L 284 144 L 388 144 L 388 162 M 336 144 L 336 126"
        stroke="#F2F0EC"
        strokeOpacity="0.4"
        fill="none"
      />

      {/* Mid lemmas */}
      {[
        { x: 64, label: "⊢ net_policy : Valid" },
        { x: 278, label: "⊢ host_spec : Valid" },
      ].map((mid, i) => (
        <g key={mid.label}>
          {prefersReducedMotion ? (
            <rect
              x={mid.x}
              y="94"
              width="116"
              height="32"
              fill="#181818"
              stroke="#F2F0EC"
              strokeOpacity="0.7"
            />
          ) : (
            <motion.rect
              x={mid.x}
              y="94"
              width="116"
              height="32"
              fill="#181818"
              stroke="#F2F0EC"
              animate={{ strokeOpacity: [0.3, 1, 0.35] }}
              transition={{
                duration: 3.2,
                delay: 0.9 + i * 0.2,
                repeat: Infinity,
              }}
            />
          )}
          <text
            x={mid.x + 58}
            y="113"
            textAnchor="middle"
            fill="#F2F0EC"
            fontSize="8.8"
            fontFamily="monospace"
          >
            {mid.label}
          </text>
        </g>
      ))}

      {/* Inference connector mid -> root */}
      <path
        d="M 122 94 L 122 72 L 336 72 L 336 94 M 230 72 L 230 56"
        stroke="#F2F0EC"
        strokeOpacity="0.55"
        fill="none"
      />

      {/* Root verified theorem */}
      {prefersReducedMotion ? (
        <rect
          x="130"
          y="18"
          width="200"
          height="38"
          fill="#F2F0EC"
        />
      ) : (
        <motion.rect
          x="130"
          y="18"
          width="200"
          height="38"
          stroke="#F2F0EC"
          animate={{
            fill: ["#141414", "#F2F0EC", "#141414"],
          }}
          transition={{ duration: 3.2, delay: 1.4, repeat: Infinity }}
        />
      )}
      {prefersReducedMotion ? (
        <text
          x="230"
          y="40"
          textAnchor="middle"
          fill="#111111"
          fontSize="10"
          fontFamily="monospace"
          fontWeight="700"
        >
          ⊢ infra_graph : VERIFIED
        </text>
      ) : (
        <motion.text
          x="230"
          y="40"
          textAnchor="middle"
          fontSize="10"
          fontFamily="monospace"
          fontWeight="700"
          animate={{ fill: ["#F2F0EC", "#111111", "#F2F0EC"] }}
          transition={{ duration: 3.2, delay: 1.4, repeat: Infinity }}
        >
          ⊢ infra_graph : VERIFIED
        </motion.text>
      )}
    </svg>
  );
}
