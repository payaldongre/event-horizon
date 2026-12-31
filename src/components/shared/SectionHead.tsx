import type { ReactNode } from "react";

/** Section heading: "/ label" with a thin rule and optional trailing link. */
export function SectionHead({
  id,
  label,
  more,
}: {
  id: string;
  label: string;
  more?: ReactNode;
}) {
  return (
    <header className="sec-head">
      <div className="sec-head__row">
        <h2 id={id}>
          <span className="slash" aria-hidden="true">
            /
          </span>{" "}
          {label}
        </h2>
        <span className="sec-head__rule" aria-hidden="true" />
        {more}
      </div>
    </header>
  );
}
