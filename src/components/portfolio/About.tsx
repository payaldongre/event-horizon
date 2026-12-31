import { Fragment } from "react";
import { pageCopy, type CopyPart } from "@content/page-copy";
import { alsoWorkingWith, profile, technologies } from "@content/profile";
import { SectionHead } from "@/components/shared/SectionHead";

const { about } = pageCopy;

/** Renders text runs; runs marked `strong` become bold. */
export function CopyParts({ parts }: { parts: CopyPart[] }) {
  return (
    <>
      {parts.map((part, index) =>
        part.strong ? (
          <strong key={index}>{part.text}</strong>
        ) : (
          <Fragment key={index}>{part.text}</Fragment>
        ),
      )}
    </>
  );
}

/** About section: short bio, technology list and the original photo. */
export function About() {
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <SectionHead id="about-title" label={pageCopy.sections.about} />

      <div className="about__grid">
        <div className="about__copy">
          <p className="about__lead">
            <CopyParts parts={about.lead} />
          </p>
          <p>
            <CopyParts parts={about.education} />
          </p>
          <p>{about.techLead}</p>

          <ul className="tech-list" aria-label={about.techListLabel}>
            {technologies.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <p className="about__also">
            {about.alsoPrefix}
            {alsoWorkingWith}
          </p>
        </div>

        <figure className="about__photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={profile.photoUrl}
            alt={about.photoAlt}
            width={1198}
            height={1600}
            loading="lazy"
            decoding="async"
          />
        </figure>
      </div>
    </section>
  );
}
