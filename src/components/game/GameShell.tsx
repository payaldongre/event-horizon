"use client";

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { gameCopy } from "@content/game";
import { bases, getBase, type BaseId, type BaseInfo } from "@content/profile";
import { controls } from "@/lib/game/input";
import type { HudRefs } from "@/lib/game/types";
import { Hud } from "./Hud";
import { InfoPanel } from "./InfoPanel";
import { Intro } from "./Intro";
import { RotateGate } from "./RotateGate";
import { TouchControls } from "./TouchControls";

/** The WebGL scene is loaded only on this page, after the shell renders. */
const GameScene = dynamic(() => import("./Scene"), {
  ssr: false,
  loading: () => (
    <div className="scene-loading" role="status">
      <span className="scene-loading__dot" aria-hidden="true" />
      {gameCopy.shell.loading}
    </div>
  ),
});

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="scene-fallback" role="alert">
          <p>{gameCopy.shell.sceneError}</p>
          <a className="btn btn--primary" href="/">
            {gameCopy.shell.openPortfolio}
          </a>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function GameShell() {
  const [started, setStarted] = useState(false);
  const [activeBaseId, setActiveBaseId] = useState<BaseId | null>(null);
  const [visited, setVisited] = useState<BaseId[]>([]);
  const [isTouch, setIsTouch] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);

  const speedRef = useRef<HTMLSpanElement>(null);
  const headingRef = useRef<HTMLSpanElement>(null);
  const coordsRef = useRef<HTMLSpanElement>(null);
  const nextRef = useRef<HTMLSpanElement>(null);
  const roverDotRef = useRef<HTMLDivElement>(null);
  const roverArrowRef = useRef<HTMLSpanElement>(null);

  const hudRefs: HudRefs = {
    speed: speedRef,
    heading: headingRef,
    coords: coordsRef,
    next: nextRef,
    roverDot: roverDotRef,
    roverArrow: roverArrowRef,
  };

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)");
    const update = () => {
      setIsTouch(coarse.matches || (navigator.maxTouchPoints > 0 && window.innerWidth < 900));
      setIsPortrait(window.innerHeight > window.innerWidth);
    };
    update();
    coarse.addEventListener("change", update);
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    return () => {
      coarse.removeEventListener("change", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, []);

  // During play the page must not scroll, zoom, or select text. Scrollable
  // panels and the intro keep their own vertical scroll.
  useEffect(() => {
    const onTouchMove = (event: TouchEvent) => {
      if (event.touches.length > 1) {
        event.preventDefault();
        return;
      }
      const target = event.target as Element | null;
      if (target && target.closest(".info-panel__scroll, .intro")) return;
      event.preventDefault();
    };
    const onGesture = (event: Event) => event.preventDefault();
    const onSelect = (event: Event) => event.preventDefault();
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    document.addEventListener("gesturestart", onGesture);
    document.addEventListener("gesturechange", onGesture);
    document.addEventListener("selectstart", onSelect);
    return () => {
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("gesturestart", onGesture);
      document.removeEventListener("gesturechange", onGesture);
      document.removeEventListener("selectstart", onSelect);
    };
  }, []);

  // Ask for fullscreen and a landscape lock where the browser allows it.
  // Both calls are best-effort and need a user tap.
  const enterImmersive = useCallback(() => {
    const root = document.documentElement;
    try {
      if (!document.fullscreenElement && root.requestFullscreen) {
        void root.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
      }
    } catch {
      /* fullscreen is not available */
    }
    try {
      const orientation = window.screen.orientation as (ScreenOrientation & { lock?: (mode: string) => Promise<void> }) | undefined;
      if (orientation?.lock) {
        void orientation.lock("landscape").catch(() => {});
      }
    } catch {
      /* orientation lock is not available */
    }
  }, []);

  // The only gate for driving input: started, and no panel open.
  useEffect(() => {
    controls.enabled = started && activeBaseId === null;
    if (!controls.enabled) controls.reset();
  }, [started, activeBaseId]);

  const handleStart = useCallback(() => {
    enterImmersive();
    setStarted(true);
  }, [enterImmersive]);

  const handleDock = useCallback((id: BaseId) => {
    // Stop immediately, even before React commits the panel.
    controls.enabled = false;
    controls.reset();
    setActiveBaseId((current) => current ?? id);
    setVisited((current) => (current.includes(id) ? current : [...current, id]));
  }, []);

  const handleClose = useCallback(() => {
    setActiveBaseId(null);
  }, []);

  const nextBase: BaseInfo | null = bases.find((base) => !visited.includes(base.id)) ?? null;
  const activeBase: BaseInfo | null = activeBaseId ? getBase(activeBaseId) : null;

  return (
    <main
      className={`game-shell${started ? " is-playing" : ""}${activeBase ? " has-panel" : ""}${
        isTouch ? " is-touch" : ""
      }`}
      id="game"
    >
      <a className="skip-link" href="/">
        {gameCopy.shell.skip}
      </a>

      <div className="scene-layer">
        <SceneBoundary>
          <GameScene
            activeBaseId={activeBaseId}
            nextBaseId={nextBase?.id ?? null}
            visited={visited}
            isTouch={isTouch}
            maxDpr={isTouch ? 1.25 : 1.5}
            hud={hudRefs}
            onDock={handleDock}
          />
        </SceneBoundary>
      </div>
      <div className="scene-vignette" aria-hidden="true" />

      <div className="sr-only" aria-live="polite">
        {activeBase ? gameCopy.shell.dockedAnnouncement(activeBase.name) : ""}
      </div>

      {started && <Hud visited={visited} nextBase={nextBase} refs={hudRefs} />}

      {!started && <Intro onStart={handleStart} />}

      {started && activeBase && (
        <InfoPanel base={activeBase} nextBase={nextBase} onClose={handleClose} />
      )}

      {started && isTouch && !activeBase && <TouchControls />}

      {isTouch && isPortrait && <RotateGate onRotate={enterImmersive} />}

      <noscript>
        <div className="scene-fallback">
          <p>{gameCopy.shell.noscript}</p>
          <a className="btn btn--primary" href="/">
            {gameCopy.shell.openPortfolio}
          </a>
        </div>
      </noscript>
    </main>
  );
}
