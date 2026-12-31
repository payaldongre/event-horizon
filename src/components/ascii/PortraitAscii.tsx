"use client";

import { useEffect, useRef } from "react";
import { ASCII_PORTRAIT } from "./asciiPortrait";

/**
 * ASCII portrait drawn from the approved text, character for character
 * (src/components/ascii/asciiPortrait.ts, a copy of reference/ascii-portrait.txt).
 *
 *  - The text is 140 columns wide. Every glyph keeps its place in the grid;
 *    the photo is not reconverted.
 *  - Two colours only: the accent (--ascii-bright) for `= + * #`, the dim tone
 *    (--ascii-dim) for `. : -`. Spaces stay empty.
 *  - The cell keeps the 7:11 width:height ratio. The grid is fitted inside the
 *    portrait box with that ratio, the same way `object-fit: contain` fits an
 *    image, and stays sharp on hi-DPI screens.
 *  - Cursor: glyphs near the pointer scatter a few pixels away from it and
 *    ease back when the pointer leaves. Touch works the same way. Reduced
 *    motion turns the scatter off. The base grid redraws only on load, font
 *    ready or resize.
 */

const CELL_RATIO = 7 / 11; // cell width / cell height
const ADVANCE = 0.6; // JetBrains Mono advance width, in em
const ACCENT = "=+*#";
const DIM = ".:-";
const DEFAULT_DIM = "rgba(124, 104, 93, 0.92)";
const DEFAULT_BRIGHT = "#f4b57d";

// Cursor scatter: radius in CSS px, push in CSS px.
const SCATTER = { radius: 96, push: 15, jitter: 1.35 };

const LINES = ASCII_PORTRAIT.split("\n");
const COLS = LINES.reduce((max, line) => Math.max(max, line.length), 0);
const ROWS = LINES.length;

interface ParsedColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

interface Cell {
  x: number;
  y: number;
  ch: string;
  color: string;
  jx: number;
  jy: number;
}

/** Accepts "#rgb", "#rrggbb" and "rgba(r, g, b, a)". */
function parseColor(input: string, fallback: ParsedColor): ParsedColor {
  const s = input.trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
  if (hex) {
    const h = hex[1];
    if (h.length === 3) {
      return {
        r: parseInt(h[0] + h[0], 16),
        g: parseInt(h[1] + h[1], 16),
        b: parseInt(h[2] + h[2], 16),
        a: 1,
      };
    }
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: 1,
    };
  }
  const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?\s*\)$/i.exec(s);
  if (m) {
    return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
  }
  return fallback;
}

function rgba(c: ParsedColor): string {
  return `rgba(${c.r | 0}, ${c.g | 0}, ${c.b | 0}, ${Math.max(0, Math.min(1, c.a)).toFixed(3)})`;
}

/** Small deterministic pseudo-random in [0, 1) from two cell indices. */
function cellRandom(r: number, c: number, salt: number): number {
  const v = Math.sin((r * 127.1 + c * 311.7 + salt * 74.7) * 1.13) * 43758.5453;
  return v - Math.floor(v);
}

export function PortraitAscii({ label }: { label: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let disposed = false;
    let cssW = 0;
    let cssH = 0;

    const styles = window.getComputedStyle(wrap);
    const dim = parseColor(
      styles.getPropertyValue("--ascii-dim"),
      parseColor(DEFAULT_DIM, { r: 124, g: 104, b: 93, a: 0.92 }),
    );
    const bright = parseColor(
      styles.getPropertyValue("--ascii-bright"),
      parseColor(DEFAULT_BRIGHT, { r: 244, g: 181, b: 125, a: 1 }),
    );
    // Two colours only: the dim tone and the bright accent.
    const dimStr = rgba(dim);
    const brightStr = rgba(bright);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;

    // Grid cells for the current size, plus cursor scatter state.
    let cells: Cell[] = [];
    let offX: Float32Array = new Float32Array(0);
    let offY: Float32Array = new Float32Array(0);
    let tgtX: Float32Array = new Float32Array(0);
    let tgtY: Float32Array = new Float32Array(0);
    let scatterActive = false;
    let raf = 0;
    let lastFrame = 0;
    let pointerDown = false;

    const paint = () => {
      if (disposed) return;
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < cells.length; i += 1) {
        const cell = cells[i];
        const ox = offX[i];
        const oy = offY[i];
        if (ox === 0 && oy === 0) {
          ctx.fillStyle = cell.color;
          ctx.fillText(cell.ch, cell.x, cell.y);
        }
      }
      // Scattered cells are drawn in a second pass so overlaps look natural.
      for (let i = 0; i < cells.length; i += 1) {
        const ox = offX[i];
        const oy = offY[i];
        if (ox === 0 && oy === 0) continue;
        const cell = cells[i];
        ctx.fillStyle = cell.color;
        ctx.fillText(cell.ch, cell.x + ox, cell.y + oy);
      }
    };

    const anyOffset = (): boolean => {
      for (let i = 0; i < offX.length; i += 1) {
        if (offX[i] !== 0 || offY[i] !== 0) return true;
        if (tgtX[i] !== 0 || tgtY[i] !== 0) return true;
      }
      return false;
    };

    const tick = (now: number) => {
      raf = 0;
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.004, (now - lastFrame) / 1000 || 0.016));
      lastFrame = now;
      const k = 1 - Math.exp(-(scatterActive ? 11 : 5.5) * dt);
      for (let i = 0; i < offX.length; i += 1) {
        offX[i] += (tgtX[i] - offX[i]) * k;
        offY[i] += (tgtY[i] - offY[i]) * k;
        if (!scatterActive) {
          if (Math.abs(offX[i]) < 0.05) offX[i] = 0;
          if (Math.abs(offY[i]) < 0.05) offY[i] = 0;
          tgtX[i] = 0;
          tgtY[i] = 0;
        }
      }
      paint();
      if (scatterActive || anyOffset()) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (raf || disposed) return;
      lastFrame = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const setTargets = (px: number, py: number) => {
      for (let i = 0; i < cells.length; i += 1) {
        const cell = cells[i];
        const dx = cell.x - px;
        const dy = cell.y - py;
        const d = Math.hypot(dx, dy);
        if (d >= SCATTER.radius) {
          tgtX[i] = 0;
          tgtY[i] = 0;
          continue;
        }
        const f = 1 - d / SCATTER.radius;
        const fall = f * f * (3 - 2 * f);
        const inv = d > 0.001 ? 1 / d : 0;
        const ax = d > 0.001 ? dx * inv : cell.jx;
        const ay = d > 0.001 ? dy * inv : cell.jy;
        tgtX[i] = (ax + cell.jx * SCATTER.jitter) * fall * SCATTER.push;
        tgtY[i] = (ay + cell.jy * SCATTER.jitter) * fall * SCATTER.push;
      }
    };

    const clearTargets = () => {
      for (let i = 0; i < tgtX.length; i += 1) {
        tgtX[i] = 0;
        tgtY[i] = 0;
      }
    };

    const localPoint = (event: PointerEvent): { x: number; y: number } => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reduced || !cells.length) return;
      if (event.pointerType === "touch" && !pointerDown) return;
      const p = localPoint(event);
      scatterActive = true;
      setTargets(p.x, p.y);
      wake();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (reduced || !cells.length) return;
      pointerDown = true;
      const p = localPoint(event);
      scatterActive = true;
      setTargets(p.x, p.y);
      wake();
    };
    const onPointerEnd = () => {
      pointerDown = false;
      scatterActive = false;
      clearTargets();
      if (anyOffset()) wake();
    };

    const drawStatic = () => {
      if (disposed) return;
      const rect = wrap.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (w < 40 || h < 40) return;
      if (w === cssW && h === cssH) return;
      cssW = w;
      cssH = h;

      // Fit the full grid inside the box, keeping the 7:11 cell ratio.
      const cellW = Math.min(cssW / COLS, cssH * CELL_RATIO / ROWS);
      const cellH = cellW / CELL_RATIO;
      const originX = (cssW - COLS * cellW) / 2;
      const originY = (cssH - ROWS * cellH) / 2;
      const fontSize = cellW / ADVANCE;

      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.font = `600 ${fontSize.toFixed(2)}px "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const next: Cell[] = [];
      for (let r = 0; r < ROWS; r += 1) {
        const line = LINES[r];
        const y = originY + (r + 0.5) * cellH;
        for (let c = 0; c < line.length; c += 1) {
          const ch = line[c];
          if (ch === " ") continue;
          const isAccent = ACCENT.includes(ch);
          const isDim = DIM.includes(ch);
          if (!isAccent && !isDim) continue;
          const angle = cellRandom(r, c, 1) * Math.PI * 2;
          const mag = 0.45 + cellRandom(r, c, 2) * 0.55;
          next.push({
            x: originX + (c + 0.5) * cellW,
            y,
            ch,
            color: isAccent ? brightStr : dimStr,
            jx: Math.cos(angle) * mag,
            jy: Math.sin(angle) * mag,
          });
        }
      }
      cells = next;
      offX = new Float32Array(cells.length);
      offY = new Float32Array(cells.length);
      tgtX = new Float32Array(cells.length);
      tgtY = new Float32Array(cells.length);
      paint();
      if (pointerDown || scatterActive) wake();
    };

    let started = false;
    const start = () => {
      if (disposed || started) return;
      started = true;
      drawStatic();
    };
    document.fonts?.ready.then(start, start);
    start();
    setTimeout(start, 1200); // draw even if the web font is slow

    const onResize = () => drawStatic();
    const resizeObserver = "ResizeObserver" in window ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(wrap);
    if (!resizeObserver) window.addEventListener("resize", onResize);

    const onMotion = () => {
      reduced = motionQuery.matches;
      if (reduced) {
        scatterActive = false;
        clearTargets();
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        offX.fill(0);
        offY.fill(0);
        paint();
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerEnd);
    canvas.addEventListener("pointercancel", onPointerEnd);
    canvas.addEventListener("pointerleave", onPointerEnd);
    motionQuery.addEventListener("change", onMotion);

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      if (!resizeObserver) window.removeEventListener("resize", onResize);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerEnd);
      canvas.removeEventListener("pointercancel", onPointerEnd);
      canvas.removeEventListener("pointerleave", onPointerEnd);
      motionQuery.removeEventListener("change", onMotion);
    };
  }, []);

  return (
    <div ref={wrapRef} className="ascii-wrap">
      <canvas ref={canvasRef} className="ascii-canvas" role="img" aria-label={label} />
    </div>
  );
}
