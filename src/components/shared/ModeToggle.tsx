import { gameCopy } from "@content/game";

/** Persistent two-way switch between the Mars rover game and the space portfolio. */
export function ModeToggle({
  active,
  variant = "dark",
}: {
  active: "game" | "portfolio";
  variant?: "dark" | "space";
}) {
  return (
    <nav className={`mode-toggle mode-toggle--${variant}`} aria-label="View mode">
      <a
        className={`mode-toggle__item${active === "game" ? " is-active" : ""}`}
        href="/"
        aria-current={active === "game" ? "page" : undefined}
      >
        {gameCopy.viewSwitch.game}
      </a>
      <a
        className={`mode-toggle__item${active === "portfolio" ? " is-active" : ""}`}
        href="/portfolio"
        aria-current={active === "portfolio" ? "page" : undefined}
      >
        {gameCopy.viewSwitch.portfolio}
      </a>
    </nav>
  );
}
