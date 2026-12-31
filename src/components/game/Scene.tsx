"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { gameCopy } from "@content/game";
import { bases, getBase, type BaseId, type BaseInfo } from "@content/profile";
import { Bases } from "./Stations";
import { controls, type DriveReadout } from "@/lib/game/input";
import { DustTrail, RoverModel } from "./Rover";
import { World } from "./Terrain";
import type { HudRefs, SimState } from "@/lib/game/types";
import {
  BOOST_SPEED,
  bearingFromYaw,
  clamp,
  COLLIDERS,
  damp,
  dampAngle,
  mapPercent,
  MAX_SPEED,
  moveToward,
  REVERSE_SPEED,
  ROVER_RADIUS,
  START,
  TURN_RATE,
  WHEEL_RADIUS,
  WORLD_RADIUS,
} from "@/lib/game/world";

const CAM_DIST = 11.6;
const CAM_HEIGHT = 5.5;
const CAM_LOOK_AHEAD = 2.4;

const INIT_FX = Math.sin(START.yaw);
const INIT_FZ = Math.cos(START.yaw);
const INIT_CAM_POS = new THREE.Vector3(START.x - INIT_FX * CAM_DIST, CAM_HEIGHT, START.z - INIT_FZ * CAM_DIST);
const INIT_CAM_TARGET = new THREE.Vector3(
  START.x + INIT_FX * CAM_LOOK_AHEAD,
  2.05,
  START.z + INIT_FZ * CAM_LOOK_AHEAD,
);

const CARDINALS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

export interface SceneProps {
  activeBaseId: BaseId | null;
  nextBaseId: BaseId | null;
  visited: BaseId[];
  isTouch: boolean;
  maxDpr: number;
  hud: HudRefs;
  onDock: (id: BaseId) => void;
}

function createInitialSim(): SimState {
  return {
    x: START.x,
    z: START.z,
    yaw: START.yaw,
    speed: 0,
    steer: 0,
    throttle: 0,
    wheelSpin: 0,
    boost: 0,

    camYaw: START.yaw,
    camDist: CAM_DIST,
    lookYaw: 0,
    lookPitch: 0,
    camHeight: CAM_HEIGHT,
    camPos: INIT_CAM_POS.clone(),
    camTarget: INIT_CAM_TARGET.clone(),
    camFov: 46,

    autoLocked: false,
    lastDocked: null,
    dismissed: null,

    hudSpeed: -1,
    hudHeading: "",
    hudX: Number.NaN,
    hudZ: Number.NaN,
    hudNext: "",
    hudTimer: 0,
  };
}

function Simulation({ activeBaseId, nextBaseId, visited, isTouch, hud, onDock }: Omit<SceneProps, "maxDpr">) {
  const simRef = useRef<SimState | null>(null);
  if (simRef.current === null) simRef.current = createInitialSim();

  const roverRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<Array<THREE.Group | null>>([]);

  const activeRef = useRef(activeBaseId);
  activeRef.current = activeBaseId;
  const nextBaseRef = useRef<BaseInfo | null>(null);
  nextBaseRef.current = nextBaseId ? getBase(nextBaseId) : null;
  const onDockRef = useRef(onDock);
  onDockRef.current = onDock;

  const readoutRef = useRef<DriveReadout>({ throttle: 0, steer: 0, boost: false });

  // Keyboard input: only drive keys are stored. Typing in a field is ignored.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!controls.enabled) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!controls.isDriveKey(event.code)) return;
      event.preventDefault();
      controls.keys.add(event.code);
    };
    const onKeyUp = (event: KeyboardEvent) => {
      controls.keys.delete(event.code);
    };
    const clear = () => controls.reset();
    const onVisibility = () => {
      if (document.hidden) controls.reset();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // React state changes only when a panel opens or closes. The frame loop
  // reacts to those changes through this small sync.
  useEffect(() => {
    const sim = simRef.current;
    if (!sim) return;
    if (activeBaseId !== null) {
      sim.autoLocked = true;
    } else {
      if (sim.lastDocked) sim.dismissed = sim.lastDocked;
      sim.lastDocked = null;
      sim.autoLocked = false;
    }
  }, [activeBaseId]);

  useEffect(() => {
    if (controls.enabled) {
      controls.touchBoost = false;
    }
  }, [activeBaseId]);

  useFrame((root, rawDelta) => {
    const sim = simRef.current;
    if (!sim) return;

    const delta = Math.min(rawDelta, 0.05);
    const elapsed = root.clock.elapsedTime;
    const rover = roverRef.current;
    const body = bodyRef.current;
    const active = controls.enabled;
    const locked = activeRef.current !== null;

    // ----- Input (refs only, no React state) -----
    const readout = readoutRef.current;
    readout.throttle = 0;
    readout.steer = 0;
    readout.boost = false;
    if (active && !locked) {
      controls.read(readout);
    }
    const throttle = readout.throttle;
    const steer = active && !locked ? readout.steer : 0;
    const wantBoost = readout.boost && throttle > 0.05;
    sim.throttle = throttle;

    // ----- Longitudinal motion -----
    let targetSpeed = 0;
    if (active && !locked) {
      if (throttle > 0.05) targetSpeed = (wantBoost ? BOOST_SPEED : MAX_SPEED) * throttle;
      else if (throttle < -0.05) targetSpeed = REVERSE_SPEED * throttle;
    }
    const reversingInput = sim.speed * targetSpeed < -0.01;
    let rate: number;
    if (!active || locked) rate = 60;
    else if (targetSpeed === 0) rate = 9.5;
    else if (reversingInput) rate = 15;
    else rate = wantBoost ? 10.5 : 8.5;
    sim.speed = moveToward(sim.speed, targetSpeed, rate * delta);

    // ----- Steering -----
    sim.steer = damp(sim.steer, steer, 9, delta);
    const speedRatio = clamp(Math.abs(sim.speed) / MAX_SPEED, 0, 1.15);
    const reversing = sim.speed < -0.15;
    const turnAuthority = 0.5 + 0.5 * Math.min(speedRatio, 1);
    if (steer !== 0) {
      sim.yaw += sim.steer * TURN_RATE * turnAuthority * delta * (reversing ? -1 : 1);
    }

    // ----- Simple colliders: circles for bases and boulders, one circle for the basin -----
    const fx = Math.sin(sim.yaw);
    const fz = Math.cos(sim.yaw);
    const prevX = sim.x;
    const prevZ = sim.z;
    let nx = prevX + fx * sim.speed * delta;
    let nz = prevZ + fz * sim.speed * delta;
    let collided = false;

    for (let i = 0; i < COLLIDERS.length; i += 1) {
      const collider = COLLIDERS[i];
      const minDist = collider.r + ROVER_RADIUS;
      const dx = nx - collider.x;
      const dz = nz - collider.z;
      if (Math.abs(dx) > minDist || Math.abs(dz) > minDist) continue;
      const distSq = dx * dx + dz * dz;
      if (distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq) || 0.0001;
        nx = collider.x + (dx / dist) * minDist;
        nz = collider.z + (dz / dist) * minDist;
        collided = true;
      }
    }

    const radial = Math.hypot(nx, nz);
    if (radial > WORLD_RADIUS) {
      const k = WORLD_RADIUS / radial;
      nx *= k;
      nz *= k;
      collided = true;
    }

    if (collided) {
      const intended = Math.abs(sim.speed) * delta;
      const actual = Math.hypot(nx - prevX, nz - prevZ);
      if (intended > 0.0001 && actual < intended * 0.55) {
        sim.speed *= 0.62;
      }
    }

    sim.x = nx;
    sim.z = nz;
    sim.boost = damp(sim.boost, wantBoost && Math.abs(sim.speed) > 1 ? 1 : 0, 6, delta);
    sim.wheelSpin += (sim.speed / WHEEL_RADIUS) * delta;

    // ----- Rover visuals -----
    if (rover) {
      rover.position.set(sim.x, 0, sim.z);
      rover.rotation.y = sim.yaw;
    }
    if (body) {
      const lean = -sim.steer * Math.min(speedRatio, 1) * 0.085 * (reversing ? -1 : 1);
      body.rotation.z = damp(body.rotation.z, lean, 7, delta);
      body.rotation.x = damp(body.rotation.x, -throttle * 0.02, 6, delta);
      body.position.y = Math.sin(sim.wheelSpin * 0.8) * 0.012 * Math.min(speedRatio, 1) + Math.sin(elapsed * 2.2) * 0.004;
    }
    const wheels = wheelRefs.current;
    for (let i = 0; i < wheels.length; i += 1) {
      const wheel = wheels[i];
      if (wheel) wheel.rotation.x = sim.wheelSpin;
    }

    // ----- Chase camera -----
    const aspect = root.size.width / Math.max(root.size.height, 1);
    const portrait = aspect < 0.78;
    const panelOpen = activeRef.current !== null;

    // Touch look drag: orbit the camera around the rover while the finger
    // moves, then ease it back behind the rover on release.
    const dragX = clamp(controls.lookDX, -90, 90);
    const dragY = clamp(controls.lookDY, -60, 60);
    controls.lookDX = 0;
    controls.lookDY = 0;
    if (active && !locked && controls.lookTouch) {
      sim.lookYaw = clamp(sim.lookYaw - dragX * 0.0065, -2.4, 2.4);
      sim.lookPitch = clamp(sim.lookPitch + dragY * 0.012, -1.8, 3.4);
    } else if (sim.lookYaw !== 0 || sim.lookPitch !== 0) {
      sim.lookYaw = damp(sim.lookYaw, 0, 3.4, delta);
      sim.lookPitch = damp(sim.lookPitch, 0, 3.4, delta);
      if (Math.abs(sim.lookYaw) < 0.001) sim.lookYaw = 0;
      if (Math.abs(sim.lookPitch) < 0.001) sim.lookPitch = 0;
    }

    const targetCamYaw =
      sim.yaw + sim.lookYaw + (panelOpen ? -0.3 : -sim.steer * 0.09 * Math.min(speedRatio, 1));
    sim.camYaw = dampAngle(sim.camYaw, targetCamYaw, panelOpen ? 1.3 : 2.6, delta);

    const targetDist =
      CAM_DIST +
      (wantBoost ? 0.9 : 0) +
      (isTouch ? 1.1 : 0) +
      (portrait ? 3.4 : aspect < 1 ? 1.1 : 0) +
      (panelOpen && !portrait ? 1.0 : 0);
    const targetHeight =
      CAM_HEIGHT +
      (isTouch ? 0.7 : 0) +
      (portrait ? 1.1 : 0) +
      (panelOpen && !portrait ? 0.35 : 0) +
      sim.lookPitch;
    sim.camDist = damp(sim.camDist, targetDist, 2.4, delta);
    sim.camHeight = damp(sim.camHeight, targetHeight, 2.4, delta);

    const cfx = Math.sin(sim.camYaw);
    const cfz = Math.cos(sim.camYaw);
    sim.camPos.x = damp(sim.camPos.x, sim.x - cfx * sim.camDist, 4.9, delta);
    sim.camPos.y = damp(sim.camPos.y, sim.camHeight, 4.9, delta);
    sim.camPos.z = damp(sim.camPos.z, sim.z - cfz * sim.camDist, 4.9, delta);

    // With the desktop panel open, aim to the right of the rover so the rover
    // and its base stay in the uncovered left part of the screen.
    const panelShift = panelOpen && !portrait && root.size.width >= 1000 ? 3.8 : 0;
    const lookX = sim.x + fx * CAM_LOOK_AHEAD + -Math.cos(sim.yaw) * panelShift;
    const lookZ = sim.z + fz * CAM_LOOK_AHEAD + Math.sin(sim.yaw) * panelShift;
    sim.camTarget.x = damp(sim.camTarget.x, lookX, 6.2, delta);
    sim.camTarget.y = damp(sim.camTarget.y, 2.05, 6.2, delta);
    sim.camTarget.z = damp(sim.camTarget.z, lookZ, 6.2, delta);

    const camera = root.camera as THREE.PerspectiveCamera;
    camera.position.copy(sim.camPos);
    camera.lookAt(sim.camTarget);

    const targetFov = wantBoost ? 51 : portrait ? 52 : 46;
    sim.camFov = damp(sim.camFov, targetFov, 3, delta);
    if (Math.abs(camera.fov - sim.camFov) > 0.02) {
      camera.fov = sim.camFov;
      camera.updateProjectionMatrix();
    }

    // ----- Docking: crossing a base ring opens its panel -----
    if (active && !sim.autoLocked && activeRef.current === null) {
      if (sim.dismissed) {
        const dismissed = getBase(sim.dismissed);
        const away = Math.hypot(sim.x - dismissed.position[0], sim.z - dismissed.position[1]);
        if (away > dismissed.dockRadius + 1.0) sim.dismissed = null;
      }

      for (let i = 0; i < bases.length; i += 1) {
        const base = bases[i];
        if (sim.dismissed === base.id) continue;
        const dx = sim.x - base.position[0];
        const dz = sim.z - base.position[1];
        if (dx * dx + dz * dz <= base.dockRadius * base.dockRadius) {
          sim.autoLocked = true;
          sim.lastDocked = base.id;
          controls.reset();
          onDockRef.current(base.id);
          break;
        }
      }
    }

    // ----- HUD: write to DOM nodes directly; React does not re-render here -----
    const speedNode = hud.speed.current;
    if (speedNode) {
      const kmh = Math.round(Math.abs(sim.speed) * 3.6);
      if (kmh !== sim.hudSpeed) {
        sim.hudSpeed = kmh;
        speedNode.textContent = kmh.toString().padStart(2, "0");
      }
    }

    const headingNode = hud.heading.current;
    if (headingNode) {
      const bearing = bearingFromYaw(sim.yaw);
      const cardinal = CARDINALS[Math.round(bearing / 45) % 8];
      if (cardinal !== sim.hudHeading) {
        sim.hudHeading = cardinal;
        headingNode.textContent = cardinal;
      }
    }

    const coordsNode = hud.coords.current;
    sim.hudTimer += delta;
    if (coordsNode && sim.hudTimer >= 0.1) {
      const rx = Math.round(sim.x * 10) / 10;
      const rz = Math.round(sim.z * 10) / 10;
      if (rx !== sim.hudX || rz !== sim.hudZ) {
        sim.hudX = rx;
        sim.hudZ = rz;
        coordsNode.textContent = `X ${rx >= 0 ? "+" : ""}${rx.toFixed(1)} · Z ${rz >= 0 ? "+" : ""}${rz.toFixed(1)}`;
      }
    }

    const nextNode = hud.next.current;
    if (nextNode) {
      const next = nextBaseRef.current;
      let nextText = gameCopy.scene.allDocked;
      if (next) {
        const distance = Math.max(0, Math.round(Math.hypot(next.position[0] - sim.x, next.position[1] - sim.z)));
        nextText = gameCopy.scene.nextBase(next.number, next.name, distance);
      }
      if (nextText !== sim.hudNext) {
        sim.hudNext = nextText;
        nextNode.textContent = nextText;
      }
    }

    const dot = hud.roverDot.current;
    if (dot) {
      const pos = mapPercent(sim.x, sim.z);
      dot.style.left = `${pos.left}%`;
      dot.style.top = `${pos.top}%`;
      const arrow = hud.roverArrow.current;
      if (arrow) arrow.style.transform = `rotate(${bearingFromYaw(sim.yaw)}deg)`;
    }
  });

  return (
    <>
      <World />
      <Bases visited={visited} nextBaseId={nextBaseId} />
      <group ref={roverRef} position={[START.x, 0, START.z]} rotation={[0, START.yaw, 0]}>
        <RoverModel bodyRef={bodyRef} wheelRefs={wheelRefs} />
      </group>
      <DustTrail simRef={simRef} />
    </>
  );
}

export default function Scene(props: SceneProps) {
  return (
    <Canvas
      dpr={[1, props.maxDpr]}
      shadows={false}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance", stencil: false, depth: true }}
      camera={{
        fov: 46,
        near: 0.1,
        far: 900,
        position: [INIT_CAM_POS.x, INIT_CAM_POS.y, INIT_CAM_POS.z],
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.04;
      }}
      style={{ touchAction: "none" }}
    >
      <Simulation
        activeBaseId={props.activeBaseId}
        nextBaseId={props.nextBaseId}
        visited={props.visited}
        isTouch={props.isTouch}
        hud={props.hud}
        onDock={props.onDock}
      />
    </Canvas>
  );
}
