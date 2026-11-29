/**
 * Line-drawn marks — one sprite sheet, used everywhere.
 *
 * A real <symbol>/<use> sprite rather than a component per drawing: the
 * geometry is in the document once, every instance after that is a <use>
 * reference that costs nothing, and the browser caches the paint. `MarkDefs`
 * mounts the sheet (once, in the layout); `Mark` draws from it.
 *
 * Every mark is stroke-only on a 24-unit grid and inherits `currentColor`, so
 * one rule in the stylesheet re-inks the whole set and a mark can be lime in
 * one place and cobalt in another without a second copy of the path. None of
 * them is a horizontal rule — a rule is furniture, these are drawings.
 */

const S = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export type MarkName =
  | "arc"
  | "bracket"
  | "crosshair"
  | "burst"
  | "wave"
  | "nodes"
  | "scale"
  | "orbit"
  | "stack"
  | "quote";

export function MarkDefs() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
    >
      <defs>
        {/* three concentric arcs, opening right — the section mark */}
        <symbol id="mk-arc" viewBox="0 0 24 24">
          <g {...S}>
            <path d="M8 3a11 11 0 0 1 0 18" />
            <path d="M13 7a7 7 0 0 1 0 10" />
            <path d="M18 10.5a3 3 0 0 1 0 3" />
          </g>
        </symbol>

        {/* a corner bracket with its register tick — frames a thing */}
        <symbol id="mk-bracket" viewBox="0 0 24 24">
          <g {...S}>
            <path d="M3 9V3h6" />
            <path d="M21 15v6h-6" />
            <path d="M3 15v6h6" opacity="0.35" />
            <path d="M21 9V3h-6" opacity="0.35" />
          </g>
        </symbol>

        {/* a surveyor's crosshair — marks a point exactly */}
        <symbol id="mk-crosshair" viewBox="0 0 24 24">
          <g {...S}>
            <circle cx="12" cy="12" r="6.5" />
            <path d="M12 1.5v5M12 17.5v5M1.5 12h5M17.5 12h5" />
          </g>
        </symbol>

        {/* a six-ray burst — the spot colour's own glyph */}
        <symbol id="mk-burst" viewBox="0 0 24 24">
          <g {...S}>
            <path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7" />
          </g>
        </symbol>

        {/* a drawn wave — the only curve in the set that goes somewhere */}
        <symbol id="mk-wave" viewBox="0 0 24 24">
          <g {...S}>
            <path d="M1 15c3.5 0 3.5-6 7-6s3.5 6 7 6 3.5-6 7-6" />
          </g>
        </symbol>

        {/* three nodes on a path — a small constellation */}
        <symbol id="mk-nodes" viewBox="0 0 24 24">
          <g {...S}>
            <path d="m4 18 6-9 5 4 5-9" />
            <circle cx="4" cy="18" r="1.6" />
            <circle cx="10" cy="9" r="1.6" />
            <circle cx="15" cy="13" r="1.6" />
            <circle cx="20" cy="4" r="1.6" />
          </g>
        </symbol>

        {/* a vertical measure — ticks on a scale, read top to bottom */}
        <symbol id="mk-scale" viewBox="0 0 24 24">
          <g {...S}>
            <path d="M6 2v20" />
            <path d="M6 4h9M6 9h5M6 14h9M6 19h5" />
          </g>
        </symbol>

        {/* an ellipse off its axis with a body on it */}
        <symbol id="mk-orbit" viewBox="0 0 24 24">
          <g {...S}>
            <ellipse cx="12" cy="12" rx="10.5" ry="5" transform="rotate(-28 12 12)" />
            <circle cx="19" cy="7.5" r="2" />
          </g>
        </symbol>

        {/* stacked chevrons — the downward hint */}
        <symbol id="mk-stack" viewBox="0 0 24 24">
          <g {...S}>
            <path d="m5 6 7 5 7-5" opacity="0.3" />
            <path d="m5 12 7 5 7-5" opacity="0.6" />
            <path d="m5 18 1.5 1" opacity="0" />
          </g>
        </symbol>

        {/* an open quote, drawn — for the one pulled line on the page */}
        <symbol id="mk-quote" viewBox="0 0 24 24">
          <g {...S}>
            <path d="M9 15a5 5 0 1 1-5-5c0-3 1.5-5 4-6" />
            <path d="M21 15a5 5 0 1 1-5-5c0-3 1.5-5 4-6" />
          </g>
        </symbol>
      </defs>
    </svg>
  );
}

/** One instance of a mark. Sized and inked by CSS, never by props. */
export function Mark({
  name,
  className,
}: {
  name: MarkName;
  className?: string;
}) {
  return (
    <svg
      className={className ? `mark ${className}` : "mark"}
      aria-hidden="true"
      focusable="false"
    >
      <use href={`#mk-${name}`} />
    </svg>
  );
}
