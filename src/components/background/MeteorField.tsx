"use client";

import { useEffect, useRef } from "react";

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  width: number;
  trail: number;
  warm: number;
}

/**
 * Occasional meteors behind the portfolio content.
 * One streak most of the time, sometimes two or three close together, at
 * random intervals and positions. It is a small 2D canvas fixed above the
 * background and below the content, so it works with or without WebGL.
 */
export function MeteorField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    let disposed = false;
    let running = false;
    let raf = 0;
    let last = 0;
    let width = 1;
    let height = 1;
    let nextSpawn = 0;
    const meteors: Meteor[] = [];

    const lowPower =
      (navigator.hardwareConcurrency ?? 8) <= 4 ||
      ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;

    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const makeMeteor = (delay: number): Meteor => {
      const speed = (lowPower ? 520 : 600) + Math.random() * 420;
      // Slanting down and to the right, with a little spread.
      const angle = 0.42 + Math.random() * 0.34;
      return {
        x: width * (-0.08 + Math.random() * 0.86),
        y: height * (-0.1 + Math.random() * 0.5),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        age: delay,
        life: 0.95 + Math.random() * 0.65,
        width: (0.9 + Math.random() * (lowPower ? 0.8 : 1.2)) * (width < 640 ? 0.85 : 1),
        trail: 0.11 + Math.random() * 0.09,
        warm: Math.random(),
      };
    };

    const draw = (m: Meteor, alpha: number) => {
      const tailX = m.x - m.vx * m.trail;
      const tailY = m.y - m.vy * m.trail;
      const grad = ctx.createLinearGradient(tailX, tailY, m.x, m.y);
      const r = Math.round(236 + m.warm * 16);
      const g = Math.round(196 + m.warm * 38);
      const b = Math.round(150 + m.warm * 66);
      grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
      grad.addColorStop(0.5, `rgba(${r},${g},${b},${0.45 * alpha})`);
      grad.addColorStop(1, `rgba(255,246,232,${alpha})`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = m.width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(m.x, m.y);
      ctx.stroke();

      ctx.fillStyle = `rgba(255,247,235,${alpha * 0.95})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.width * 1.15, 0, Math.PI * 2);
      ctx.fill();
    };

    const frame = (now: number) => {
      if (!running || disposed) return;
      const dt = Math.min(0.05, Math.max(0.004, (now - last) / 1000 || 0.016));
      last = now;

      if (now >= nextSpawn) {
        // 62% single, 24% pair, 14% trio, staggered slightly.
        const roll = Math.random();
        const count = roll < 0.62 ? 1 : roll < 0.86 ? 2 : 3;
        for (let i = 0; i < count; i += 1) {
          meteors.push(makeMeteor(-i * (0.16 + Math.random() * 0.32)));
        }
        nextSpawn = now + 1900 + Math.random() * 4200;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      for (let i = meteors.length - 1; i >= 0; i -= 1) {
        const m = meteors[i];
        m.age += dt;
        if (m.age > m.life) {
          meteors.splice(i, 1);
          continue;
        }
        if (m.age < 0) continue;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.x > width * 1.2 || m.y > height * 1.2) {
          meteors.splice(i, 1);
          continue;
        }
        const p = m.age / m.life;
        const fadeIn = Math.min(1, p / 0.12);
        const fadeOut = Math.min(1, (1 - p) / 0.32);
        draw(m, Math.max(0, fadeIn * fadeOut));
      }

      ctx.globalCompositeOperation = "source-over";
      if (meteors.length > 12) meteors.splice(0, meteors.length - 12);
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (disposed || running || reduced || document.hidden) return;
      running = true;
      last = performance.now();
      nextSpawn = last + 900 + Math.random() * 900;
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const sync = () => {
      if (reduced) {
        stop();
        meteors.length = 0;
        ctx.clearRect(0, 0, width, height);
      } else if (!document.hidden) {
        start();
      } else {
        stop();
      }
    };

    const onResize = () => resize();
    const onMotion = () => {
      reduced = motionQuery.matches;
      sync();
    };

    resize();
    sync();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", sync);
    motionQuery.addEventListener("change", onMotion);

    return () => {
      disposed = true;
      stop();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", sync);
      motionQuery.removeEventListener("change", onMotion);
    };
  }, []);

  return <canvas ref={canvasRef} className="meteor-canvas" aria-hidden="true" />;
}
