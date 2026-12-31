"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { pageCopy } from "@content/page-copy";
import { profile } from "@content/profile";
import { CloseIcon, MenuIcon, RocketIcon } from "./Icons";

const { nav } = pageCopy;

/** Section ids in page order; each one is a navbar link target. */
const SECTIONS = ["about", "experience", "projects", "contact"] as const;
type SectionId = (typeof SECTIONS)[number];

/**
 * Fixed top bar. Left side holds the name and the section links (About,
 * Experience, Projects, Contact). Right side holds only the accent
 * "Launch Mars Mission" button (plus the menu button on narrow screens).
 * The link for the section in view is highlighted (accent colour and
 * underline). Nothing is highlighted on the hero. A link click highlights
 * its section at once; the scroll position takes over after the scroll ends.
 */
export function SiteNav({ resumeUrl }: { resumeUrl: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<SectionId | null>(null);
  // Set on a link click so the highlight stays on the clicked section while
  // the smooth scroll runs. The user's own scroll input clears it.
  const clickLock = useRef<{ id: SectionId; until: number } | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const lock = clickLock.current;
      if (lock) {
        if (performance.now() < lock.until) return;
        clickLock.current = null;
      }
      const doc = document.documentElement;
      // At the very bottom the last section (Contact) is in view.
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 2) {
        setActive("contact");
        return;
      }
      // A section is current once its top passes 35% of the viewport height.
      // On the hero no section reaches that line, so nothing is highlighted.
      const line = window.innerHeight * 0.35;
      let current: SectionId | null = null;
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    const onUserScroll = () => {
      clickLock.current = null;
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("wheel", onUserScroll, { passive: true });
    window.addEventListener("touchstart", onUserScroll, { passive: true });
    window.addEventListener("keydown", onUserScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("wheel", onUserScroll);
      window.removeEventListener("touchstart", onUserScroll);
      window.removeEventListener("keydown", onUserScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 960) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const close = () => setOpen(false);

  const onNavClick = (event: MouseEvent<HTMLAnchorElement>, id: SectionId) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    // event.timeStamp uses the same clock as performance.now().
    clickLock.current = { id, until: event.timeStamp + 900 };
    setActive(id);
    close();
    const el = document.getElementById(id);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    if (window.location.hash !== `#${id}`) {
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  return (
    <header className={`site-nav${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
      <div className="site-nav__inner">
        <div className="site-nav__left">
          <a className="site-nav__brand" href="#top" onClick={close}>
            {profile.name}
          </a>

          <nav className="site-nav__links" aria-label={nav.label}>
            {SECTIONS.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                className={active === id ? "is-active" : undefined}
                aria-current={active === id ? "location" : undefined}
                onClick={(event) => onNavClick(event, id)}
              >
                {id === "about" && nav.aboutLabel}
                {id === "experience" && nav.experienceLabel}
                {id === "projects" && nav.projectsLabel}
                {id === "contact" && nav.contactLabel}
              </a>
            ))}
          </nav>
        </div>

        <div className="site-nav__actions">
          <a className="nav-cta" href="/mars">
            <RocketIcon />
            {nav.marsLabel}
          </a>
          <button
            type="button"
            className="site-nav__menu"
            aria-label={open ? nav.menuClose : nav.menuOpen}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" className="site-nav__panel" hidden={!open}>
        <nav className="site-nav__panel-nav" aria-label={nav.mobileLabel}>
          {SECTIONS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              className={active === id ? "is-active" : undefined}
              aria-current={active === id ? "location" : undefined}
              onClick={(event) => onNavClick(event, id)}
            >
              {id === "about" && nav.aboutLabel}
              {id === "experience" && nav.experienceLabel}
              {id === "projects" && nav.projectsLabel}
              {id === "contact" && nav.contactLabel}
            </a>
          ))}
          <a href={resumeUrl} target="_blank" rel="noopener noreferrer" onClick={close}>
            {nav.resumeLabel}
          </a>
          <a href="/mars" onClick={close}>
            {nav.marsLabel}
          </a>
        </nav>
      </div>
    </header>
  );
}
