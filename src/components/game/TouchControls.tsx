"use client";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { gameCopy } from "@content/game";
import { controls } from "@/lib/game/input";

const { touch } = gameCopy;

/**
 * Touch driving controls, shown only on touch devices in landscape.
 * Left thumb: analog joystick (drag to steer and accelerate, release to stop).
 * Right thumb: drag anywhere on the right side to look around, plus the boost
 * button. Every control captures its own pointer, so the joystick, the look
 * drag and boost all work at the same time (multi-touch).
 */
export function TouchControls() {
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const joystickId = useRef<number | null>(null);
  const lookId = useRef<number | null>(null);
  const lookLast = useRef({ x: 0, y: 0 });

  const moveKnob = (dx: number, dy: number) => {
    if (knobRef.current) {
      knobRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    }
  };

  const updateJoystick = (clientX: number, clientY: number) => {
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const limit = rect.width * 0.3;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const len = Math.hypot(dx, dy);
    if (len > limit) {
      dx = (dx / len) * limit;
      dy = (dy / len) * limit;
    }
    controls.setJoystick(dx / limit, dy / limit);
    moveKnob(dx, dy);
  };

  const resetJoystick = () => {
    joystickId.current = null;
    controls.setJoystick(0, 0);
    moveKnob(0, 0);
  };

  const stopLook = () => {
    lookId.current = null;
    controls.lookTouch = false;
    controls.lookDX = 0;
    controls.lookDY = 0;
  };

  useEffect(
    () => () => {
      controls.setJoystick(0, 0);
      controls.setTouchBoost(false);
      controls.lookTouch = false;
      controls.lookDX = 0;
      controls.lookDY = 0;
    },
    [],
  );

  // ----- Joystick (left thumb) -----
  const onJoystickDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!controls.enabled) return;
    event.preventDefault();
    joystickId.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateJoystick(event.clientX, event.clientY);
  };

  const onJoystickMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (joystickId.current !== event.pointerId) return;
    event.preventDefault();
    updateJoystick(event.clientX, event.clientY);
  };

  const onJoystickEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (joystickId.current !== event.pointerId) return;
    resetJoystick();
  };

  // ----- Look drag (right thumb) -----
  const onLookDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!controls.enabled) return;
    if (lookId.current !== null) return;
    event.preventDefault();
    lookId.current = event.pointerId;
    lookLast.current = { x: event.clientX, y: event.clientY };
    controls.lookTouch = true;
    controls.lookDX = 0;
    controls.lookDY = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onLookMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (lookId.current !== event.pointerId) return;
    event.preventDefault();
    const dx = event.clientX - lookLast.current.x;
    const dy = event.clientY - lookLast.current.y;
    lookLast.current = { x: event.clientX, y: event.clientY };
    controls.addLook(dx, dy);
  };

  const onLookEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (lookId.current !== event.pointerId) return;
    stopLook();
  };

  // ----- Boost -----
  const onBoostDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!controls.enabled) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    controls.setTouchBoost(true);
  };

  const onBoostEnd = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    controls.setTouchBoost(false);
  };

  return (
    <div className="touch-controls" aria-label={touch.label}>
      <div
        className="touch-look"
        role="group"
        aria-label={touch.lookLabel}
        onPointerDown={onLookDown}
        onPointerMove={onLookMove}
        onPointerUp={onLookEnd}
        onPointerCancel={onLookEnd}
        onLostPointerCapture={onLookEnd}
      >
        <span className="touch-look__hint" aria-hidden="true">
          {touch.look}
        </span>
      </div>

      <div className="touch-joystick-wrap">
        <span className="touch-joystick__hint">{touch.hint}</span>
        <div
          ref={baseRef}
          className="touch-joystick"
          role="group"
          aria-label={touch.joystick}
          onPointerDown={onJoystickDown}
          onPointerMove={onJoystickMove}
          onPointerUp={onJoystickEnd}
          onPointerCancel={onJoystickEnd}
          onLostPointerCapture={onJoystickEnd}
        >
          <span className="touch-joystick__ticks" aria-hidden="true" />
          <div ref={knobRef} className="touch-joystick__knob" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>

      <button
        type="button"
        className="touch-boost"
        aria-label={touch.boostLabel}
        onPointerDown={onBoostDown}
        onPointerUp={onBoostEnd}
        onPointerCancel={onBoostEnd}
        onLostPointerCapture={() => controls.setTouchBoost(false)}
        onContextMenu={(event) => event.preventDefault()}
      >
        <strong>{touch.boost}</strong>
        <small>{touch.hold}</small>
      </button>
    </div>
  );
}
