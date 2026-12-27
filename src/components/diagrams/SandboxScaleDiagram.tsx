"use client";

import { motion } from "framer-motion";
import { usePortfolioScroll } from "@/components/providers/SmoothScrollProvider";

export function SandboxScaleDiagram() {
  const { prefersReducedMotion } = usePortfolioScroll();

  return (
    <svg
      viewBox="0 0 460 220"
      className="h-full w-full"
      role="img"
      aria-label="Conceptual illustration of isolated agent sandboxing and scale-to-zero lifecycle"
    >
      {/* Isolation boundary box */}
      <rect
        x="114"
        y="24"
        width="232"
        height="152"
        fill="#141414"
        stroke="#F2F0EC"
        strokeOpacity="0.45"
        strokeDasharray="6 4"
      />
      <text
        x="230"
        y="42"
        textAnchor="middle"
        fill="#F2F0EC"
        fillOpacity="0.7"
        fontSize="8.5"
        fontFamily="monospace"
        letterSpacing="1.4"
      >
        ISOLATED SANDBOX BOUNDARY
      </text>

      {/* Incoming Request */}
      <rect
        x="16"
        y="80"
        width="74"
        height="40"
        fill="#141414"
        stroke="#F2F0EC"
        strokeOpacity="0.5"
      />
      <text
        x="53"
        y="98"
        textAnchor="middle"
        fill="#F2F0EC"
        fontSize="8.5"
        fontFamily="monospace"
      >
        TASK
      </text>
      <text
        x="53"
        y="110"
        textAnchor="middle"
        fill="#F2F0EC"
        fillOpacity="0.65"
        fontSize="8"
        fontFamily="monospace"
      >
        BURST
      </text>
      <line
        x1="90"
        y1="100"
        x2="114"
        y2="100"
        stroke="#F2F0EC"
        strokeOpacity="0.5"
      />

      {/* Three ephemeral containers inside sandbox */}
      {[0, 1, 2].map((idx) => {
        const cx = 132 + idx * 68;
        return (
          <g key={idx}>
            {prefersReducedMotion ? (
              <rect
                x={cx}
                y="64"
                width="58"
                height="72"
                fill="#181818"
                stroke="#F2F0EC"
                strokeOpacity={idx === 0 ? 0.85 : 0.25}
              />
            ) : (
              <motion.rect
                x={cx}
                y="64"
                width="58"
                height="72"
                fill="#181818"
                stroke="#F2F0EC"
                animate={{
                  opacity: [0.18, 1, 1, 0.14],
                  scaleY: [0.7, 1, 1, 0.55],
                }}
                style={{ originX: `${cx + 29}px`, originY: "136px" }}
                transition={{
                  duration: 4.2,
                  delay: idx * 0.22,
                  times: [0, 0.25, 0.65, 1],
                  repeat: Infinity,
                }}
              />
            )}
            <text
              x={cx + 29}
              y="97"
              textAnchor="middle"
              fill="#F2F0EC"
              fontSize="8.5"
              fontFamily="monospace"
            >
              POD_0{idx + 1}
            </text>
            <text
              x={cx + 29}
              y="112"
              textAnchor="middle"
              fill="#F2F0EC"
              fillOpacity="0.55"
              fontSize="7.5"
              fontFamily="monospace"
            >
              DOCKER
            </text>
          </g>
        );
      })}

      {/* Durable Checkpoint */}
      <line
        x1="346"
        y1="100"
        x2="368"
        y2="100"
        stroke="#F2F0EC"
        strokeOpacity="0.5"
      />
      <rect
        x="368"
        y="74"
        width="76"
        height="52"
        fill="#141414"
        stroke="#F2F0EC"
        strokeOpacity="0.6"
      />
      <text
        x="406"
        y="97"
        textAnchor="middle"
        fill="#F2F0EC"
        fontSize="8.5"
        fontFamily="monospace"
      >
        DURABLE
      </text>
      <text
        x="406"
        y="110"
        textAnchor="middle"
        fill="#F2F0EC"
        fillOpacity="0.65"
        fontSize="8"
        fontFamily="monospace"
      >
        STATE
      </text>

      {/* Bottom scale-to-zero status meter */}
      <text
        x="230"
        y="198"
        textAnchor="middle"
        fill="#F2F0EC"
        fillOpacity="0.72"
        fontSize="9"
        fontFamily="monospace"
        letterSpacing="1.2"
      >
        IDLE DRAIN → SCALE TO ZERO (0 ACTIVE CONTAINERS)
      </text>
    </svg>
  );
}
