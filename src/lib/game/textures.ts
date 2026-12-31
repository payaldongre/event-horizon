import * as THREE from "three";
import type { BaseInfo } from "@content/profile";

const labelCache = new Map<string, THREE.Texture>();
let blobCache: THREE.Texture | null = null;

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** A compact waypoint plaque drawn once per base onto a small canvas. */
export function getLabelTexture(base: BaseInfo): THREE.Texture {
  const cached = labelCache.get(base.id);
  if (cached) return cached;

  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 200;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    const fallback = new THREE.Texture();
    labelCache.set(base.id, fallback);
    return fallback;
  }

  const spacing = ctx as CanvasRenderingContext2D & { letterSpacing?: string };

  // Soft drop shadow + rounded plaque.
  ctx.save();
  ctx.shadowColor = "rgba(20, 10, 6, 0.4)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 7;
  roundedRect(ctx, 20, 14, 600, 144, 28);
  ctx.fillStyle = "rgba(28, 16, 12, 0.95)";
  ctx.fill();
  ctx.restore();

  // Pointer notch.
  ctx.beginPath();
  ctx.moveTo(304, 153);
  ctx.lineTo(336, 153);
  ctx.lineTo(320, 186);
  ctx.closePath();
  ctx.fillStyle = "rgba(28, 16, 12, 0.95)";
  ctx.fill();

  // Number tile.
  roundedRect(ctx, 36, 32, 94, 108, 22);
  ctx.fillStyle = base.accent;
  ctx.fill();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#1c110d";
  ctx.font = "700 56px 'Space Grotesk Variable', 'Trebuchet MS', sans-serif";
  ctx.fillText(base.number, 83, 88);

  // Name + subtitle.
  ctx.textAlign = "left";
  ctx.fillStyle = "#fff3df";
  ctx.font = "700 46px 'Space Grotesk Variable', 'Trebuchet MS', sans-serif";
  spacing.letterSpacing = "2px";
  ctx.fillText(base.name, 154, 73);

  ctx.fillStyle = "rgba(255, 243, 223, 0.68)";
  ctx.font = "500 25px 'JetBrains Mono Variable', 'Courier New', monospace";
  spacing.letterSpacing = "1.5px";
  ctx.fillText(base.subtitle.toUpperCase(), 156, 122);
  spacing.letterSpacing = "0px";

  // Small status dot.
  ctx.beginPath();
  ctx.arc(586, 48, 9, 0, Math.PI * 2);
  ctx.fillStyle = base.accent;
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  labelCache.set(base.id, texture);
  return texture;
}

/** Radial blob used as a cheap contact shadow under the rover. */
export function getBlobShadowTexture(): THREE.Texture {
  if (blobCache) return blobCache;
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    gradient.addColorStop(0, "rgba(22, 10, 6, 0.78)");
    gradient.addColorStop(0.5, "rgba(22, 10, 6, 0.42)");
    gradient.addColorStop(1, "rgba(22, 10, 6, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  }
  blobCache = new THREE.CanvasTexture(canvas);
  blobCache.colorSpace = THREE.SRGBColorSpace;
  blobCache.needsUpdate = true;
  return blobCache;
}
