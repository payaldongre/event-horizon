"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getBlobShadowTexture } from "@/lib/game/textures";
import type { SimState } from "@/lib/game/types";
import { TAU } from "@/lib/game/world";

const R = {
  cream: "#f2e1c8",
  creamDim: "#d9c3a3",
  dark: "#261b18",
  darkSoft: "#3d2c26",
  tire: "#231b19",
  solar: "#1f333a",
  gold: "#dca042",
  accent: "#ff7a45",
  glass: "#112229",
};

const WHEEL_POSITIONS: Array<[number, number]> = [
  [-0.94, -0.84],
  [0.94, -0.84],
  [-0.94, 0.0],
  [0.94, 0.0],
  [-0.94, 0.86],
  [0.94, 0.86],
];

function Surface({
  color,
  roughness = 0.82,
  metalness = 0.05,
}: {
  color: string;
  roughness?: number;
  metalness?: number;
}) {
  return <meshStandardMaterial color={color} flatShading roughness={roughness} metalness={metalness} />;
}

function Lite({ color }: { color: string }) {
  return <meshBasicMaterial color={color} toneMapped={false} />;
}

interface RoverModelProps {
  bodyRef: RefObject<THREE.Group | null>;
  wheelRefs: RefObject<Array<THREE.Group | null>>;
}

export function RoverModel({ bodyRef, wheelRefs }: RoverModelProps) {
  const shadow = useMemo(() => getBlobShadowTexture(), []);

  return (
    <group>
      {/* Fake contact shadow: one alpha texture, no shadow map. */}
      <mesh position={[0, 0.035, 0.02]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <planeGeometry args={[4.3, 3.7]} />
        <meshBasicMaterial
          map={shadow}
          transparent
          opacity={0.82}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      <group ref={bodyRef}>
        {/* Running gear */}
        {WHEEL_POSITIONS.map(([x, z], i) => (
          <group key={i} position={[x, 0.4, z]}>
            <mesh position={[-Math.sign(x) * 0.34, 0.04, 0]}>
              <boxGeometry args={[0.5, 0.09, 0.1]} />
              <Surface color={R.darkSoft} />
            </mesh>
            <group
              ref={(node) => {
                wheelRefs.current[i] = node;
              }}
            >
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.39, 0.39, 0.32, 10, 1]} />
                <Surface color={R.tire} roughness={0.96} />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.22, 0.22, 0.34, 8, 1]} />
                <Surface color={R.creamDim} />
              </mesh>
              <mesh>
                <boxGeometry args={[0.36, 0.065, 0.65]} />
                <Lite color={R.dark} />
              </mesh>
              <mesh>
                <boxGeometry args={[0.36, 0.65, 0.065]} />
                <Lite color={R.dark} />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.085, 0.085, 0.36, 6, 1]} />
                <Lite color="#ff8d55" />
              </mesh>
            </group>
          </group>
        ))}

        {/* Belly pan + chassis */}
        <mesh position={[0, 0.5, 0.02]}>
          <boxGeometry args={[1.14, 0.22, 2.46]} />
          <Surface color={R.darkSoft} />
        </mesh>
        <mesh position={[0, 0.7, -0.02]}>
          <boxGeometry args={[1.42, 0.38, 2.28]} />
          <Surface color={R.cream} />
        </mesh>
        <mesh position={[0, 0.93, -0.2]}>
          <boxGeometry args={[1.16, 0.14, 1.45]} />
          <Surface color={R.creamDim} />
        </mesh>

        {/* Sloped nose */}
        <mesh position={[0, 0.72, 1.2]} rotation={[0.3, 0, 0]}>
          <boxGeometry args={[1.32, 0.2, 0.52]} />
          <Surface color={R.cream} />
        </mesh>
        <mesh position={[0, 0.47, 1.37]}>
          <boxGeometry args={[1.46, 0.1, 0.14]} />
          <Surface color={R.darkSoft} />
        </mesh>

        {/* Accent side stripes */}
        {[-0.716, 0.716].map((x) => (
          <mesh key={x} position={[x, 0.77, 0.05]}>
            <boxGeometry args={[0.03, 0.13, 1.86]} />
            <Lite color={R.accent} />
          </mesh>
        ))}

        {/* Solar deck */}
        <mesh position={[0, 1.09, -0.4]}>
          <boxGeometry args={[1.22, 0.06, 1.02]} />
          <Surface color={R.solar} roughness={0.45} metalness={0.2} />
        </mesh>
        {[-0.25, 0.0, 0.25].map((z) => (
          <mesh key={z} position={[0, 1.125, -0.4 + z]}>
            <boxGeometry args={[1.22, 0.015, 0.028]} />
            <Lite color={R.gold} />
          </mesh>
        ))}
        <mesh position={[0, 1.126, -0.4]}>
          <boxGeometry args={[0.03, 0.015, 1.02]} />
          <Lite color={R.gold} />
        </mesh>

        {/* Camera mast */}
        <mesh position={[0, 1.3, 0.86]}>
          <boxGeometry args={[0.11, 1.02, 0.11]} />
          <Surface color={R.creamDim} />
        </mesh>
        <mesh position={[0, 1.83, 0.92]}>
          <boxGeometry args={[0.6, 0.21, 0.3]} />
          <Surface color={R.cream} />
        </mesh>
        <mesh position={[0, 1.83, 1.08]}>
          <boxGeometry args={[0.44, 0.1, 0.035]} />
          <Surface color={R.glass} roughness={0.3} metalness={0.3} />
        </mesh>
        {[-0.14, 0.14].map((x) => (
          <mesh key={x} position={[x, 1.83, 1.1]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.04, 8]} />
            <Lite color="#ffd08a" />
          </mesh>
        ))}
        <mesh position={[0.2, 1.99, 0.92]}>
          <boxGeometry args={[0.12, 0.08, 0.12]} />
          <Lite color={R.accent} />
        </mesh>

        {/* Antenna */}
        <mesh position={[-0.42, 1.42, -0.92]}>
          <cylinderGeometry args={[0.018, 0.03, 1.2, 5]} />
          <Surface color={R.creamDim} />
        </mesh>
        <mesh position={[-0.42, 2.05, -0.92]}>
          <octahedronGeometry args={[0.075, 0]} />
          <Lite color={R.accent} />
        </mesh>

        {/* Sampling arm + scoop */}
        <mesh position={[0.45, 0.56, 1.32]} rotation={[0.25, 0, 0]}>
          <boxGeometry args={[0.09, 0.09, 0.62]} />
          <Surface color={R.darkSoft} />
        </mesh>
        <mesh position={[0.45, 0.48, 1.63]}>
          <boxGeometry args={[0.28, 0.2, 0.14]} />
          <Surface color={R.gold} roughness={0.55} metalness={0.25} />
        </mesh>

        {/* Headlights + tail lights */}
        {[-0.46, 0.46].map((x) => (
          <mesh key={`head-${x}`} position={[x, 0.73, 1.17]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.095, 0.095, 0.08, 8]} />
            <Lite color="#fff0c9" />
          </mesh>
        ))}
        {[-0.48, 0.48].map((x) => (
          <mesh key={`tail-${x}`} position={[x, 0.73, -1.17]}>
            <boxGeometry args={[0.2, 0.09, 0.04]} />
            <Lite color="#ff5c35" />
          </mesh>
        ))}

        {/* Equipment boxes */}
        <mesh position={[-0.74, 0.86, -0.5]}>
          <boxGeometry args={[0.12, 0.24, 0.52]} />
          <Surface color={R.creamDim} />
        </mesh>
        <mesh position={[0.74, 0.84, 0.54]}>
          <boxGeometry args={[0.12, 0.2, 0.35]} />
          <Lite color={R.accent} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Dust puffs: one instanced mesh, fixed pool, zero React updates.     */
/* ------------------------------------------------------------------ */
interface DustParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  rot: number;
  spin: number;
}

const DUST_COUNT = 26;

export function DustTrail({ simRef }: { simRef: RefObject<SimState | null> }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const cursor = useRef(0);
  const accumulator = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  const material = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#eab184",
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );
  const particles = useMemo<DustParticle[]>(
    () =>
      Array.from({ length: DUST_COUNT }, () => ({
        x: 0,
        y: -50,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 1,
        size: 0.2,
        rot: 0,
        spin: 0,
      })),
    [],
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    dummy.position.set(0, -50, 0);
    dummy.scale.setScalar(0.0001);
    dummy.updateMatrix();
    for (let i = 0; i < DUST_COUNT; i += 1) mesh.setMatrixAt(i, dummy.matrix);
    mesh.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((_, rawDelta) => {
    const mesh = meshRef.current;
    const sim = simRef.current;
    if (!mesh || !sim) return;

    const dt = Math.min(rawDelta, 0.05);
    const speedAbs = Math.abs(sim.speed);
    const interval = speedAbs > 9 ? 0.036 : 0.056;

    accumulator.current += dt;
    if (speedAbs > 1.4 && accumulator.current >= interval) {
      accumulator.current = 0;
      const p = particles[cursor.current];
      cursor.current = (cursor.current + 1) % DUST_COUNT;
      const fx = Math.sin(sim.yaw);
      const fz = Math.cos(sim.yaw);
      const rx = Math.cos(sim.yaw);
      const rz = -Math.sin(sim.yaw);
      const side = cursor.current % 2 === 0 ? 0.62 : -0.62;
      p.x = sim.x - fx * 0.98 + rx * side;
      p.z = sim.z - fz * 0.98 + rz * side;
      p.y = 0.16;
      p.vx = -fx * (0.55 + Math.random() * 0.8) + rx * (Math.random() - 0.5) * 1.0;
      p.vz = -fz * (0.55 + Math.random() * 0.8) + rz * (Math.random() - 0.5) * 1.0;
      p.vy = 0.65 + Math.random() * 0.7;
      p.maxLife = 0.55 + Math.random() * 0.35;
      p.life = p.maxLife;
      p.size = 0.15 + Math.random() * 0.12 + (speedAbs > 9 ? 0.04 : 0);
      p.rot = Math.random() * TAU;
      p.spin = (Math.random() - 0.5) * 3.5;
    }

    for (let i = 0; i < DUST_COUNT; i += 1) {
      const p = particles[i];
      if (p.life > 0) {
        p.life -= dt;
        p.vy -= 0.25 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        const u = 1 - Math.max(p.life, 0) / p.maxLife;
        const fade = Math.min(1, (p.life / p.maxLife) * 2.4);
        const scale = Math.max(0.0001, p.size * (0.65 + u * 1.9) * fade);
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(p.rot + u * p.spin, p.rot + u * 1.4, 0);
        dummy.scale.setScalar(scale);
      } else {
        dummy.position.set(0, -50, 0);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(0.0001);
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, DUST_COUNT]} frustumCulled={false} renderOrder={4} />;
}
