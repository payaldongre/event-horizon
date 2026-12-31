"use client";

import Link from "next/link";
import { gameCopy } from "@content/game";

const { rotate } = gameCopy;

/**
 * Portrait gate for the Mars game on touch devices: the game is built for
 * landscape. The button tries fullscreen and a landscape orientation lock
 * where the browser supports it; the link goes back to the portfolio.
 */
export function RotateGate({ onRotate }: { onRotate: () => void }) {
  return (
    <div className="rotate-gate" role="dialog" aria-modal="true" aria-labelledby="rotate-title">
      <div className="rotate-gate__card">
        <span className="rotate-gate__phone" aria-hidden="true" />
        <h2 id="rotate-title" className="rotate-gate__title">
          {rotate.title}
        </h2>
        <p className="rotate-gate__body">{rotate.body}</p>
        <button type="button" className="btn btn--primary btn--lg" onClick={onRotate}>
          {rotate.fullscreen}
        </button>
        <Link className="btn btn--ghost" href="/">
          {rotate.back}
        </Link>
      </div>
    </div>
  );
}
