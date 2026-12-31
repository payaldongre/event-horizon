import { gameCopy } from "@content/game";
import { profile } from "@content/profile";
import { ModeToggle } from "@/components/shared/ModeToggle";
import { ArrowRight } from "@/components/shared/Icons";

const { intro } = gameCopy;

export function Intro({ onStart }: { onStart: () => void }) {
  return (
    <section className="intro" aria-labelledby="intro-title">
      <header className="intro__bar">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">
            {gameCopy.brandMark}
          </span>
          <span className="brand__text">
            {profile.name}
            <small>{intro.brandSub}</small>
          </span>
        </div>
        <ModeToggle active="game" />
      </header>

      <div className="intro__body">
        <p className="intro__eyebrow">
          <span className="signal-dot" />
          {intro.eyebrow}
        </p>
        <h1 id="intro-title" className="intro__title">
          {intro.title}
          <br />
          <em>{intro.titleEm}</em>
        </h1>
        <p className="intro__lede">{profile.intro}</p>

        <div className="intro__actions">
          <button type="button" className="btn btn--primary btn--lg" onClick={onStart}>
            {intro.start} <ArrowRight />
          </button>
          <a className="btn btn--ghost btn--lg" href="/portfolio">
            {intro.openPortfolio}
          </a>
        </div>

        <dl className="intro__facts">
          {intro.facts.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <footer className="intro__foot">
        <span>{intro.foot}</span>
        <span className="intro__hint">{intro.hint}</span>
      </footer>
    </section>
  );
}
