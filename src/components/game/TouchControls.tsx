"use client";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";
import { gameCopy } from "@content/game";
import { controls } from "@/lib/game/input";

const { touch } = gameCopy;

export function TouchControls() {
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const pointerId = useRef<number | null>(null);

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
    pointerId.current = null;
    controls.setJoystick(0, 0);
    moveKnob(0, 0);
  };

  useEffect(
    () => () => {
      controls.setJoystick(0, 0);
      controls.setTouchBoost(false);
    },
    [],
  );

  const onJoystickDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!controls.enabled) return;
    event.preventDefault();
    pointerId.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateJoystick(event.clientX, event.clientY);
  };

  const onJoystickMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== event.pointerId) return;
    event.preventDefault();
    updateJoystick(event.clientX, event.clientY);
  };

  const onJoystickEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerId.current !== event.pointerId) return;
    resetJoystick();
  };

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
