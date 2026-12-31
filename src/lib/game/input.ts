/**
 * Drive input lives outside React. The simulation reads these fields every
 * frame, so holding a key or dragging the joystick never triggers a render.
 */

export interface DriveReadout {
  throttle: number;
  steer: number;
  boost: boolean;
}

const DRIVE_KEYS = new Set([
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "ArrowUp",
  "ArrowLeft",
  "ArrowDown",
  "ArrowRight",
  "Space",
  "ShiftLeft",
  "ShiftRight",
]);

export const controls = {
  enabled: false,
  keys: new Set<string>(),
  joyX: 0, // -1 left … +1 right
  joyY: 0, // -1 forward … +1 reverse
  touchBoost: false,
  // Camera look drag (touch). Pixel deltas pile up here until the next frame.
  lookDX: 0,
  lookDY: 0,
  lookTouch: false,

  reset(): void {
    this.keys.clear();
    this.joyX = 0;
    this.joyY = 0;
    this.touchBoost = false;
    this.lookDX = 0;
    this.lookDY = 0;
    this.lookTouch = false;
  },

  setJoystick(x: number, y: number): void {
    this.joyX = x;
    this.joyY = y;
  },

  setTouchBoost(active: boolean): void {
    this.touchBoost = active;
  },

  addLook(dx: number, dy: number): void {
    this.lookDX += dx;
    this.lookDY += dy;
  },

  isDriveKey(code: string): boolean {
    return DRIVE_KEYS.has(code);
  },

  read(out: DriveReadout): DriveReadout {
    const keys = this.keys;
    const keyThrottle =
      (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
    const keySteer =
      (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0) - (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0);

    out.throttle = Math.max(-1, Math.min(1, keyThrottle - this.joyY));
    out.steer = Math.max(-1, Math.min(1, keySteer - this.joyX));
    out.boost = keys.has("Space") || keys.has("ShiftLeft") || keys.has("ShiftRight") || this.touchBoost;
    return out;
  },
};
