"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Two-colour ASCII portrait drawn by character density.
 *
 *  - The cutout is cropped to a 4:5 bust view with the face zoomed in, then
 *    sampled per grid cell (about 100 columns in the hero box, so the grid is
 *    fine and the glyphs are small).
 *  - Ramp " .:-=+*#": dense glyphs where the photo is bright. Index 1..4 use
 *    the dim colour (--ascii-dim), index 5..7 use the bright accent
 *    (--ascii-bright). Only two colours are drawn.
 *  - Face: luminance is contrast-boosted (unsharp mask in cell space) so the
 *    brows, eyes, nose and lips read: dark features become gaps, lit skin
 *    becomes bright glyphs.
 *  - Hair: the same density idea, compressed into dim glyphs with strands
 *    picked out by local contrast. Flat dark hair stays empty.
 *  - Body: density falls off toward the bottom, so the shoulders fade out
 *    instead of forming a dot block.
 *  - Cursor: glyphs near the pointer scatter a few pixels away from it and
 *    ease back when the pointer leaves. Touch works the same way. Reduced
 *    motion turns the scatter off. The base grid redraws only on load, font
 *    ready or resize.
 *
 * Tuning values live in the constants below.
 */

const RAMP = " .:-=+*#"; // index 0 = blank, 7 = densest
const BRIGHT_FROM = 5; // indices 5..7 draw in the bright colour
const DEFAULT_DIM = "rgba(124, 104, 93, 0.92)";
const DEFAULT_BRIGHT = "#f4b57d";

// Crop of the 736x920 cutout: zoom 1.5x, centred, slightly above the top.
const CROP = { cx: 0.5, top: 0.035, zoom: 1.5 };
const FACE = { cx: 0.5, cy: 0.5, rx: 0.33, ry: 0.37 };
const HAIR = { gain: 1.2, thresh: 0.16, max: 0.48 };
const BODY_FADE = { start: 0.72, end: 0.94 };
const CELL_ASPECT = 4.1; // CSS px of width per character cell (≈100 cols)
const SHARPEN = { radius: 1.6, amount: 1.6, hairRadius: 1.1 };
const GAMMA = 0.8;
const SAMPLE_SUPERSAMPLE = 3; // samples per cell per axis

// Cursor scatter: radius in CSS px, push in CSS px.
const SCATTER = { radius: 96, push: 15, jitter: 1.35 };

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

function rgba(c: ParsedColor, alphaMul = 1): string {
  return `rgba(${c.r | 0}, ${c.g | 0}, ${c.b | 0}, ${Math.max(0, Math.min(1, c.a * alphaMul)).toFixed(3)})`;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Separable Gaussian blur over a rows x cols Float32Array. */
function gaussianBlur(src: Float32Array, rows: number, cols: number, sigma: number): Float32Array {
  const radius = Math.max(1, Math.ceil(sigma * 3));
  const kernel = new Float32Array(radius * 2 + 1);
  let sum = 0;
  for (let i = -radius; i <= radius; i += 1) {
    const w = Math.exp(-(i * i) / (2 * sigma * sigma));
    kernel[i + radius] = w;
    sum += w;
  }
  for (let i = 0; i < kernel.length; i += 1) kernel[i] /= sum;

  const tmp = new Float32Array(rows * cols);
  const out = new Float32Array(rows * cols);
  for (let r = 0; r < rows; r += 1) {
    const baseR = r * cols;
    for (let c = 0; c < cols; c += 1) {
      let acc = 0;
      for (let k = -radius; k <= radius; k += 1) {
        const cc = clamp(c + k, 0, cols - 1);
        acc += src[baseR + cc] * kernel[k + radius];
      }
      tmp[baseR + c] = acc;
    }
  }
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      let acc = 0;
      for (let k = -radius; k <= radius; k += 1) {
        const rr = clamp(r + k, 0, rows - 1);
        acc += tmp[rr * cols + c] * kernel[k + radius];
      }
      out[r * cols + c] = acc;
    }
  }
  return out;
}

/** Source crop rectangle in pixels for the current zoom. */
function cropRect(imgW: number, imgH: number): { sx: number; sy: number; sw: number; sh: number } {
  const sw = imgW / CROP.zoom;
  const sh = imgH / CROP.zoom;
  const sx = clamp(CROP.cx * imgW - sw / 2, 0, imgW - sw);
  const sy = clamp(CROP.top * imgH, 0, imgH - sh);
  return { sx, sy, sw, sh };
}

/** Small deterministic pseudo-random in [0, 1) from two cell indices. */
function cellRandom(r: number, c: number, salt: number): number {
  const v = Math.sin((r * 127.1 + c * 311.7 + salt * 74.7) * 1.13) * 43758.5453;
  return v - Math.floor(v);
}

export function PortraitAscii({ src, label }: { src: string; label: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let disposed = false;
    let ready = false;
    let cssW = 0;
    let cssH = 0;

    const styles = window.getComputedStyle(wrap);
    const dim = parseColor(styles.getPropertyValue("--ascii-dim"), parseColor(DEFAULT_DIM, { r: 124, g: 104, b: 93, a: 0.92 }));
    const bright = parseColor(styles.getPropertyValue("--ascii-bright"), parseColor(DEFAULT_BRIGHT, { r: 244, g: 181, b: 125, a: 1 }));
    // Two colours only: the dim tone at three strengths and the bright accent.
    const dimStr = [rgba(dim, 0.7), rgba(dim, 0.86), rgba(dim, 1), rgba(dim, 1)];
    const brightStr = [rgba(bright, 1), rgba(bright, 1), rgba(bright, 1)];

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

    const image = new Image();
    image.decoding = "async";
    image.src = src;
    image.onerror = () => {
      if (!disposed) setFailed(true);
    };

    const drawStatic = () => {
      if (disposed || !ready) return;
      const rect = wrap.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (w < 40 || h < 40) return;
      if (w === cssW && h === cssH) return;
      cssW = w;
      cssH = h;

      const cols = clamp(Math.round(cssW / CELL_ASPECT), 48, 132);
      const cellW = cssW / cols;
      const fontSize = cellW / 0.6;
      const rowH = fontSize * 1.06;
      const rows = Math.max(24, Math.round(cssH / rowH));
      const cellH = cssH / rows;

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Sample the cropped cutout on a supersampled grid (one cell = sup x sup px).
      const { sx, sy, sw, sh } = cropRect(image.naturalWidth, image.naturalHeight);
      const sup = SAMPLE_SUPERSAMPLE;
      const gw = cols * sup;
      const gh = rows * sup;
      const sample = document.createElement("canvas");
      sample.width = gw;
      sample.height = gh;
      const sctx = sample.getContext("2d", { willReadFrequently: true });
      if (!sctx) return;
      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = "high";
      sctx.drawImage(image, sx, sy, sw, sh, 0, 0, gw, gh);
      const px = sctx.getImageData(0, 0, gw, gh).data;

      const n = cols * rows;
      const cov = new Float32Array(n);
      const glum = new Float32Array(n);
      const glumMax = new Float32Array(n);
      const vals: number[] = [];
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          let aSum = 0;
          let lSum = 0;
          let lMax = 0;
          for (let yy = 0; yy < sup; yy += 1) {
            for (let xx = 0; xx < sup; xx += 1) {
              const i = ((r * sup + yy) * gw + (c * sup + xx)) * 4;
              const a = px[i + 3] / 255;
              const l = (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255;
              aSum += a;
              lSum += l * a;
              if (a >= 0.5) {
                if (l > lMax) lMax = l;
                vals.push(l);
              }
            }
          }
          const cell = r * cols + c;
          cov[cell] = aSum / (sup * sup);
          glum[cell] = aSum > 0.05 ? lSum / aSum : 0;
          glumMax[cell] = lMax;
        }
      }
      vals.sort((a, b) => a - b);
      const lo = vals[Math.floor(vals.length * 0.04)] ?? 0;
      const hi = vals[Math.floor(vals.length * 0.97)] ?? 1;
      const span = Math.max(0.06, hi - lo);

      // Mean + peak value per cell (peak keeps thin highlights and lashes).
      const vmean = new Float32Array(n);
      const vmax = new Float32Array(n);
      for (let i = 0; i < n; i += 1) {
        if (cov[i] <= 0.05) continue;
        vmean[i] = clamp((glum[i] - lo) / span, 0, 1);
        vmax[i] = clamp((glumMax[i] - lo) / span, 0, 1);
      }

      // Tone value, then unsharp mask so brows, eyes, nose and lips read.
      const val = new Float32Array(n);
      for (let i = 0; i < n; i += 1) val[i] = 0.72 * vmean[i] + 0.28 * vmax[i];
      const low = gaussianBlur(val, rows, cols, SHARPEN.radius);
      for (let i = 0; i < n; i += 1) {
        val[i] = clamp(val[i] + SHARPEN.amount * (val[i] - low[i]), 0, 1);
        val[i] = Math.pow(val[i], GAMMA);
      }

      // Hair shares the density idea but is compressed into dim glyphs with
      // strand contrast; flat dark hair stays empty.
      const hv = new Float32Array(n);
      const lowHair = gaussianBlur(val, rows, cols, SHARPEN.hairRadius);
      for (let i = 0; i < n; i += 1) {
        let h2 = clamp(val[i] + 1.4 * (val[i] - lowHair[i]), 0, 1);
        h2 = clamp((h2 - HAIR.thresh) / (1 - HAIR.thresh), 0, 1);
        hv[i] = Math.min(h2 * HAIR.gain, 1) * HAIR.max;
      }

      // Final value per cell: face, hair and the bottom fade.
      const idx = new Uint8Array(n);
      for (let r = 0; r < rows; r += 1) {
        const y = (r + 0.5) / rows;
        const fade = 1 - smoothstep(BODY_FADE.start, BODY_FADE.end, y);
        for (let c = 0; c < cols; c += 1) {
          const i = r * cols + c;
          if (cov[i] < 0.45) {
            idx[i] = 0;
            continue;
          }
          const x = (c + 0.5) / cols;
          const d = Math.sqrt(((x - FACE.cx) / FACE.rx) ** 2 + ((y - FACE.cy) / FACE.ry) ** 2);
          const faceW = 1 - smoothstep(0.88, 1.08, d);
          const v = (val[i] * faceW + hv[i] * (1 - faceW)) * fade;
          idx[i] = v < 0.05 ? 0 : clamp(Math.ceil(v * (RAMP.length - 1)), 0, RAMP.length - 1);
        }
      }

      // Build the cell list for drawing and cursor scatter.
      ctx.font = `600 ${fontSize.toFixed(2)}px "JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const next: Cell[] = [];
      for (let r = 0; r < rows; r += 1) {
        const cy = (r + 0.5) * cellH;
        for (let c = 0; c < cols; c += 1) {
          const k = idx[r * cols + c];
          if (k === 0) continue;
          const isBright = k >= BRIGHT_FROM;
          const angle = cellRandom(r, c, 1) * Math.PI * 2;
          const mag = 0.45 + cellRandom(r, c, 2) * 0.55;
          next.push({
            x: (c + 0.5) * cellW,
            y: cy,
            ch: RAMP[k],
            color: isBright ? brightStr[k - BRIGHT_FROM] : dimStr[k - 1],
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
    };

    const start = () => {
      if (disposed || ready) return;
      if (!image.complete || image.naturalWidth === 0) return;
      ready = true;
      drawStatic();
    };

    if (image.complete && image.naturalWidth > 0) {
      document.fonts?.ready.then(start, start);
      start();
    } else {
      image.onload = () => {
        document.fonts?.ready.then(start, start);
        setTimeout(start, 1200); // draw even if the web font is slow
      };
    }

    const onResize = () => drawStatic();
    const resizeObserver = "ResizeObserver" in window ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(wrap);
    if (!resizeObserver) window.addEventListener("resize", onResize);
    document.fonts?.addEventListener?.("loadingdone", onResize);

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
      document.fonts?.removeEventListener?.("loadingdone", onResize);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerEnd);
      canvas.removeEventListener("pointercancel", onPointerEnd);
      canvas.removeEventListener("pointerleave", onPointerEnd);
      motionQuery.removeEventListener("change", onMotion);
    };
  }, [src]);

  if (failed) {
    // Fallback when the cutout cannot be loaded or sampled.
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="ascii-fallback" src={src} alt={label} />;
  }

  return (
    <div ref={wrapRef} className="ascii-wrap">
      <canvas ref={canvasRef} className="ascii-canvas" role="img" aria-label={label} />
    </div>
  );
}
