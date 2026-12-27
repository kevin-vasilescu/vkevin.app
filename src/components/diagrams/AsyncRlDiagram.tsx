"use client";

import { motion } from "framer-motion";
import { usePortfolioScroll } from "@/components/providers/SmoothScrollProvider";

export function AsyncRlDiagram() {
  const { prefersReducedMotion } = usePortfolioScroll();

  return (
    <svg
      viewBox="0 0 460 220"
      className="h-full w-full"
      role="img"
      aria-label="Conceptual illustration of asynchronous reinforcement learning agents and mixed-hardware workers"
    >
      {/* Subtle schematic grid */}
      <defs>
        <pattern
          id="rl-grid"
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 20 0 L 0 0 0 20"
            fill="none"
            stroke="#F2F0EC"
            strokeOpacity="0.06"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="460" height="220" fill="url(#rl-grid)" />

      {/* Connection paths: Agents -> Replay Queue */}
      <path
        d="M 108 42 L 176 92"
        stroke="#F2F0EC"
        strokeOpacity="0.28"
        strokeWidth="1.2"
        strokeDasharray="4 4"
        fill="none"
      />
      <path
        d="M 108 110 L 176 110"
        stroke="#F2F0EC"
        strokeOpacity="0.28"
        strokeWidth="1.2"
        strokeDasharray="4 4"
        fill="none"
      />
      <path
        d="M 108 178 L 176 128"
        stroke="#F2F0EC"
        strokeOpacity="0.28"
        strokeWidth="1.2"
        strokeDasharray="4 4"
        fill="none"
      />

      {/* Queue -> Mixed Workers */}
      <path
        d="M 278 96 L 340 66"
        stroke="#F2F0EC"
        strokeOpacity="0.35"
        strokeWidth="1.2"
        fill="none"
      />
      <path
        d="M 278 124 L 340 154"
        stroke="#F2F0EC"
        strokeOpacity="0.35"
        strokeWidth="1.2"
        fill="none"
      />

      {/* Weight sync feedback loop */}
      <path
        d="M 390 38 L 390 16 L 62 16 L 62 24"
        stroke="#F2F0EC"
        strokeOpacity="0.22"
        strokeWidth="1"
        strokeDasharray="3 3"
        fill="none"
      />
      <text
        x="226"
        y="12"
        textAnchor="middle"
        fill="#F2F0EC"
        fillOpacity="0.55"
        fontSize="8"
        fontFamily="monospace"
        letterSpacing="1.5"
      >
        ASYNC POLICY WEIGHT SYNC
      </text>

      {/* Left Rollout Agents */}
      {[
        { y: 24, label: "AGENT_01" },
        { y: 92, label: "AGENT_02" },
        { y: 160, label: "AGENT_03" },
      ].map((agent, idx) => (
        <g key={agent.label}>
          <rect
            x="18"
            y={agent.y}
            width="90"
            height="36"
            fill="#141414"
            stroke="#F2F0EC"
            strokeOpacity="0.48"
            strokeWidth="1"
          />
          <text
            x="63"
            y={agent.y + 21}
            textAnchor="middle"
            fill="#F2F0EC"
            fontSize="9.5"
            fontFamily="monospace"
          >
            {agent.label}
          </text>
          {!prefersReducedMotion && (
            <motion.circle
              r="3"
              fill="#F2F0EC"
              initial={{ cx: 108, cy: agent.y + 18, opacity: 0 }}
              animate={{
                cx: [108, 176],
                cy: [agent.y + 18, idx === 0 ? 92 : idx === 1 ? 110 : 128],
                opacity: [0, 1, 1, 0],
              }}
              transition={{
                duration: 1.8,
                delay: idx * 0.55,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          )}
        </g>
      ))}

      {/* Center Trajectory Buffer */}
      <rect
        x="176"
        y="74"
        width="102"
        height="72"
        fill="#191919"
        stroke="#F2F0EC"
        strokeOpacity="0.78"
        strokeWidth="1.2"
      />
      <text
        x="227"
        y="102"
        textAnchor="middle"
        fill="#F2F0EC"
        fontSize="9.5"
        fontFamily="monospace"
        fontWeight="600"
      >
        ROLLOUT
      </text>
      <text
        x="227"
        y="116"
        textAnchor="middle"
        fill="#F2F0EC"
        fillOpacity="0.75"
        fontSize="9"
        fontFamily="monospace"
      >
        QUEUE
      </text>
      <rect
        x="194"
        y="126"
        width="66"
        height="6"
        fill="none"
        stroke="#F2F0EC"
        strokeOpacity="0.35"
      />
      {!prefersReducedMotion ? (
        <motion.rect
          x="195"
          y="127"
          height="4"
          fill="#F2F0EC"
          animate={{ width: [12, 62, 24] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : (
        <rect x="195" y="127" width="42" height="4" fill="#F2F0EC" />
      )}

      {/* Right Mixed-Hardware Workers */}
      {[
        { y: 38, title: "WORKER_A", sub: "GPU NODE" },
        { y: 126, title: "WORKER_B", sub: "RUST / CPU" },
      ].map((worker, idx) => (
        <g key={worker.title}>
          <rect
            x="340"
            y={worker.y}
            width="102"
            height="56"
            fill="#141414"
            stroke="#F2F0EC"
            strokeOpacity="0.6"
            strokeWidth="1"
          />
          <text
            x="391"
            y={worker.y + 24}
            textAnchor="middle"
            fill="#F2F0EC"
            fontSize="9.5"
            fontFamily="monospace"
          >
            {worker.title}
          </text>
          <text
            x="391"
            y={worker.y + 40}
            textAnchor="middle"
            fill="#F2F0EC"
            fillOpacity="0.6"
            fontSize="8.5"
            fontFamily="monospace"
          >
            {worker.sub}
          </text>
          {!prefersReducedMotion && (
            <motion.circle
              r="3"
              fill="#F2F0EC"
              initial={{ cx: 278, cy: idx === 0 ? 96 : 124, opacity: 0 }}
              animate={{
                cx: [278, 340],
                cy: [idx === 0 ? 96 : 124, worker.y + 28],
                opacity: [0, 1, 1, 0],
              }}
              transition={{
                duration: 1.5,
                delay: 0.4 + idx * 0.7,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          )}
        </g>
      ))}

      {/* Sync pulse along top return arc */}
      {!prefersReducedMotion && (
        <motion.circle
          r="2.8"
          fill="#F2F0EC"
          animate={{
            cx: [390, 390, 62, 62],
            cy: [38, 16, 16, 24],
            opacity: [0, 1, 1, 0],
          }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
        />
      )}
    </svg>
  );
}
