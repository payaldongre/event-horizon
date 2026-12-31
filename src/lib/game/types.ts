import type { RefObject } from "react";
import type * as THREE from "three";
import type { BaseId } from "@content/profile";

export interface HudRefs {
  speed: RefObject<HTMLSpanElement | null>;
  heading: RefObject<HTMLSpanElement | null>;
  coords: RefObject<HTMLSpanElement | null>;
  next: RefObject<HTMLSpanElement | null>;
  roverDot: RefObject<HTMLDivElement | null>;
  roverArrow: RefObject<HTMLSpanElement | null>;
}

export interface SimState {
  x: number;
  z: number;
  yaw: number;
  speed: number;
  steer: number;
  throttle: number;
  wheelSpin: number;
  boost: number;

  camYaw: number;
  camDist: number;
  lookYaw: number;
  lookPitch: number;
  camHeight: number;
  camPos: THREE.Vector3;
  camTarget: THREE.Vector3;
  camFov: number;

  autoLocked: boolean;
  lastDocked: BaseId | null;
  dismissed: BaseId | null;

  hudSpeed: number;
  hudHeading: string;
  hudX: number;
  hudZ: number;
  hudNext: string;
  hudTimer: number;
}
