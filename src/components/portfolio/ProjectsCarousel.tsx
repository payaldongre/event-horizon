"use client";

import { useCallback, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { pageCopy } from "@content/page-copy";
import type { Project } from "@content/projects";
import { ArrowUpRight, ChevronLeftIcon, ChevronRightIcon, GitHubIcon } from "@/components/shared/Icons";
import { ProjectCover } from "./ProjectCover";

const { projects: copy } = pageCopy;

/**
 * Gazi-style project carousel: one large rounded image slide per project with
 * title, short description and stack over the image. Thin arrows sit inside
 * the left and right edges, dash indicators below. Link text is replaced by
 * icon links with accessible labels.
 */
export function ProjectsCarousel({ projects }: { projects: Project[] }) {
  const count = projects.length;
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);

  const go = useCallback(
    (next: number) => {
      if (count < 1) return;
      setIndex(((next % count) + count) % count);
    },
    [count],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(index + 1);
    }
  };

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchX.current = event.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchX.current === null) return;
    const dx = (event.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 44) go(index + (dx < 0 ? 1 : -1));
  };

  if (count === 0) return null;

  return (
    <div className="sw">
      <div
        className="sw-viewport"
        role="region"
        aria-roledescription="carousel"
        aria-label={copy.regionLabel}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="sw-track" style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}>
          {projects.map((project, i) => {
            const current = i === index;
            return (
              <article
                key={project.slug}
                className="sw-slide"
                aria-roledescription="slide"
                aria-label={copy.slideLabel(i + 1, count, project.title)}
                aria-hidden={!current}
                inert={!current}
              >
                <div className="sw-card">
                  <div className="sw-card__art">
                    <ProjectCover slug={project.slug} />
                  </div>
                  <div className="sw-card__shade" aria-hidden="true" />
                  <div className="sw-card__content">
                    <h3>{project.title}</h3>
                    <p className="sw-card__summary">{project.summary}</p>
                    <p className="sw-card__stack">{project.stack.join(" · ")}</p>
                    <div className="sw-card__links">
                      {project.githubUrl && (
                        <a
                          className="sw-icon-link"
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          aria-label={copy.githubLabel(project.title)}
                          tabIndex={current ? undefined : -1}
                        >
                          <GitHubIcon />
                        </a>
                      )}
                      {project.hostedUrl && (
                        <a
                          className="sw-icon-link"
                          href={project.hostedUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          aria-label={copy.liveLabel(project.title)}
                          tabIndex={current ? undefined : -1}
                        >
                          <ArrowUpRight />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <button
          type="button"
          className="sw-arrow sw-arrow--prev"
          aria-label={copy.prevLabel}
          onClick={() => go(index - 1)}
        >
          <ChevronLeftIcon />
        </button>
        <button
          type="button"
          className="sw-arrow sw-arrow--next"
          aria-label={copy.nextLabel}
          onClick={() => go(index + 1)}
        >
          <ChevronRightIcon />
        </button>
      </div>

      <div className="sw-controls">
        <div className="sw-dots" role="group" aria-label={copy.dotsLabel}>
          {projects.map((project, i) => (
            <button
              key={project.slug}
              type="button"
              className={`sw-dot${i === index ? " is-active" : ""}`}
              aria-label={copy.dotLabel(project.title)}
              aria-current={i === index ? "true" : undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {copy.statusLabel(index + 1, count, projects[index]?.title ?? "")}
      </p>
    </div>
  );
}
