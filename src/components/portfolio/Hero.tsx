import { pageCopy } from "@content/page-copy";
import { profile } from "@content/profile";
import { PortraitAscii } from "@/components/ascii/PortraitAscii";
import { FileIcon, MailIcon } from "@/components/shared/Icons";

const { hero } = pageCopy;

/** Hero section: ASCII portrait, greeting, "Say hi!" and "Resume" buttons. */
export function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero__inner">
        <div className="hero__portrait">
          <PortraitAscii label={hero.portraitLabel} />
        </div>

        <div className="hero__copy">
          <h1 id="hero-title" className="hero__title">
            <span className="hero__title-text">
              {hero.titleBefore}
              <strong>{hero.titleName}</strong>
              {hero.titleAfter}
            </span>
            <span className="hero__cursor" aria-hidden="true" />
          </h1>
          <p className="hero__intro">{profile.heroIntro}</p>
          <div className="hero__actions">
            <a className="say-hi" href={`mailto:${profile.email}`}>
              <MailIcon />
              {hero.sayHi}
            </a>
            <a
              className="say-hi"
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FileIcon />
              {hero.resumeLabel}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
