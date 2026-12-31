/**
 * Black-hole background for the home hero.
 *
 * Sits inside the hero section, so it scrolls away with the hero. When
 * public/blackhole.mp4 exists it plays as a muted looping video with the
 * still image (public/blackhole.png) as its poster and CSS fallback. No
 * WebGL and no cursor interaction. Desktop fills the hero height from the
 * very top, anchored right, with its original aspect ratio (no zoom, no
 * stretch), so the image runs behind the navbar and the whole shadow stays
 * visible. Narrow screens keep the cover layout. Pixels outside the image
 * are the page black.
 */
export function BlackHoleBackground() {
  return (
    <div className="hole-root" aria-hidden="true">
      <video
        className="hole-video"
        autoPlay
        muted
        loop
        playsInline
        poster="/blackhole.png"
        preload="auto"
        tabIndex={-1}
      >
        <source src="/blackhole.mp4" type="video/mp4" />
      </video>
      <div className="hole-scrim" />
    </div>
  );
}
