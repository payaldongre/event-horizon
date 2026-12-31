import type { CSSProperties } from "react";
import { gameCopy } from "@content/game";
import { bases, profile, type BaseId, type BaseInfo } from "@content/profile";
import { mapPercent, START } from "@/lib/game/world";
import type { HudRefs } from "@/lib/game/types";
import { ModeToggle } from "@/components/shared/ModeToggle";

const { hud } = gameCopy;

interface HudProps {
  visited: BaseId[];
  nextBase: BaseInfo | null;
  refs: HudRefs;
}

function Minimap({ visited, nextBase, refs }: HudProps) {
  const start = mapPercent(START.x, START.z);
  const route = [start, ...bases.map((b) => mapPercent(b.position[0], b.position[1])), start]
    .map((p) => `${p.left.toFixed(1)},${p.top.toFixed(1)}`)
    .join(" ");

  return (
    <aside className="hud__minimap" aria-label={hud.minimap.label}>
      <div className="minimap__head">
        <span>{hud.minimap.title}</span>
        <span className="minimap__scale">{hud.minimap.scale}</span>
      </div>
      <div className="minimap__canvas">
        <svg viewBox="0 0 100 100" role="img" aria-label={hud.minimap.svgLabel}>
          <circle cx="50" cy="50" r="45" className="map-ring" />
          <circle cx="50" cy="50" r="33" className="map-ring map-ring--faint" />
          <path d="M6 58C24 44 34 68 50 58S76 46 94 58" className="map-contour" />
          <path d="M8 76C24 66 38 84 54 74S78 66 92 76" className="map-contour map-contour--faint" />
          <polyline points={route} className="map-route" />
          {bases.map((base) => {
            const p = mapPercent(base.position[0], base.position[1]);
            const isVisited = visited.includes(base.id);
            const isNext = nextBase?.id === base.id;
            return (
              <g key={base.id}>
                {isNext && <circle cx={p.left} cy={p.top} r="8.2" fill="none" stroke={base.accent} strokeWidth="0.8" className="map-node__pulse" />}
                <circle
                  cx={p.left}
                  cy={p.top}
                  r="4.9"
                  fill={isVisited ? base.accent : "#241610"}
                  stroke={base.accent}
                  strokeWidth={isNext ? 1.3 : 0.8}
                />
                <text
                  x={p.left}
                  y={p.top}
                  dy="0.36em"
                  textAnchor="middle"
                  className="map-node__label"
                  fill={isVisited ? "#1c110d" : "#fff3df"}
                >
                  {base.number}
                </text>
              </g>
            );
          })}
        </svg>
        <div ref={refs.roverDot} className="minimap__rover" aria-hidden="true">
          <span ref={refs.roverArrow} className="minimap__arrow" />
        </div>
      </div>
      <div className="minimap__legend" aria-hidden="true">
        <span>
          <i className="legend-dot legend-dot--you" /> {hud.minimap.you}
        </span>
        <span>
          <i className="legend-dot legend-dot--open" /> {hud.minimap.open}
        </span>
        <span>
          <i className="legend-dot legend-dot--done" /> {hud.minimap.docked}
        </span>
      </div>
    </aside>
  );
}

export function Hud({ visited, nextBase, refs }: HudProps) {
  return (
    <div className="hud">
      <header className="hud__bar">
        <div className="brand brand--chip">
          <span className="brand__mark" aria-hidden="true">
            {gameCopy.brandMark}
          </span>
          <span className="brand__text">
            {profile.name}
            <small>{nextBase ? hud.basesToGo(visited.length + 1, bases.length) : hud.complete}</small>
          </span>
        </div>

        <ModeToggle active="game" />
      </header>

      <section className="hud__objective" aria-label={hud.objective.label}>
        <div className="objective__label">
          <span className="signal-dot" />
          {nextBase ? hud.objective.next : hud.objective.route}
        </div>
        <span className="objective__next" ref={refs.next}>
          {nextBase ? hud.nextBase(nextBase.number, nextBase.name) : hud.objective.allDocked}
        </span>
        <ol className="objective__dots" aria-label={hud.objective.dotsLabel(visited.length, bases.length)}>
          {bases.map((base) => {
            const isVisited = visited.includes(base.id);
            const isNext = nextBase?.id === base.id;
            return (
              <li
                key={base.id}
                className={`objective__dot${isVisited ? " is-visited" : ""}${isNext ? " is-next" : ""}`}
                style={{ "--dot-color": base.accent } as CSSProperties}
                title={hud.objective.dotTitle(base.number, base.name, isVisited)}
              >
                {base.number}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="hud__telemetry" aria-label={hud.telemetry.label}>
        <div className="telemetry__speed">
          <span className="telemetry__label">{hud.telemetry.speed}</span>
          <div className="telemetry__speed-row">
            <span className="telemetry__value" ref={refs.speed}>
              {hud.telemetry.initialSpeed}
            </span>
            <span className="telemetry__unit">{hud.telemetry.unit}</span>
          </div>
        </div>
        <div className="telemetry__divider" aria-hidden="true" />
        <div className="telemetry__data">
          <div className="telemetry__row">
            <span className="telemetry__label">{hud.telemetry.heading}</span>
            <strong className="telemetry__heading" ref={refs.heading}>
              {hud.telemetry.initialHeading}
            </strong>
          </div>
          <div className="telemetry__row">
            <span className="telemetry__label">{hud.telemetry.position}</span>
            <span className="telemetry__coords" ref={refs.coords}>
              {hud.telemetry.coords}
            </span>
          </div>
        </div>
      </section>

      <div className="hud__keys" aria-hidden="true">
        <span className="hud__key-group">
          <kbd>W</kbd>
          <kbd>A</kbd>
          <kbd>S</kbd>
          <kbd>D</kbd>
          {hud.keys.drive}
        </span>
        <span className="hud__key-group">
          <kbd>Space</kbd> {hud.keys.boost}
        </span>
        <span className="hud__key-group hud__key-group--muted">{hud.keys.hint}</span>
      </div>

      <Minimap visited={visited} nextBase={nextBase} refs={refs} />
    </div>
  );
}
