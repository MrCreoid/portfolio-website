"use client";

import { useState } from "react";
import { GhostTitle } from "@/components/layout/ghost-title";
import { BEYOND, LINKS, SKILLS, TIMELINE, WHAT_I_DO } from "@/lib/data";
import { useNavClick } from "@/components/layout/header";
import { DeskFigure } from "@/components/fx/desk-figure";

/** Which part of the desk each off-the-clock note is about. */
const PART: Record<string, string> = {
  Cinephile: "film",
  Guitarist: "guitar",
  "Night owl": "night",
};

const CREDITS = [
  ["Based in", "New Delhi"],
  ["Studying", "B.Tech Computer Science"],
  ["Interned at", "Experion Labs"],
  ["Led", "Byte Club"],
  ["Open to", "Internships"],
];

export function About() {
  const nav = useNavClick();
  // the desk object (and its note) the pointer or keyboard is on
  const [part, setPart] = useState<string | null>(null);
  const pick = (e: React.SyntheticEvent) =>
    setPart((e.target as Element).closest("[data-part]")?.getAttribute("data-part") ?? null);

  return (
    <div className="container section-top about">
      {/* the page's name, huge and blurred behind it, as the home page sets the name */}
      <GhostTitle>About</GhostTitle>

      <section className="ab-intro">
        <div>
          <h2 className="page-title">I build things for the web, mostly late at night</h2>
          <p className="ab-lede">
            Second-year Computer Science student at the University of Delhi, working
            mostly in React, TypeScript and Python.
          </p>
          <div className="ab-actions">
            <a className="btn btn-primary" href={LINKS.resume} target="_blank" rel="noopener">
              Résumé
            </a>
            <button type="button" className="link" onClick={nav("contact")}>
              Get in touch
            </button>
          </div>
        </div>
        {/* the opening credits. A portrait can take this side once one is chosen */}
        <dl className="credits">
          {CREDITS.map(([role, name]) => (
            <div key={role}>
              <dt>{role}</dt>
              <dd>{name}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="ab-block">
        <h2 className="ab-title">What I do</h2>
        <ul className="rows">
          {WHAT_I_DO.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="ab-block">
        <h2 className="ab-title">Timeline</h2>
        <ol className="ab-track">
          {TIMELINE.map((stop) => (
            <li key={stop.title}>
              <span className="ab-year">{stop.date}</span>
              <span className="ab-role">{stop.title}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="ab-block">
        <h2 className="ab-title">Skills</h2>
        <p className="ab-key">The brighter ones I use every day.</p>
        <ul className="ab-skills">
          {SKILLS.map((skill) => (
            <li key={skill.name} className={skill.status === "daily" ? "is-daily" : ""} title={skill.note}>
              {skill.name}
            </li>
          ))}
        </ul>
      </section>

      <section className="ab-block">
        <h2 className="ab-title">Off the clock</h2>
        {/* Point at a note or at the thing on the desk it is about: the two
            light up together and the rest of the desk falls back. */}
        <div
          className="ab-desk"
          data-focus={part ?? undefined}
          onPointerOver={pick}
          onPointerLeave={() => setPart(null)}
          onFocus={pick}
          onBlur={() => setPart(null)}
        >
          <div className="desk-stage">
            <DeskFigure />
          </div>
          <div className="ab-notes">
          {BEYOND.map((card) => (
            <div className="ab-note" data-part={PART[card.title]} key={card.title} tabIndex={0}>
              <h3>{card.title}</h3>
              <p>
                {card.body}
                {card.link && (
                  <a className="lb-link" href={card.link.href} target="_blank" rel="noopener">
                    {card.link.label}
                  </a>
                )}
              </p>
            </div>
          ))}
          </div>
        </div>
      </section>
    </div>
  );
}
