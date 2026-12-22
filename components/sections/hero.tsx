"use client";

import dynamic from "next/dynamic";
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { useGrabbableLetters } from "@/hooks/use-toys";
import { Viewfinder } from "@/components/fx/viewfinder";
import { EMAIL, LINKS, PROJECTS } from "@/lib/data";
import { prefersReducedMotion } from "@/lib/fx";
import { useNavClick, Roll } from "@/components/layout/header";
import { GithubIcon } from "@/components/sections/projects";
import { LinkedInIcon, MailIcon } from "@/components/sections/contact";

// three.js is most of the page's script: let the name appear without waiting
const ParticlePortrait = dynamic(
  () => import("@/components/fx/particle-portrait").then((m) => m.ParticlePortrait),
  { ssr: false },
);

/**
 * One <span> per character so each letter can be grabbed and flung; the
 * glyph itself sits in an inner <i> that the entrance, the hover ripple and
 * the light sweep animate, so the physics and the flourish never share a
 * transform. `from` carries the letter index on across words, so the sweep
 * travels the whole name in one pass.
 */
function SplitText({ text, from = 0 }: { text: string; from?: number }) {
  return (
    <>
      {Array.from(text).map((ch, i) =>
        ch === " " ? (
          <Fragment key={i}> </Fragment>
        ) : (
          <span
            key={i}
            className="h-letter"
            style={{ "--wi": from + i } as CSSProperties}
          >
            <i>{ch}</i>
          </span>
        ),
      )}
    </>
  );
}


/* Dust in the air of the room: fixed positions from a seeded generator, so
   the server and the browser draw the same ones. */
const MOTES = (() => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: 42 }, () => ({
    "--x": `${(rnd() * 100).toFixed(1)}%`,
    "--y": `${(rnd() * 100).toFixed(1)}%`,
    "--s": `${(1 + rnd() * 2.2).toFixed(1)}px`,
    "--a": (0.18 + rnd() * 0.4).toFixed(2),
    "--dx": `${((rnd() - 0.5) * 80).toFixed(0)}px`,
    "--dy": `${(-40 - rnd() * 120).toFixed(0)}px`,
    "--t": `${(14 + rnd() * 18).toFixed(1)}s`,
    "--dl": `${(-rnd() * 30).toFixed(1)}s`,
  }));
})();

/** The time where I am, to the minute: a small live thing in a still corner. */
function LocalTime() {
  const [now, setNow] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
    });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  return (
    <p className="hero-corner hero-corner-l">
      New Delhi <time>{now || "--:--"}</time> IST
    </p>
  );
}

/* The billing block at the foot of a film poster: who did what, in one
   breath. Every credit is on the About or Projects page too. */
const BILLING: [string, string][] = [
  ["machine learning intern", "Experion Labs"],
  ["vice president", "Byte Club"],
  ["interfaces in", "TypeScript, React, Next.js"],
  ["data in", "Python, NumPy, Pandas"],
  ["also featuring", "C, Firebase, Docker"],
  ["guitar and late nights", "himself"],
];

/** How long the title card holds before the lamp comes on. */
const TITLE_CARD = 1700;

/**
 * Opens on a title card (the name alone, centred in a dark room), then cuts
 * to the scene: the lamp comes on, the two halves of the name part and the
 * portrait falls out of the light between them.
 */
export function Hero({ ready = false }: { ready?: boolean }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(() => setOpen(true), prefersReducedMotion() ? 0 : TITLE_CARD);
    return () => clearTimeout(id);
  }, [ready]);
  useGrabbableLetters();
  const nameRef = useRef<HTMLDivElement>(null);

  /* On the title card the two rows of the name stand centred; then they part to the
     left and right of the portrait. Each row's distance to the centre is
     measured into --c, so the move is a transform and can animate. */
  useEffect(() => {
    const box = nameRef.current;
    if (!box) return;
    const measure = () => {
      const b = box.getBoundingClientRect();
      const mid = b.left + b.width / 2;
      box.querySelectorAll<HTMLElement>(".name-row").forEach((row) => {
        // where it is on screen now, less whatever shift it already has
        const r = row.getBoundingClientRect();
        const now = parseFloat(getComputedStyle(row).translate) || 0;
        row.style.setProperty("--c", `${mid - (r.left + r.width / 2) + now}px`);
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    void document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);
  const nav = useNavClick();

  return (
    <>
      <div className={`hero${open ? " is-open" : ""}`} data-scope>
        {/* the stage: a lamp on the ceiling, its beam, the pool it leaves on
            the floor, and the name floating in it */}
        {/* the room itself: a warm lift behind the figure, light diffusing
            down from above, darker corners and film grain */}
        <div className="hero-bg" aria-hidden="true" />
        {/* the stage floor: a darker band the light lands on */}
        <div className="stage-floor" aria-hidden="true" />
        <div className="hero-grain" aria-hidden="true" />
        {/* the edges of the frame are film: sprocket holes running past */}
        <div className="hero-strip hero-strip-l" aria-hidden="true" />
        <div className="hero-strip hero-strip-r" aria-hidden="true" />
        <div className="hero-motes" aria-hidden="true">
          {MOTES.map((m, i) => (
            <i key={i} style={m as CSSProperties} />
          ))}
        </div>
        <div className="hero-light" aria-hidden="true" />
        <div className="hero-lamp" aria-hidden="true" />
        <div className="hero-lens" aria-hidden="true" />
        <div className="hero-floor" aria-hidden="true" />
        {/* the portrait in light-dust: it falls out of the lamp */}
        <ParticlePortrait open={open} />

        <div className="hero-name" ref={nameRef}>
          <h1 className="hero-title">
            <span className="line line-name">
              <span className="name-row">
                <SplitText text="Pratyush" />
              </span>{" "}
              <span className="name-row">
                <SplitText text="Garg" from={8} />
              </span>
            </span>
          </h1>
        </div>

        {/* the sides of the stage: what I do on the left, where I am on the
            right, each at the height of the face, so the portrait stands
            between two voices instead of in an empty room */}
        <div className="hero-info hero-info-l">
          <p>I build web interfaces and the data tools behind them.</p>
          <button type="button" className="hero-cta" onClick={nav("projects")}>
            See the {PROJECTS.length} projects
          </button>
        </div>
        <div className="hero-info hero-info-r">
          <p>Computer Science at the University of Delhi.</p>
          {/* open to internships, and it says so: hover rolls it over to an
              invitation, a click opens the contact page */}
          <button type="button" className="hero-avail" onClick={nav("contact")} aria-label="Open to internships: get in touch">
            <span className="hero-avail-dot" aria-hidden="true" />
            <Roll>Open to internships</Roll>
            <span className="hero-avail-go" aria-hidden="true">
              Let&apos;s talk →
            </span>
          </button>
        </div>

        <p className="hero-billing">
          {BILLING.map(([role, name]) => (
            <Fragment key={role}>
              <span>
                <small>{role}</small> {name}
              </span>{" "}
            </Fragment>
          ))}
        </p>

        {/* the whole stage seen through a camera */}
        <Viewfinder lit={open} />

        {/* and the corners: the time where I am, and where to find me */}
        <LocalTime />
        {/* where to find me: three small brass-rimmed keys; each opens
            sideways on hover to say where it goes */}
        <nav className="hero-corner hero-corner-r hero-links" aria-label="Elsewhere">
          <a className="hero-key" href={LINKS.github} target="_blank" rel="noreferrer" aria-label="GitHub">
            <GithubIcon size={16} />
            <span>GitHub</span>
          </a>
          <a className="hero-key" href={LINKS.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
            <LinkedInIcon />
            <span>LinkedIn</span>
          </a>
          <a className="hero-key" href={`mailto:${EMAIL}`} aria-label="Email">
            <MailIcon />
            <span>Email</span>
          </a>
        </nav>
      </div>
    </>
  );
}
