"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { bases, type BaseId, type BaseInfo } from "@content/profile";
import { getLabelTexture } from "@/lib/game/textures";
import { TAU } from "@/lib/game/world";

const C = {
  cream: "#f1dfc4",
  creamDim: "#d9c3a3",
  dark: "#281b18",
  darkSoft: "#402d27",
  pad: "#4d302a",
  padTop: "#5e3b31",
  solar: "#1f3238",
  gold: "#dca042",
  rust: "#a94b30",
  glass: "#14252a",
};

function Surface({
  color,
  side,
  roughness = 0.84,
  metalness = 0.04,
}: {
  color: string;
  side?: THREE.Side;
  roughness?: number;
  metalness?: number;
}) {
  return (
    <meshStandardMaterial
      color={color}
      flatShading
      roughness={roughness}
      metalness={metalness}
      side={side ?? THREE.FrontSide}
    />
  );
}

function Glow({ color, opacity = 1 }: { color: string; opacity?: number }) {
  return (
    <meshBasicMaterial
      color={color}
      toneMapped={false}
      transparent={opacity < 1}
      opacity={opacity}
      depthWrite={opacity >= 1}
    />
  );
}

function Pad({ accent }: { accent: string }) {
  return (
    <group>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[4.15, 4.35, 0.24, 8]} />
        <Surface color={C.pad} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.255, 0]}>
        <cylinderGeometry args={[3.15, 3.2, 0.04, 8]} />
        <Surface color={C.padTop} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.285, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.28, 0.045, 4, 8]} />
        <Glow color={accent} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 01 · ORIGIN — a small habitat dome with a solar wing and antenna.  */
/* ------------------------------------------------------------------ */
function OriginModel({ accent }: { accent: string }) {
  return (
    <group>
      <mesh position={[0, 0.46, 0]}>
        <cylinderGeometry args={[2.25, 2.38, 0.44, 12]} />
        <Surface color={C.creamDim} />
      </mesh>
      <mesh position={[0, 0.66, 0]}>
        <sphereGeometry args={[2.05, 12, 6, 0, TAU, 0, Math.PI / 2]} />
        <Surface color={C.cream} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[2.09, 2.09, 0.1, 12, 1, true]} />
        <Glow color={accent} />
      </mesh>
      <mesh position={[0, 2.79, 0]}>
        <cylinderGeometry args={[0.46, 0.58, 0.16, 10]} />
        <Surface color={C.darkSoft} />
      </mesh>

      {/* Airlock */}
      <mesh position={[0, 0.86, 2.05]}>
        <boxGeometry args={[1.12, 1.08, 1.02]} />
        <Surface color={C.creamDim} />
      </mesh>
      <mesh position={[0, 0.98, 2.575]}>
        <boxGeometry args={[0.62, 0.74, 0.06]} />
        <Surface color={C.dark} />
      </mesh>
      <mesh position={[0, 1.39, 2.59]}>
        <boxGeometry args={[0.72, 0.07, 0.07]} />
        <Glow color={accent} />
      </mesh>

      {/* Portholes */}
      <mesh position={[-0.92, 1.62, 1.62]}>
        <sphereGeometry args={[0.23, 8, 6]} />
        <Surface color={C.glass} roughness={0.35} metalness={0.25} />
      </mesh>
      <mesh position={[0.92, 1.62, 1.62]}>
        <sphereGeometry args={[0.23, 8, 6]} />
        <Surface color={C.glass} roughness={0.35} metalness={0.25} />
      </mesh>

      {/* Solar wing */}
      <mesh position={[-2.35, 1.05, 0]}>
        <boxGeometry args={[0.95, 0.12, 0.12]} />
        <Surface color={C.darkSoft} />
      </mesh>
      <group position={[-2.95, 1.68, 0]} rotation={[0, 0, 0.34]}>
        <mesh>
          <boxGeometry args={[1.45, 0.07, 1.45]} />
          <Surface color={C.solar} roughness={0.45} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.045, 0]}>
          <boxGeometry args={[1.45, 0.02, 0.05]} />
          <Glow color={C.gold} />
        </mesh>
        <mesh position={[0, 0.045, 0.42]}>
          <boxGeometry args={[1.45, 0.02, 0.035]} />
          <Glow color={C.gold} />
        </mesh>
        <mesh position={[0, 0.045, -0.42]}>
          <boxGeometry args={[1.45, 0.02, 0.035]} />
          <Glow color={C.gold} />
        </mesh>
      </group>

      {/* Antenna */}
      <mesh position={[1.18, 3.0, -0.85]}>
        <cylinderGeometry args={[0.035, 0.06, 2.4, 6]} />
        <Surface color={C.creamDim} />
      </mesh>
      <mesh position={[1.18, 4.28, -0.85]} rotation={[-0.7, 0, 0]}>
        <sphereGeometry args={[0.48, 8, 4, 0, TAU, 0, Math.PI * 0.45]} />
        <Surface color={C.cream} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[1.18, 4.53, -0.85]}>
        <sphereGeometry args={[0.09, 6, 4]} />
        <Glow color={accent} />
      </mesh>

      {/* Supply crates */}
      <mesh position={[2.75, 0.55, 1.1]}>
        <boxGeometry args={[0.72, 0.56, 0.64]} />
        <Surface color={C.creamDim} />
      </mesh>
      <mesh position={[2.75, 0.84, 1.1]}>
        <boxGeometry args={[0.76, 0.08, 0.68]} />
        <Glow color={accent} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 02 · PAYLOAD — a cargo lander with crates and a crane.             */
/* ------------------------------------------------------------------ */
function PayloadModel({ accent }: { accent: string }) {
  const legs: Array<[number, number]> = [
    [-1.5, -1.3],
    [1.5, -1.3],
    [-1.5, 1.3],
    [1.5, 1.3],
  ];

  return (
    <group>
      {legs.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.74, 0]}>
            <cylinderGeometry args={[0.09, 0.12, 0.95, 6]} />
            <Surface color={C.darkSoft} />
          </mesh>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.36, 0.4, 0.1, 8]} />
            <Surface color={C.dark} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 1.22, 0]}>
        <cylinderGeometry args={[2.05, 1.8, 0.32, 8]} />
        <Surface color={C.creamDim} />
      </mesh>
      <mesh position={[0, 1.4, 0]}>
        <cylinderGeometry args={[1.74, 1.74, 0.07, 8]} />
        <Surface color={C.darkSoft} />
      </mesh>

      {/* Gold foil cargo crate */}
      <mesh position={[-0.5, 1.98, 0.2]}>
        <boxGeometry args={[1.65, 1.1, 1.5]} />
        <Surface color={C.gold} roughness={0.55} metalness={0.25} />
      </mesh>
      <mesh position={[-0.5, 2.05, 0.2]}>
        <boxGeometry args={[1.69, 0.12, 1.54]} />
        <Surface color={C.darkSoft} />
      </mesh>
      <mesh position={[-0.5, 1.86, 0.985]}>
        <boxGeometry args={[0.3, 0.36, 0.06]} />
        <Glow color={accent} />
      </mesh>

      {/* Cream crate */}
      <mesh position={[0.92, 1.84, -0.55]}>
        <boxGeometry args={[1.2, 0.88, 1.22]} />
        <Surface color={C.cream} />
      </mesh>
      <mesh position={[0.92, 1.97, -0.55]}>
        <boxGeometry args={[1.24, 0.14, 1.26]} />
        <Glow color={accent} />
      </mesh>

      {/* Top crate */}
      <mesh position={[-0.42, 2.88, 0.15]}>
        <boxGeometry args={[1.18, 0.78, 1.04]} />
        <Surface color={C.rust} />
      </mesh>
      <mesh position={[-0.42, 2.9, 0.69]}>
        <boxGeometry args={[0.24, 0.3, 0.05]} />
        <Surface color={C.dark} />
      </mesh>

      {/* Crane */}
      <mesh position={[1.5, 2.95, 0.92]}>
        <boxGeometry args={[0.16, 3.3, 0.16]} />
        <Surface color={C.creamDim} />
      </mesh>
      <mesh position={[1.5, 2.9, 0.92]}>
        <boxGeometry args={[0.55, 0.18, 0.3]} />
        <Surface color={C.darkSoft} />
      </mesh>
      <group position={[1.5, 4.38, 0.92]} rotation={[0, 0, -0.38]}>
        <mesh position={[-0.85, 0.32, 0]}>
          <boxGeometry args={[2.05, 0.13, 0.13]} />
          <Surface color={C.creamDim} />
        </mesh>
        <mesh position={[0.12, 0.22, 0]}>
          <boxGeometry args={[0.36, 0.25, 0.36]} />
          <Surface color={C.darkSoft} />
        </mesh>
      </group>
      <mesh position={[0.1, 4.12, 0.92]}>
        <cylinderGeometry args={[0.025, 0.025, 1.65, 5]} />
        <Surface color={C.dark} />
      </mesh>
      <mesh position={[0.1, 3.27, 0.92]}>
        <boxGeometry args={[0.36, 0.16, 0.36]} />
        <Surface color={C.darkSoft} />
      </mesh>
      <mesh position={[1.5, 4.62, 0.92]}>
        <sphereGeometry args={[0.12, 6, 4]} />
        <Glow color={accent} />
      </mesh>

      {/* Solar wing */}
      <mesh position={[-2.05, 1.56, -0.45]}>
        <boxGeometry args={[0.12, 0.42, 0.12]} />
        <Surface color={C.darkSoft} />
      </mesh>
      <group position={[-2.65, 1.92, -0.45]} rotation={[0, 0, 0.2]}>
        <mesh>
          <boxGeometry args={[1.45, 0.07, 1.05]} />
          <Surface color={C.solar} roughness={0.45} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.045, 0]}>
          <boxGeometry args={[1.45, 0.02, 0.045]} />
          <Glow color={C.gold} />
        </mesh>
        <mesh position={[0, 0.045, 0.3]}>
          <boxGeometry args={[1.45, 0.02, 0.03]} />
          <Glow color={C.gold} />
        </mesh>
        <mesh position={[0, 0.045, -0.3]}>
          <boxGeometry args={[1.45, 0.02, 0.03]} />
          <Glow color={C.gold} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 03 · TOOLKIT — an open workshop frame with tanks and a robot arm.  */
/* ------------------------------------------------------------------ */
function ToolkitModel({ accent }: { accent: string }) {
  const legPositions: Array<[number, number]> = [
    [-1.45, -1.15],
    [1.45, -1.15],
    [-1.45, 1.15],
    [1.45, 1.15],
  ];

  return (
    <group>
      {legPositions.map(([x, z], i) => (
        <mesh key={i} position={[x, 1.76, z]}>
          <boxGeometry args={[0.19, 3.05, 0.19]} />
          <Surface color={C.creamDim} />
        </mesh>
      ))}

      {/* Roof + accent fascia */}
      <mesh position={[0, 3.2, 0]}>
        <boxGeometry args={[3.58, 0.15, 3.08]} />
        <Glow color={accent} />
      </mesh>
      <mesh position={[0, 3.4, 0]}>
        <boxGeometry args={[3.72, 0.22, 3.12]} />
        <Surface color={C.cream} />
      </mesh>

      {/* Back wall and mounted panels */}
      <mesh position={[0, 1.68, -1.15]}>
        <boxGeometry args={[3.0, 2.85, 0.12]} />
        <Surface color={C.darkSoft} />
      </mesh>
      <mesh position={[-0.72, 2.3, -1.07]}>
        <boxGeometry args={[1.15, 0.72, 0.08]} />
        <Surface color={C.creamDim} />
      </mesh>
      <mesh position={[0.82, 2.25, -1.07]}>
        <boxGeometry args={[0.8, 0.84, 0.08]} />
        <Surface color={C.cream} />
      </mesh>
      <mesh position={[0.82, 2.25, -1.02]}>
        <boxGeometry args={[0.5, 0.1, 0.03]} />
        <Glow color={accent} />
      </mesh>
      <mesh position={[-0.72, 1.45, -1.07]}>
        <boxGeometry args={[1.15, 0.14, 0.08]} />
        <Glow color={accent} />
      </mesh>

      {/* Workbench */}
      <mesh position={[0, 1.26, 0.6]}>
        <boxGeometry args={[2.5, 0.16, 0.72]} />
        <Surface color={C.creamDim} />
      </mesh>
      {[-1.08, 1.08].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.76, 0.36]}>
            <boxGeometry args={[0.11, 0.92, 0.11]} />
            <Surface color={C.darkSoft} />
          </mesh>
          <mesh position={[x, 0.76, 0.84]}>
            <boxGeometry args={[0.11, 0.92, 0.11]} />
            <Surface color={C.darkSoft} />
          </mesh>
        </group>
      ))}
      <mesh position={[-0.55, 1.58, 0.6]}>
        <boxGeometry args={[0.76, 0.48, 0.5]} />
        <Surface color={accent} />
      </mesh>
      <mesh position={[-0.55, 1.69, 0.86]}>
        <boxGeometry args={[0.3, 0.1, 0.04]} />
        <Surface color={C.dark} />
      </mesh>
      <mesh position={[0.32, 1.5, 0.6]}>
        <boxGeometry args={[0.52, 0.32, 0.46]} />
        <Surface color={C.cream} />
      </mesh>
      <mesh position={[0.86, 1.58, 0.6]}>
        <cylinderGeometry args={[0.17, 0.17, 0.46, 8]} />
        <Surface color={C.gold} />
      </mesh>

      {/* Robot arm on the roof */}
      <group position={[-0.85, 3.51, 0.15]}>
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.32, 0.42, 0.22, 8]} />
          <Surface color={C.darkSoft} />
        </mesh>
        <group position={[0, 0.22, 0]} rotation={[0, 0, -0.55]}>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[0.2, 1.1, 0.2]} />
            <Surface color={C.gold} />
          </mesh>
          <mesh position={[0, 1.12, 0]}>
            <sphereGeometry args={[0.19, 8, 6]} />
            <Surface color={C.darkSoft} />
          </mesh>
          <group position={[0, 1.12, 0]} rotation={[0, 0, 1.55]}>
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[0.15, 0.86, 0.15]} />
              <Surface color={C.gold} />
            </mesh>
            <mesh position={[0, 0.92, 0]}>
              <boxGeometry args={[0.34, 0.2, 0.24]} />
              <Surface color={C.darkSoft} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Fuel tanks */}
      {[0.48, -0.5].map((z) => (
        <group key={z} position={[2.15, 0, z]}>
          <mesh position={[0, 1.16, 0]}>
            <cylinderGeometry args={[0.37, 0.37, 1.86, 10]} />
            <Surface color={C.cream} roughness={0.65} metalness={0.15} />
          </mesh>
          <mesh position={[0, 1.66, 0]}>
            <cylinderGeometry args={[0.39, 0.39, 0.16, 10]} />
            <Glow color={accent} />
          </mesh>
          <mesh position={[0, 2.18, 0]}>
            <cylinderGeometry args={[0.16, 0.24, 0.18, 8]} />
            <Surface color={C.darkSoft} />
          </mesh>
        </group>
      ))}

      {/* Supply crate */}
      <mesh position={[-2.3, 0.52, 1.15]}>
        <boxGeometry args={[0.72, 0.55, 0.66]} />
        <Surface color={C.creamDim} />
      </mesh>
      <mesh position={[-2.3, 0.53, 1.15]}>
        <boxGeometry args={[0.76, 0.14, 0.7]} />
        <Surface color={C.gold} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 04 · LOGBOOK — a horizontal lab module with an archive wall.       */
/* ------------------------------------------------------------------ */
function LogbookModel({ accent }: { accent: string }) {
  const books: Array<{ x: number; h: number; color: string }> = [
    { x: -0.75, h: 1.32, color: accent },
    { x: -0.2, h: 1.78, color: C.cream },
    { x: 0.35, h: 1.24, color: C.gold },
    { x: 0.9, h: 1.56, color: C.creamDim },
    { x: 1.42, h: 1.04, color: accent },
  ];

  return (
    <group>
      {/* Archive block */}
      <mesh position={[0.2, 1.42, -1.25]}>
        <boxGeometry args={[3.0, 2.36, 0.95]} />
        <Surface color={C.darkSoft} />
      </mesh>
      {books.map((book) => (
        <mesh key={book.x} position={[book.x + 0.1, 0.34 + book.h / 2, -0.71]}>
          <boxGeometry args={[0.42, book.h, 0.16]} />
          <Surface color={book.color} />
        </mesh>
      ))}
      <mesh position={[0.2, 2.64, -1.25]}>
        <boxGeometry args={[3.16, 0.12, 1.08]} />
        <Surface color={C.creamDim} />
      </mesh>

      {/* Main capsule */}
      <mesh position={[0, 1.32, 0.45]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[1.15, 1.15, 3.3, 10, 1]} />
        <Surface color={C.cream} roughness={0.72} metalness={0.1} />
      </mesh>
      {[-1.6, 1.6].map((x) => (
        <mesh key={x} position={[x, 1.32, 0.45]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.22, 1.22, 0.16, 10, 1]} />
          <Surface color={C.darkSoft} />
        </mesh>
      ))}
      {[-1.18, 1.18].map((x) => (
        <mesh key={x} position={[x, 1.32, 0.45]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.18, 1.18, 0.09, 10, 1, true]} />
          <Glow color={accent} />
        </mesh>
      ))}

      {/* Cradles */}
      {[-0.98, 0.98].map((x) => (
        <mesh key={x} position={[x, 0.58, 0.45]}>
          <boxGeometry args={[0.3, 0.72, 1.75]} />
          <Surface color={C.darkSoft} />
        </mesh>
      ))}

      {/* Hatch + portholes */}
      <mesh position={[0, 1.3, 1.58]}>
        <boxGeometry args={[0.8, 0.96, 0.16]} />
        <Surface color={C.dark} />
      </mesh>
      <mesh position={[0, 1.58, 1.68]}>
        <boxGeometry args={[0.62, 0.07, 0.05]} />
        <Glow color={accent} />
      </mesh>
      {[-0.95, 0.95].map((x) => (
        <mesh key={x} position={[x, 1.55, 1.37]}>
          <sphereGeometry args={[0.21, 8, 6]} />
          <Surface color={C.glass} roughness={0.35} metalness={0.25} />
        </mesh>
      ))}

      {/* Small crates by the hatch */}
      <mesh position={[-1.3, 0.52, 1.42]}>
        <boxGeometry args={[0.6, 0.5, 0.52]} />
        <Surface color={C.creamDim} />
      </mesh>
      <mesh position={[-1.3, 0.79, 1.42]}>
        <boxGeometry args={[0.64, 0.07, 0.56]} />
        <Glow color={accent} />
      </mesh>

      {/* Tilted solar roof + supports */}
      {[
        [-1.72, 0.42],
        [1.72, 0.42],
        [-1.72, -1.18],
        [1.72, -1.18],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 1.68, z]}>
          <boxGeometry args={[0.07, 2.86, 0.07]} />
          <Surface color={C.creamDim} />
        </mesh>
      ))}
      <group position={[0, 3.1, -0.4]} rotation={[0.24, 0, 0]}>
        <mesh>
          <boxGeometry args={[4.0, 0.08, 2.25]} />
          <Surface color={C.solar} roughness={0.45} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[4.0, 0.02, 0.05]} />
          <Glow color={C.gold} />
        </mesh>
        <mesh position={[0, 0.05, 0.62]}>
          <boxGeometry args={[4.0, 0.02, 0.035]} />
          <Glow color={C.gold} />
        </mesh>
        <mesh position={[0, 0.05, -0.62]}>
          <boxGeometry args={[4.0, 0.02, 0.035]} />
          <Glow color={C.gold} />
        </mesh>
        <mesh position={[-1.0, 0.05, 0]}>
          <boxGeometry args={[0.035, 0.02, 2.25]} />
          <Glow color={C.gold} />
        </mesh>
        <mesh position={[1.0, 0.05, 0]}>
          <boxGeometry args={[0.035, 0.02, 2.25]} />
          <Glow color={C.gold} />
        </mesh>
      </group>

      {/* Antennae */}
      <mesh position={[1.22, 3.8, -1.3]}>
        <cylinderGeometry args={[0.035, 0.05, 1.55, 6]} />
        <Surface color={C.creamDim} />
      </mesh>
      <mesh position={[1.22, 4.62, -1.3]}>
        <sphereGeometry args={[0.11, 6, 4]} />
        <Glow color={accent} />
      </mesh>
      <mesh position={[1.62, 3.55, -1.3]}>
        <cylinderGeometry args={[0.03, 0.04, 1.0, 6]} />
        <Surface color={C.creamDim} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* 05 · SIGNAL — a comms mast with a large dish and signal rings.     */
/* ------------------------------------------------------------------ */
function SignalModel({ accent }: { accent: string }) {
  return (
    <group>
      {/* Equipment housings */}
      <mesh position={[0, 0.8, -0.7]}>
        <boxGeometry args={[2.3, 1.06, 1.6]} />
        <Surface color={C.creamDim} />
      </mesh>
      <mesh position={[0, 0.92, 0.12]}>
        <boxGeometry args={[1.5, 0.42, 0.05]} />
        <Glow color={accent} />
      </mesh>
      {[-0.45, 0, 0.45].map((x) => (
        <mesh key={x} position={[x, 1.16, 0.13]}>
          <boxGeometry args={[0.22, 0.1, 0.05]} />
          <Surface color={C.dark} />
        </mesh>
      ))}
      <mesh position={[-1.55, 0.66, 0.62]}>
        <boxGeometry args={[1.12, 0.78, 1.04]} />
        <Surface color={C.darkSoft} />
      </mesh>
      <mesh position={[-1.55, 1.07, 0.62]}>
        <boxGeometry args={[0.66, 0.09, 0.6]} />
        <Glow color={accent} />
      </mesh>

      {/* Mast */}
      <mesh position={[0, 3.05, -0.65]}>
        <cylinderGeometry args={[0.13, 0.3, 5.6, 6]} />
        <Surface color={C.creamDim} />
      </mesh>
      {[1.5, 2.35, 3.25, 3.95].map((y, i) => (
        <mesh key={y} position={[0, y, -0.65]}>
          <boxGeometry args={[0.92 - i * 0.13, 0.08, 0.08]} />
          <Surface color={C.creamDim} />
        </mesh>
      ))}
      <mesh position={[0, 2.05, -0.65]}>
        <cylinderGeometry args={[0.34, 0.34, 0.15, 6]} />
        <Glow color={accent} />
      </mesh>
      <mesh position={[0, 5.95, -0.65]}>
        <sphereGeometry args={[0.2, 8, 6]} />
        <Glow color={accent} />
      </mesh>

      {/* Dish */}
      <group position={[0, 4.4, -0.15]} rotation={[1.12, 0, 0]}>
        <mesh>
          <sphereGeometry args={[1.55, 12, 5, 0, TAU, 0, Math.PI * 0.34]} />
          <Surface color={C.cream} side={THREE.DoubleSide} roughness={0.62} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.747, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.36, 0.055, 4, 18]} />
          <Glow color={accent} />
        </mesh>
        <mesh position={[0, 0.62, 0]}>
          <cylinderGeometry args={[0.035, 0.045, 1.24, 5]} />
          <Surface color={C.darkSoft} />
        </mesh>
        <mesh position={[0, 1.26, 0]}>
          <sphereGeometry args={[0.15, 6, 5]} />
          <Glow color={accent} />
        </mesh>
        <mesh position={[0, -0.48, 0]}>
          <cylinderGeometry args={[0.19, 0.25, 0.8, 6]} />
          <Surface color={C.darkSoft} />
        </mesh>
      </group>

      {/* Signal arcs */}
      {[2.72, 3.22].map((y, i) => (
        <mesh key={y} position={[0, y, -0.65]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.95 + i * 0.42, 0.028, 4, 28]} />
          <Glow color={accent} opacity={0.38 - i * 0.1} />
        </mesh>
      ))}

      {/* Cable drum */}
      <mesh position={[1.95, 0.62, 0.8]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.5, 0.5, 0.3, 10]} />
        <Surface color={C.darkSoft} />
      </mesh>
      <mesh position={[1.95, 0.62, 0.8]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.24, 0.24, 0.34, 8]} />
        <Glow color={accent} opacity={0.85} />
      </mesh>
    </group>
  );
}

function BaseModel({ id, accent }: { id: BaseId; accent: string }) {
  switch (id) {
    case "origin":
      return <OriginModel accent={accent} />;
    case "payload":
      return <PayloadModel accent={accent} />;
    case "toolkit":
      return <ToolkitModel accent={accent} />;
    case "logbook":
      return <LogbookModel accent={accent} />;
    case "signal":
      return <SignalModel accent={accent} />;
  }
}

interface LabelledBaseProps {
  base: BaseInfo;
  visited: boolean;
  isNext: boolean;
  fontsReady: boolean;
  registerRing: (id: BaseId, mesh: THREE.Mesh | null) => void;
  registerDiamond: (id: BaseId, mesh: THREE.Mesh | null) => void;
  registerBeam: (id: BaseId, material: THREE.MeshBasicMaterial | null) => void;
}

function LabelledBase({
  base,
  visited,
  isNext,
  fontsReady,
  registerRing,
  registerDiamond,
  registerBeam,
}: LabelledBaseProps) {
  const yaw = Math.atan2(-base.position[0], -base.position[1]);
  const beamHeight = base.labelY - 1.6;
  const ringOpacity = visited ? 0.1 : isNext ? 0.62 : 0.34;
  const labelTexture = fontsReady ? getLabelTexture(base) : null;

  return (
    <group position={[base.position[0], 0, base.position[1]]}>
      <Pad accent={base.accent} />

      <group rotation={[0, yaw, 0]}>
        <BaseModel id={base.id} accent={base.accent} />
      </group>

      {/* Dock ring: crossing it triggers the info panel. */}
      <mesh
        ref={(mesh) => {
          registerRing(base.id, mesh);
        }}
        position={[0, 0.035, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={2}
      >
        <ringGeometry args={[base.dockRadius - 0.105, base.dockRadius, 72]} />
        <meshBasicMaterial
          color={base.accent}
          transparent
          opacity={ringOpacity}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Beacon beam */}
      <mesh position={[0, 0.25 + beamHeight / 2, -1.25]} renderOrder={3}>
        <cylinderGeometry args={[0.12, 0.5, beamHeight, 8, 1, true]} />
        <meshBasicMaterial
          ref={(material) => {
            registerBeam(base.id, material);
          }}
          color={base.accent}
          transparent
          opacity={0.13}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Floating waypoint marker */}
      <mesh
        ref={(mesh) => {
          registerDiamond(base.id, mesh);
        }}
        position={[0, base.labelY - 1.35, -1.25]}
      >
        <octahedronGeometry args={[0.23, 0]} />
        <meshBasicMaterial color={base.accent} toneMapped={false} />
      </mesh>

      {labelTexture && (
        <sprite position={[0, base.labelY, 0]} scale={[5.7, 1.78, 1]} renderOrder={10}>
          <spriteMaterial
            map={labelTexture}
            transparent
            depthTest={false}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      )}
    </group>
  );
}

export function Bases({ visited, nextBaseId }: { visited: BaseId[]; nextBaseId: BaseId | null }) {
  const ringRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const diamondRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const beamMats = useRef<Record<string, THREE.MeshBasicMaterial | null>>({});
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    let alive = true;
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts?.ready) {
      fonts.ready.then(() => {
        if (alive) setFontsReady(true);
      });
    } else {
      setFontsReady(true);
    }
    return () => {
      alive = false;
    };
  }, []);

  const registerRing = useMemo(
    () => (id: BaseId, mesh: THREE.Mesh | null) => {
      ringRefs.current[id] = mesh;
    },
    [],
  );
  const registerDiamond = useMemo(
    () => (id: BaseId, mesh: THREE.Mesh | null) => {
      diamondRefs.current[id] = mesh;
    },
    [],
  );
  const registerBeam = useMemo(
    () => (id: BaseId, material: THREE.MeshBasicMaterial | null) => {
      beamMats.current[id] = material;
    },
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    for (let i = 0; i < bases.length; i += 1) {
      const base = bases[i];
      const ring = ringRefs.current[base.id];
      if (ring) {
        const scale = 1 + Math.sin(t * 1.7 + i * 1.3) * 0.014;
        ring.scale.set(scale, scale, 1);
      }
      const diamond = diamondRefs.current[base.id];
      if (diamond) {
        diamond.rotation.y = t * 1.05 + i;
        diamond.position.y = base.labelY - 1.35 + Math.sin(t * 1.5 + i * 0.9) * 0.12;
      }
      const beam = beamMats.current[base.id];
      if (beam) {
        beam.opacity = 0.12 + Math.sin(t * 1.2 + i) * 0.04;
      }
    }
  });

  return (
    <group>
      {bases.map((base) => (
        <LabelledBase
          key={base.id}
          base={base}
          visited={visited.includes(base.id)}
          isNext={nextBaseId === base.id}
          fontsReady={fontsReady}
          registerRing={registerRing}
          registerDiamond={registerDiamond}
          registerBeam={registerBeam}
        />
      ))}
    </group>
  );
}
