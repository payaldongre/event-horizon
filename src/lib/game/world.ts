import { bases } from "@content/profile";

export const TAU = Math.PI * 2;
export const WORLD_RADIUS = 31.5;
export const MAP_HALF = 30;
export const ROVER_RADIUS = 0.82;
export const MAX_SPEED = 8.4;
export const BOOST_SPEED = 12.2;
export const REVERSE_SPEED = 4.2;
export const TURN_RATE = 1.95;
export const WHEEL_RADIUS = 0.38;

export interface StartState {
  x: number;
  z: number;
  yaw: number;
}

/** Rover starts on the south side of the basin, angled toward Base 01. */
export const START: StartState = {
  x: 0,
  z: 20,
  yaw: Math.PI + 0.62,
};

export interface Collider {
  x: number;
  z: number;
  r: number;
  kind: "base" | "rock";
}

export interface RockInstance {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  rx: number;
  ry: number;
  rz: number;
  color: string;
}

export interface MesaInstance {
  x: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  ry: number;
  color: string;
}

export function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

export function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export function dampAngle(current: number, target: number, lambda: number, dt: number): number {
  let diff = (target - current + Math.PI) % TAU;
  if (diff < 0) diff += TAU;
  diff -= Math.PI;
  return current + diff * (1 - Math.exp(-lambda * dt));
}

export function moveToward(value: number, target: number, maxDelta: number): number {
  if (Math.abs(target - value) <= maxDelta) return target;
  return value + Math.sign(target - value) * maxDelta;
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Bearing in degrees, clockwise from north (-Z). */
export function bearingFromYaw(yaw: number): number {
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  const degrees = (Math.atan2(fx, -fz) * 180) / Math.PI;
  return (degrees + 360) % 360;
}

export function mapPercent(x: number, z: number): { left: number; top: number } {
  return {
    left: clamp(((x + MAP_HALF) / (MAP_HALF * 2)) * 100, 2, 98),
    top: clamp(((z + MAP_HALF) / (MAP_HALF * 2)) * 100, 2, 98),
  };
}

function hash2(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

/**
 * The playable basin is flat (height 0). Terrain only rises outside the
 * drive boundary, so the rover never needs height or slope collision.
 */
export function terrainHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  if (r <= 31.6) return 0;
  const rim = smoothstep(31.6, 78, r);
  const shoulder = smoothstep(31.6, 38, r) * (valueNoise(x * 0.17, z * 0.17) - 0.5) * 1.1;
  const ridges =
    rim * (4.4 + valueNoise(x * 0.045 + 9, z * 0.045 - 4) * 7.2 + valueNoise(x * 0.11, z * 0.11) * 2.2);
  return Math.max(0, shoulder + ridges);
}

function mulberry32(seed: number): () => number {
  let t = seed;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function distanceToSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number,
): number {
  const abx = bx - ax;
  const abz = bz - az;
  const lengthSq = abx * abx + abz * abz;
  const t = lengthSq === 0 ? 0 : clamp(((px - ax) * abx + (pz - az) * abz) / lengthSq, 0, 1);
  return Math.hypot(px - (ax + abx * t), pz - (az + abz * t));
}

/** Straight legs of the suggested loop: start → 01 → 02 → 03 → 04 → 05 → start. */
const ROUTE_SEGMENTS: Array<[number, number, number, number]> = (() => {
  const points: Array<[number, number]> = [[START.x, START.z], ...bases.map((b) => b.position)];
  const last = points[points.length - 1];
  points.push([START.x, START.z]);
  const segments: Array<[number, number, number, number]> = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    segments.push([points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]]);
  }
  // Close the loop from the last base back to the start.
  segments[segments.length - 1] = [last[0], last[1], START.x, START.z];
  return segments;
})();

function routeDistance(x: number, z: number): number {
  let best = Infinity;
  for (const [ax, az, bx, bz] of ROUTE_SEGMENTS) {
    const d = distanceToSegment(x, z, ax, az, bx, bz);
    if (d < best) best = d;
  }
  return best;
}

function nearBase(x: number, z: number, padding: number): boolean {
  for (const base of bases) {
    if (Math.hypot(x - base.position[0], z - base.position[1]) < base.colliderRadius + padding) {
      return true;
    }
  }
  return false;
}

const ROCK_COLORS = ["#7c3f30", "#66382e", "#8c4734", "#55302a", "#964e37"];
const RIM_ROCK_COLORS = ["#824332", "#6d392c", "#994d37", "#5d342c"];
export interface GeneratedWorld {
  rocks: RockInstance[];
  mesas: MesaInstance[];
  colliders: Collider[];
}

function generateWorld(): GeneratedWorld {
  const rand = mulberry32(41027);
  const rocks: RockInstance[] = [];
  const mesas: MesaInstance[] = [];

  const colliders: Collider[] = bases.map((base) => ({
    x: base.position[0],
    z: base.position[1],
    r: base.colliderRadius,
    kind: "base" as const,
  }));

  // Small pebbles: decoration only, no collision. Kept clear of pads and routes.
  let placed = 0;
  let guard = 0;
  while (placed < 280 && guard < 3000) {
    guard += 1;
    const angle = rand() * TAU;
    const radius = 2.5 + Math.sqrt(rand()) * 33;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const size = 0.1 + Math.pow(rand(), 1.7) * 0.34;
    if (nearBase(x, z, 1.9) || routeDistance(x, z) < 0.75) continue;
    if (Math.hypot(x - START.x, z - START.z) < 4) continue;
    const sx = size * (0.85 + rand() * 0.6);
    const sy = size * (0.55 + rand() * 0.5);
    const sz = size * (0.85 + rand() * 0.65);
    rocks.push({
      x,
      y: terrainHeight(x, z) + sy * 0.28,
      z,
      sx,
      sy,
      sz,
      rx: rand() * 0.5,
      ry: rand() * TAU,
      rz: rand() * 0.5,
      color: ROCK_COLORS[Math.floor(rand() * ROCK_COLORS.length)],
    });
    placed += 1;
  }

  // Large boulders: simple circular colliders, never on the suggested route.
  placed = 0;
  guard = 0;
  while (placed < 44 && guard < 2000) {
    guard += 1;
    const angle = rand() * TAU;
    const radius = 6.5 + Math.sqrt(rand()) * 24.5;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const size = 0.55 + rand() * rand() * 0.85;
    if (nearBase(x, z, 4.4) || routeDistance(x, z) < 2.5 + size) continue;
    if (Math.hypot(x - START.x, z - START.z) < 6) continue;
    const sx = size * (0.88 + rand() * 0.35);
    const sy = size * (0.65 + rand() * 0.5);
    const sz = size * (0.88 + rand() * 0.4);
    rocks.push({
      x,
      y: terrainHeight(x, z) + sy * 0.34,
      z,
      sx,
      sy,
      sz,
      rx: (rand() - 0.5) * 0.4,
      ry: rand() * TAU,
      rz: (rand() - 0.5) * 0.4,
      color: ROCK_COLORS[Math.floor(rand() * ROCK_COLORS.length)],
    });
    colliders.push({
      x,
      z,
      r: Math.max(sx, sz) * 0.72 + 0.2,
      kind: "rock",
    });
    placed += 1;
  }

  // Boulders that dress the rising rim, outside the drive boundary.
  placed = 0;
  guard = 0;
  while (placed < 64 && guard < 1000) {
    guard += 1;
    const angle = rand() * TAU;
    const radius = 32.5 + rand() * 10.5;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const size = 0.9 + rand() * 1.6;
    const sx = size * (0.85 + rand() * 0.4);
    const sy = size * (0.6 + rand() * 0.45);
    const sz = size * (0.85 + rand() * 0.45);
    rocks.push({
      x,
      y: terrainHeight(x, z) + sy * 0.25,
      z,
      sx,
      sy,
      sz,
      rx: (rand() - 0.5) * 0.5,
      ry: rand() * TAU,
      rz: (rand() - 0.5) * 0.5,
      color: RIM_ROCK_COLORS[Math.floor(rand() * RIM_ROCK_COLORS.length)],
    });
    placed += 1;
  }

  // Distant low-poly mesas on the horizon. No collision, no shadows.
  const mesaColors = ["#984836", "#a5523e", "#874134", "#ad5a43", "#924535"];
  for (let i = 0; i < 24; i += 1) {
    const angle = (i / 24) * TAU + (rand() - 0.5) * 0.16;
    const radius = 90 + rand() * 58;
    const width = 8 + rand() * 11;
    const height = 6 + rand() * 12;
    const depth = 5 + rand() * 7;
    mesas.push({
      x: Math.cos(angle) * radius,
      z: Math.sin(angle) * radius,
      sx: width,
      sy: height,
      sz: depth,
      ry: rand() * TAU,
      color: mesaColors[Math.floor(rand() * mesaColors.length)],
    });
  }

  return { rocks, mesas, colliders };
}

export const WORLD: GeneratedWorld = generateWorld();
export const COLLIDERS = WORLD.colliders;
export const ROCK_COUNT = WORLD.rocks.length;
