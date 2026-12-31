"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { gameCopy } from "@content/game";
import { experience, exploring, profile, projects, skillGroups, socials, type BaseInfo } from "@content/profile";
import { ArrowRight, ArrowUpRight, CheckIcon, CloseIcon, CopyIcon } from "@/components/shared/Icons";
import { ProjectArt } from "./ProjectArt";

const { panel } = gameCopy;

interface InfoPanelProps {
  base: BaseInfo;
  nextBase: BaseInfo | null;
  onClose: () => void;
}

function OriginBody() {
  return (
    <>
      <div className="panel-copy">
        <p className="panel-lead">{profile.shortBio}</p>
        {profile.aboutParagraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <dl className="panel-facts">
        {profile.facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>

      <div className="panel-now">
        <span className="signal-dot signal-dot--dark" aria-hidden="true" />
        <div>
          <span className="panel-now__label">{panel.origin.currently}</span>
          <p>{profile.now}</p>
        </div>
      </div>

      <blockquote className="panel-quote">“{profile.quote}”</blockquote>
    </>
  );
}

function PayloadBody() {
  return (
    <>
      <p className="panel-lead">{panel.payload.lead}</p>
      <div className="project-stack">
        {projects.map((project, index) => (
          <article key={project.slug} className="project-card">
            <div className="project-card__art">
              <ProjectArt slug={project.slug} image={project.image} />
            </div>
            <div className="project-card__body">
              <div className="project-card__meta">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <span>{project.stack.slice(0, 3).join(" · ")}</span>
              </div>
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <ul className="project-card__tags" aria-label={panel.techStackLabel}>
                {project.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>
              {project.highlights[0] && (
                <p className="project-card__outcome">
                  <ArrowUpRight aria-hidden="true" /> {project.highlights[0]}
                </p>
              )}
              <div className="project-card__links">
                {project.githubUrl && (
                  <a
                    className="project-card__link"
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {panel.payload.viewOnGitHub} <ArrowUpRight aria-hidden="true" />
                  </a>
                )}
                {project.hostedUrl && (
                  <a
                    className="project-card__link"
                    href={project.hostedUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {panel.payload.liveDemo} <ArrowUpRight aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function ToolkitBody() {
  return (
    <>
      <p className="panel-lead">{panel.toolkit.lead}</p>
      <div className="skill-list">
        {skillGroups.map((group) => (
          <section key={group.number} className="skill-row" aria-labelledby={`skill-${group.number}`}>
            <div className="skill-row__head">
              <span className="skill-row__num">{group.number}</span>
              <div>
                <h3 id={`skill-${group.number}`}>{group.title}</h3>
                <p>{group.summary}</p>
              </div>
            </div>
            <ul className="chip-list" aria-label={panel.skillsLabel(group.title)}>
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="panel-note">
        <span>{panel.toolkit.noteLabel}</span>
        <p>{exploring}</p>
      </div>
    </>
  );
}

function LogbookBody() {
  return (
    <>
      <p className="panel-lead">{panel.logbook.lead}</p>
      <ol className="timeline">
        {experience.map((entry) => (
          <li key={entry.period} className={entry.current ? "is-current" : undefined}>
            <div className="timeline__period">
              {entry.period}
              {entry.current && <span className="timeline__badge">{panel.logbook.nowBadge}</span>}
            </div>
            <div className="timeline__content">
              <h3>{entry.role}</h3>
              <p className="timeline__company">{entry.company}</p>
              <p>{entry.description}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="panel-education">{profile.education}</p>
    </>
  );
}

export function InfoPanel({ base, nextBase, onClose }: InfoPanelProps) {
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const copyTimer = useRef<number | null>(null);
  const [copied, setCopied] = useState(false);

  // Move focus into the dialog and give it back when the dialog closes.
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    return () => {
      previous?.focus();
    };
  }, []);

  useEffect(
    () => () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  // Escape closes; Tab stays inside the dialog.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const panelEl = panelRef.current;
      if (!panelEl) return;
      const focusable = Array.from(panelEl.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")).filter(
        (el) => el.getClientRects().length > 0,
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || active === panelEl || !panelEl.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const onBackdropDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const mailSubject = encodeURIComponent(panel.signal.mailSubject);

  return (
    <div className="panel-layer" onPointerDown={onBackdropDown}>
      <aside
        ref={panelRef}
        className={`info-panel info-panel--${base.id}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-panel-title"
        tabIndex={-1}
        style={{ "--accent": base.accent } as CSSProperties}
      >
        <header className="info-panel__bar">
          <div className="panel-id">
            <span className="panel-id__num" aria-hidden="true">
              {base.number}
            </span>
            <span className="panel-id__text">
              <strong>{base.name}</strong>
              <small>{base.subtitle}</small>
            </span>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="panel-close"
            onClick={onClose}
            aria-label={panel.closeLabel}
          >
            <CloseIcon />
          </button>
        </header>

        <div className="info-panel__scroll">
          <p className="panel-kicker">{base.kicker}</p>
          <h2 id="info-panel-title" className="panel-title">
            {base.panelTitle}
            {base.panelTitleEm && (
              <>
                {" "}
                <br />
                <em>{base.panelTitleEm}</em>
              </>
            )}
          </h2>

          {base.id === "origin" && <OriginBody />}
          {base.id === "payload" && <PayloadBody />}
          {base.id === "toolkit" && <ToolkitBody />}
          {base.id === "logbook" && <LogbookBody />}

          {base.id === "signal" && (
            <>
              <p className="panel-lead">{panel.signal.lead}</p>

              <div className="contact-card">
                <span className="contact-card__label">{panel.signal.contactLabel}</span>
                <a className="contact-card__email" href={`mailto:${profile.email}`}>
                  {profile.email} <ArrowUpRight aria-hidden="true" />
                </a>
                <div className="contact-card__actions">
                  <a className="btn btn--ink" href={`mailto:${profile.email}?subject=${mailSubject}`}>
                    {panel.signal.sendEmail} <ArrowRight aria-hidden="true" />
                  </a>
                  <button type="button" className="btn btn--outline" onClick={copyEmail} aria-live="polite">
                    {copied ? (
                      <>
                        <CheckIcon aria-hidden="true" /> {panel.signal.copied}
                      </>
                    ) : (
                      <>
                        <CopyIcon aria-hidden="true" /> {panel.signal.copyAddress}
                      </>
                    )}
                  </button>
                  <a className="btn btn--outline" href={profile.resumeUrl} download>
                    {panel.signal.downloadResume} <ArrowUpRight aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="signal-note">
                <span className="signal-dot signal-dot--dark" aria-hidden="true" />
                <div>
                  <strong>{panel.signal.studying}</strong>
                  <p>{profile.availability}</p>
                </div>
              </div>
              <p className="signal-response">
                {panel.signal.responseLine(profile.responseTime, profile.location)}
              </p>

              <ul className="social-list" aria-label={panel.signal.elsewhere}>
                {socials.map((social) => (
                  <li key={social.label}>
                    <span>{social.label}</span>
                    <a href={social.href} target="_blank" rel="noreferrer noopener">
                      {social.handle} <ArrowUpRight aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
              <p className="panel-plain-link">
                {panel.signal.plainPrefix}
                <a href="/portfolio">{panel.signal.plainLink}</a>
                {panel.signal.plainSuffix}
              </p>
            </>
          )}
        </div>

        <footer className="info-panel__foot">
          <button type="button" className="btn btn--ink" onClick={onClose}>
            {panel.keepDriving} <ArrowRight aria-hidden="true" />
          </button>
          <div className="panel-next">
            <span>{nextBase ? panel.nextStop : panel.routeComplete}</span>
            <strong>
              {nextBase ? panel.nextBase(nextBase.number, nextBase.name) : panel.allDocked}
            </strong>
          </div>
        </footer>
      </aside>
    </div>
  );
}
