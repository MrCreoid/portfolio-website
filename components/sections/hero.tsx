"use client";

import { Fragment, useEffect, useState, type CSSProperties } from "react";
import { useGrabbableLetters } from "@/hooks/use-toys";
import { PullCord } from "@/components/fx/pull-cord";
import { ParticlePortrait } from "@/components/fx/particle-portrait";
import { EMAIL, LINKS } from "@/lib/data";
import { useNavClick, Roll } from "@/components/layout/header";
import { GithubIcon } from "@/components/sections/projects";
import { LinkedInIcon, MailIcon } from "@/components/sections/contact";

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

export function Hero() {
  const [lit, setLit] = useState(true);
  // the flicker plays only when the cord switches the lamp back on, not each
  // time Home is shown again (it repaints the whole stage every frame)
  const [pulled, setPulled] = useState(false);
  useGrabbableLetters();
  const nav = useNavClick();

  return (
    <>
      <div
        className={`hero${lit ? (pulled ? " is-flick" : "") : " is-dark"}`}
        data-scope
        onAnimationEnd={(e) => e.animationName === "lamp-on" && setPulled(false)}
      >
        {/* the stage: a lamp on the ceiling, its beam, the pool it leaves on
            the floor, and the name floating in it */}
        {/* the room itself: a warm lift behind the figure, light diffusing
            down from above, darker corners and film grain */}
        <div className="hero-bg" aria-hidden="true" />
        {/* the stage floor: a darker band the light lands on */}
        <div className="stage-floor" aria-hidden="true" />
        <div className="hero-grain" aria-hidden="true" />
        <div className="hero-light" aria-hidden="true" />
        <div className="hero-lamp" aria-hidden="true" />
        <div className="hero-lens" aria-hidden="true" />
        <div className="hero-floor" aria-hidden="true" />
        {/* two soft glows in the empty sides of the room, drifting slowly */}
        <div className="hero-glow hero-glow-l" aria-hidden="true" />
        <div className="hero-glow hero-glow-r" aria-hidden="true" />
        {/* the portrait in light-dust, standing in the beam in front of the name */}
        <ParticlePortrait />

        {/* the light's pull cord, hanging from the ceiling at the top right */}
        <PullCord lit={lit} onToggle={() => {
          setPulled(true);
          setLit((l) => !l);
        }} />

        <div className="hero-name">
          <h1 className="hero-title">
            <span className="line line-name">
              <span className="name-row">
                <SplitText text="Pratyush" />
              </span>{" "}
              <span className="name-row">
                <SplitText text="Garg" from={8} />
                <span className="hero-dot">.</span>
              </span>
            </span>
          </h1>
        </div>

        {/* the sides of the stage: what I do on the left, where I am on the
            right, each at the height of the face, so the portrait stands
            between two voices instead of in an empty room */}
        <p className="hero-info hero-info-l">
          I build web interfaces and the data tools behind them.
        </p>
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
