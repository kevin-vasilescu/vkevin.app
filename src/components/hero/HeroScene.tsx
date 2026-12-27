"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  BufferAttribute,
  type Group,
  type LineSegments,
  MathUtils,
  type Points,
  Vector3,
} from "three";

interface HeroSceneProps {
  isMobile: boolean;
  active?: boolean;
  onAssembled?: () => void;
  titleBoundsRef?: React.RefObject<HTMLHeadingElement | null>;
}

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface NetworkNode {
  base: Vector3;
  pos: Vector3;
  phase: number;
  neighbors: number[];
}

interface PacketState {
  from: number;
  to: number;
  t: number;
  speed: number;
  size: number;
}

interface NetworkSimData {
  nodes: NetworkNode[];
  edges: Array<[number, number]>;
  packets: PacketState[];
  nodePositions: Float32Array;
  linePositions: Float32Array;
  packetPositions: Float32Array;
  packetSizes: Float32Array;
}

interface ParticleSimData {
  count: number;
  origins: Float32Array;
  targets: Float32Array;
  positions: Float32Array;
  alphas: Float32Array;
  delays: Float32Array;
}

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  varying float vAlpha;

  void main() {
    vAlpha = aAlpha;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (340.0 / max(1.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;
    float edge = 1.0 - smoothstep(0.28, 0.5, dist);
    gl_FragColor = vec4(0.949, 0.941, 0.925, edge * vAlpha);
  }
`;

function buildNetworkSimData(isMobile: boolean): NetworkSimData {
  const nodeCount = isMobile ? 20 : 34;
  const packetCount = isMobile ? 12 : 20;
  const rand = seededRandom(4217791);
  const spreadX = isMobile ? 5.2 : 9.4;
  const spreadY = isMobile ? 4.4 : 4.9;
  const nodes: NetworkNode[] = [];

  for (let i = 0; i < nodeCount; i++) {
    const x = (rand() - 0.5) * 2 * spreadX;
    const y = (rand() - 0.5) * 2 * spreadY;
    const z = -1.2 - rand() * 4.5;
    const base = new Vector3(x, y, z);
    nodes.push({
      base,
      pos: base.clone(),
      phase: rand() * Math.PI * 2,
      neighbors: [],
    });
  }

  const edges: Array<[number, number]> = [];
  const seen = new Set<string>();
  const maxDist = isMobile ? 4.4 : 3.9;

  for (let i = 0; i < nodes.length; i++) {
    const dists: Array<{ j: number; d: number }> = [];
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue;
      const d = nodes[i].base.distanceTo(nodes[j].base);
      if (d < maxDist) dists.push({ j, d });
    }
    dists.sort((a, b) => a.d - b.d);
    const connectLimit = isMobile ? 2 : 3;
    for (let k = 0; k < Math.min(connectLimit, dists.length); k++) {
      const j = dists[k].j;
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([i, j]);
      }
      if (!nodes[i].neighbors.includes(j)) {
        nodes[i].neighbors.push(j);
      }
      if (!nodes[j].neighbors.includes(i)) {
        nodes[j].neighbors.push(i);
      }
    }
  }

  const packets: PacketState[] = [];
  const packetPositions = new Float32Array(packetCount * 3);
  const packetSizes = new Float32Array(packetCount);

  for (let i = 0; i < packetCount; i++) {
    if (edges.length === 0) break;
    const pair = edges[Math.floor(rand() * edges.length)];
    const reverse = rand() > 0.5;
    packets.push({
      from: reverse ? pair[1] : pair[0],
      to: reverse ? pair[0] : pair[1],
      t: rand(),
      speed: 0.28 + rand() * 0.42,
      size: 0.14 + rand() * 0.08,
    });
    packetSizes[i] = 0.16;
  }

  const nodePositions = new Float32Array(nodes.length * 3);
  for (let i = 0; i < nodes.length; i++) {
    nodePositions[i * 3] = nodes[i].pos.x;
    nodePositions[i * 3 + 1] = nodes[i].pos.y;
    nodePositions[i * 3 + 2] = nodes[i].pos.z;
  }

  const linePositions = new Float32Array(edges.length * 6);
  for (let e = 0; e < edges.length; e++) {
    const [a, b] = edges[e];
    const idx = e * 6;
    linePositions[idx] = nodes[a].pos.x;
    linePositions[idx + 1] = nodes[a].pos.y;
    linePositions[idx + 2] = nodes[a].pos.z;
    linePositions[idx + 3] = nodes[b].pos.x;
    linePositions[idx + 4] = nodes[b].pos.y;
    linePositions[idx + 5] = nodes[b].pos.z;
  }

  return {
    nodes,
    edges,
    packets,
    nodePositions,
    linePositions,
    packetPositions,
    packetSizes,
  };
}

function NetworkTopology({ isMobile }: { isMobile: boolean }) {
  const { viewport, pointer } = useThree();
  const groupRef = useRef<Group>(null);
  const nodesPointsRef = useRef<Points>(null);
  const linesRef = useRef<LineSegments>(null);
  const packetsPointsRef = useRef<Points>(null);
  const cursorWorldRef = useRef<Vector3 | null>(null);
  const simRef = useRef<NetworkSimData | null>(null);

  useEffect(() => {
    const sim = buildNetworkSimData(isMobile);
    simRef.current = sim;
    cursorWorldRef.current = new Vector3();

    const nodeCount = sim.nodes.length;
    const nodeSizes = new Float32Array(nodeCount).fill(isMobile ? 0.14 : 0.12);
    const nodeAlphas = new Float32Array(nodeCount).fill(0.75);
    const packetAlphas = new Float32Array(sim.packets.length).fill(0.95);

    if (nodesPointsRef.current) {
      const geo = nodesPointsRef.current.geometry;
      geo.setAttribute("position", new BufferAttribute(sim.nodePositions, 3));
      geo.setAttribute("aSize", new BufferAttribute(nodeSizes, 1));
      geo.setAttribute("aAlpha", new BufferAttribute(nodeAlphas, 1));
    }

    if (linesRef.current) {
      const geo = linesRef.current.geometry;
      geo.setAttribute("position", new BufferAttribute(sim.linePositions, 3));
    }

    if (packetsPointsRef.current) {
      const geo = packetsPointsRef.current.geometry;
      geo.setAttribute("position", new BufferAttribute(sim.packetPositions, 3));
      geo.setAttribute("aSize", new BufferAttribute(sim.packetSizes, 1));
      geo.setAttribute("aAlpha", new BufferAttribute(packetAlphas, 1));
    }
  }, [isMobile]);

  useFrame(({ clock }, rawDelta) => {
    const sim = simRef.current;
    const cursorWorld = cursorWorldRef.current;
    if (!sim || !cursorWorld) return;

    const dt = Math.min(rawDelta, 0.05);
    const elapsed = clock.getElapsedTime();

    cursorWorld.set(
      (pointer.x * viewport.width) / 2,
      (pointer.y * viewport.height) / 2,
      -2.0,
    );

    if (groupRef.current) {
      groupRef.current.rotation.y = MathUtils.lerp(
        groupRef.current.rotation.y,
        pointer.x * 0.14,
        0.05,
      );
      groupRef.current.rotation.x = MathUtils.lerp(
        groupRef.current.rotation.x,
        -pointer.y * 0.09,
        0.05,
      );
    }

    const {
      nodes,
      edges,
      packets,
      nodePositions,
      linePositions,
      packetPositions,
      packetSizes,
    } = sim;

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const driftX = Math.sin(elapsed * 0.45 + node.phase) * 0.18;
      const driftY = Math.cos(elapsed * 0.38 + node.phase * 1.3) * 0.16;
      const targetX = node.base.x + driftX;
      const targetY = node.base.y + driftY;
      const targetZ = node.base.z;

      const dx = targetX - cursorWorld.x;
      const dy = targetY - cursorWorld.y;
      const distSq = dx * dx + dy * dy;
      const influenceRadius = isMobile ? 2.4 : 3.2;
      let pushX = 0;
      let pushY = 0;
      let pushZ = 0;

      if (distSq < influenceRadius * influenceRadius && distSq > 0.0001) {
        const dist = Math.sqrt(distSq);
        const strength = (1 - dist / influenceRadius) * 0.65;
        pushX = (dx / dist) * strength;
        pushY = (dy / dist) * strength;
        pushZ = strength * 0.9;
      }

      node.pos.x = MathUtils.lerp(node.pos.x, targetX + pushX, 0.09);
      node.pos.y = MathUtils.lerp(node.pos.y, targetY + pushY, 0.09);
      node.pos.z = MathUtils.lerp(node.pos.z, targetZ + pushZ, 0.09);

      nodePositions[i * 3] = node.pos.x;
      nodePositions[i * 3 + 1] = node.pos.y;
      nodePositions[i * 3 + 2] = node.pos.z;
    }

    if (nodesPointsRef.current) {
      const attr = nodesPointsRef.current.geometry.getAttribute("position") as
        | BufferAttribute
        | undefined;
      if (attr) attr.needsUpdate = true;
    }

    for (let e = 0; e < edges.length; e++) {
      const [a, b] = edges[e];
      const na = nodes[a].pos;
      const nb = nodes[b].pos;
      const idx = e * 6;
      linePositions[idx] = na.x;
      linePositions[idx + 1] = na.y;
      linePositions[idx + 2] = na.z;
      linePositions[idx + 3] = nb.x;
      linePositions[idx + 4] = nb.y;
      linePositions[idx + 5] = nb.z;
    }

    if (linesRef.current) {
      const attr = linesRef.current.geometry.getAttribute("position") as
        | BufferAttribute
        | undefined;
      if (attr) attr.needsUpdate = true;
    }

    if (packetsPointsRef.current) {
      for (let p = 0; p < packets.length; p++) {
        const pkt = packets[p];
        pkt.t += dt * pkt.speed;
        if (pkt.t >= 1) {
          const prev = pkt.from;
          pkt.from = pkt.to;
          const candidates = nodes[pkt.from]?.neighbors ?? [];
          if (candidates.length > 0) {
            const fallback =
              candidates.length > 1
                ? (candidates.find((n) => n !== prev) ?? candidates[0])
                : candidates[0];
            const pick =
              candidates[(p + Math.floor(elapsed * 7)) % candidates.length];
            pkt.to = pick === prev && candidates.length > 1 ? fallback : pick;
          }
          pkt.t = 0;
        }

        const start = nodes[pkt.from]?.pos;
        const end = nodes[pkt.to]?.pos;
        if (!start || !end) continue;

        const p3 = p * 3;
        packetPositions[p3] = MathUtils.lerp(start.x, end.x, pkt.t);
        packetPositions[p3 + 1] = MathUtils.lerp(start.y, end.y, pkt.t);
        packetPositions[p3 + 2] = MathUtils.lerp(start.z, end.z, pkt.t);
        packetSizes[p] = pkt.size * (0.85 + Math.sin(pkt.t * Math.PI) * 0.5);
      }

      const pPosAttr = packetsPointsRef.current.geometry.getAttribute(
        "position",
      ) as BufferAttribute | undefined;
      const pSizeAttr = packetsPointsRef.current.geometry.getAttribute(
        "aSize",
      ) as BufferAttribute | undefined;
      if (pPosAttr) pPosAttr.needsUpdate = true;
      if (pSizeAttr) pSizeAttr.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      <lineSegments ref={linesRef}>
        <bufferGeometry />
        <lineBasicMaterial
          color="#F2F0EC"
          transparent
          opacity={0.14}
          depthWrite={false}
        />
      </lineSegments>

      <points ref={nodesPointsRef}>
        <bufferGeometry />
        <shaderMaterial
          vertexShader={PARTICLE_VERTEX_SHADER}
          fragmentShader={PARTICLE_FRAGMENT_SHADER}
          transparent
          depthWrite={false}
        />
      </points>

      <points ref={packetsPointsRef}>
        <bufferGeometry />
        <shaderMaterial
          vertexShader={PARTICLE_VERTEX_SHADER}
          fragmentShader={PARTICLE_FRAGMENT_SHADER}
          transparent
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function NameParticleCloud({
  isMobile,
  onAssembled,
  titleBoundsRef,
}: {
  isMobile: boolean;
  onAssembled?: () => void;
  titleBoundsRef?: React.RefObject<HTMLHeadingElement | null>;
}) {
  const { viewport, pointer, size } = useThree();
  const pointsRef = useRef<Points>(null);
  const simRef = useRef<ParticleSimData | null>(null);
  const assembledNotifiedRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);
  const cursorVecRef = useRef<Vector3 | null>(null);

  useEffect(() => {
    cursorVecRef.current = new Vector3();
    assembledNotifiedRef.current = false;
    startTimeRef.current = null;

    if (typeof document === "undefined" || !pointsRef.current) return;

    const canvas = document.createElement("canvas");
    const cw = 520;
    const ch = 140;
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '700 68px "Space Grotesk", Arial, sans-serif';
    ctx.fillText("KEVIN", cw / 2, 36);
    ctx.fillText("VASILESCU", cw / 2, 102);

    const img = ctx.getImageData(0, 0, cw, ch).data;
    const step = isMobile ? 5 : 3;
    const sampled: Array<{ x: number; y: number }> = [];

    for (let y = 0; y < ch; y += step) {
      for (let x = 0; x < cw; x += step) {
        const alpha = img[(y * cw + x) * 4 + 3];
        if (alpha > 130) {
          sampled.push({
            x: (x - cw / 2) / cw,
            y: -(y - ch / 2) / ch,
          });
        }
      }
    }

    let worldWidth = Math.min(viewport.width * 0.86, 10.6);
    let worldHeight = worldWidth * (ch / cw);
    let offsetY = isMobile ? 0.35 : 0.28;

    if (titleBoundsRef?.current && size.width > 0 && size.height > 0) {
      const rect = titleBoundsRef.current.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 20) {
        worldWidth =
          (rect.width / size.width) * viewport.width * (isMobile ? 0.96 : 1.06);
        worldHeight =
          (rect.height / size.height) *
          viewport.height *
          (isMobile ? 0.92 : 0.98);
        const centerScreenY = rect.top + rect.height / 2;
        offsetY =
          ((size.height / 2 - centerScreenY) / size.height) * viewport.height;
      }
    }

    const rand = seededRandom(99881);
    const count = sampled.length;
    const origins = new Float32Array(count * 3);
    const targets = new Float32Array(count * 3);
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);
    const delays = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const pt = sampled[i];
      const tx = pt.x * worldWidth;
      const ty = pt.y * worldHeight + offsetY;
      const tz = 0.7;

      const angle = rand() * Math.PI * 2;
      const radius = 2.5 + rand() * 5.5;
      const ox = tx + Math.cos(angle) * radius;
      const oy = ty + Math.sin(angle) * (radius * 0.65);
      const oz = -1.5 + rand() * 3.8;

      targets[i * 3] = tx;
      targets[i * 3 + 1] = ty;
      targets[i * 3 + 2] = tz;

      origins[i * 3] = ox;
      origins[i * 3 + 1] = oy;
      origins[i * 3 + 2] = oz;

      positions[i * 3] = ox;
      positions[i * 3 + 1] = oy;
      positions[i * 3 + 2] = oz;

      sizes[i] = isMobile ? 0.08 : 0.072;
      alphas[i] = 0.92;
      delays[i] = rand() * 0.28;
    }

    simRef.current = {
      count,
      origins,
      targets,
      positions,
      alphas,
      delays,
    };

    const geo = pointsRef.current.geometry;
    geo.setAttribute("position", new BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new BufferAttribute(sizes, 1));
    geo.setAttribute("aAlpha", new BufferAttribute(alphas, 1));
  }, [
    isMobile,
    size.height,
    size.width,
    titleBoundsRef,
    viewport.height,
    viewport.width,
  ]);

  useFrame(({ clock }) => {
    const sim = simRef.current;
    const cursorVec = cursorVecRef.current;
    if (!pointsRef.current || !sim || !cursorVec || sim.count === 0) return;

    const elapsed = clock.getElapsedTime();
    if (startTimeRef.current === null) startTimeRef.current = elapsed;
    const localTime = elapsed - startTimeRef.current;

    if (localTime > 1.55) {
      pointsRef.current.visible = false;
      return;
    }
    pointsRef.current.visible = true;

    cursorVec.set(
      (pointer.x * viewport.width) / 2,
      (pointer.y * viewport.height) / 2,
      0.7,
    );

    const assembleDuration = 1.15;
    let avgProgress = 0;
    const { count, origins, targets, positions, alphas, delays } = sim;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const rawT = Math.max(
        0,
        Math.min(1, (localTime - delays[i]) / assembleDuration),
      );
      const eased = 1 - Math.pow(1 - rawT, 4);
      avgProgress += rawT;

      const baseX = MathUtils.lerp(origins[i3], targets[i3], eased);
      const baseY = MathUtils.lerp(origins[i3 + 1], targets[i3 + 1], eased);
      const baseZ = MathUtils.lerp(origins[i3 + 2], targets[i3 + 2], eased);

      let scatterX = 0;
      let scatterY = 0;
      let scatterZ = 0;

      if (eased > 0.7) {
        const dx = baseX - cursorVec.x;
        const dy = baseY - cursorVec.y;
        const dSq = dx * dx + dy * dy;
        const radius = isMobile ? 0.9 : 1.35;
        if (dSq < radius * radius && dSq > 0.0001) {
          const d = Math.sqrt(dSq);
          const force = (1 - d / radius) * 0.42;
          scatterX = (dx / d) * force;
          scatterY = (dy / d) * force;
          scatterZ = force * 0.6;
        }
      }

      positions[i3] = MathUtils.lerp(positions[i3], baseX + scatterX, 0.18);
      positions[i3 + 1] = MathUtils.lerp(
        positions[i3 + 1],
        baseY + scatterY,
        0.18,
      );
      positions[i3 + 2] = MathUtils.lerp(
        positions[i3 + 2],
        baseZ + scatterZ,
        0.18,
      );

      const settledFade =
        localTime > 1.05
          ? Math.max(0.0, 0.94 - (localTime - 1.05) * 2.1)
          : 0.94;
      alphas[i] = settledFade;
    }

    if (
      !assembledNotifiedRef.current &&
      avgProgress / count >= 0.88 &&
      onAssembled
    ) {
      assembledNotifiedRef.current = true;
      onAssembled();
    }

    const posAttr = pointsRef.current.geometry.getAttribute("position") as
      | BufferAttribute
      | undefined;
    const alphaAttr = pointsRef.current.geometry.getAttribute("aAlpha") as
      | BufferAttribute
      | undefined;
    if (posAttr) posAttr.needsUpdate = true;
    if (alphaAttr) alphaAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry />
      <shaderMaterial
        vertexShader={PARTICLE_VERTEX_SHADER}
        fragmentShader={PARTICLE_FRAGMENT_SHADER}
        transparent
        depthWrite={false}
      />
    </points>
  );
}

function FrameDriver({ active }: { active: boolean }) {
  const { invalidate } = useThree();
  const startRef = useRef<number>(0);

  useEffect(() => {
    if (!active) return;
    startRef.current = performance.now();
    let rafId = 0;
    let lastDraw = 0;

    const tick = (now: number) => {
      const age = now - startRef.current;
      const interval = age < 1750 ? 15 : 32;
      if (now - lastDraw >= interval) {
        lastDraw = now;
        invalidate();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, invalidate]);

  return null;
}

export default function HeroScene({
  isMobile,
  active = true,
  onAssembled,
  titleBoundsRef,
}: HeroSceneProps) {
  return (
    <Canvas
      frameloop="demand"
      dpr={isMobile ? [1, 1.15] : [1, 1.2]}
      camera={{ position: [0, 0, 7.2], fov: 46 }}
      gl={{
        antialias: false,
        alpha: true,
        depth: false,
        stencil: false,
        powerPreference: "high-performance",
      }}
      style={{ width: "100%", height: "100%", pointerEvents: "none" }}
      eventSource={
        typeof document !== "undefined" ? document.documentElement : undefined
      }
      eventPrefix="client"
    >
      <FrameDriver active={active} />
      <NetworkTopology isMobile={isMobile} />
      <NameParticleCloud
        isMobile={isMobile}
        onAssembled={onAssembled}
        titleBoundsRef={titleBoundsRef}
      />
    </Canvas>
  );
}
