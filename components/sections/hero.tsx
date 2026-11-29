"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { useGrabbableLetters } from "@/hooks/use-toys";
import { PullCord } from "@/components/fx/pull-cord";
import { ParticlePortrait } from "@/components/fx/particle-portrait";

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


export function Hero() {
  const [lit, setLit] = useState(true);
  // the flicker plays only when the cord switches the lamp back on, not each
  // time Home is shown again (it repaints the whole stage every frame)
  const [pulled, setPulled] = useState(false);
  useGrabbableLetters();
  const nameRef = useRef<HTMLSpanElement | null>(null);

  /* GARG. starts directly under the S of PRATYUSH. Where the S falls depends
     on the font, the size and the screen, so it is measured (layout offsets,
     which ignore the letters' own animations) and handed to the stylesheet. */
  useEffect(() => {
    const line = nameRef.current;
    if (!line) return;
    const place = () => {
      const first = line.querySelector<HTMLElement>(".name-row");
      const s = first?.querySelectorAll<HTMLElement>(".h-letter")[6];
      if (!first || !s) return;
      line.style.setProperty("--s-x", `${s.offsetLeft - first.offsetLeft}px`);
    };
    place();
    document.fonts?.ready.then(place);
    addEventListener("resize", place);
    return () => removeEventListener("resize", place);
  }, []);

  return (
    <>
      <div
        className={`hero${lit ? (pulled ? " is-flick" : "") : " is-dark"}`}
        data-scope
        onAnimationEnd={(e) => e.animationName === "lamp-on" && setPulled(false)}
      >
        {/* the stage: a lamp on the ceiling, its beam, the pool it leaves on
            the floor, and the name floating in it */}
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
            <span className="line line-name" ref={nameRef}>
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

        {/* what I do, said once at reading size, and where I am */}
        <p className="hero-info hero-info-l">
          I build web interfaces and the data tools behind them.
        </p>
        <p className="hero-info hero-info-r">
          Computer Science at the University of Delhi.
          <br />
          Open to internships.
        </p>
      </div>
    </>
  );
}
