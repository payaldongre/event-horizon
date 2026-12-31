/**
 * Fixed full-page black-hole background.
 *
 * Plain sharp still image (public/blackhole.png, an unchanged copy of
 * reference/blackhole.png), with the scrims for readability. No animation, no
 * cursor interaction. Desktop fills the window height from the very top,
 * anchored right, with its original aspect ratio (no zoom, no stretch), so
 * the image runs behind the navbar and the whole shadow stays visible. Narrow
 * screens keep the cover layout. Pixels outside the image are the page black.
 */
export function BlackHoleBackground() {
  return (
    <div className="hole-root" aria-hidden="true">
      <div className="hole-scrim" />
    </div>
  );
}
