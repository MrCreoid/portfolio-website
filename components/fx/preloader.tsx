"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/fx";

const SESSION_KEY = "pg-intro";
/** Never hold the page longer than this waiting on fonts. */
const FONT_WAIT = 1500;

/**
 * The opening, once per session: the dark stage before the show.
 *
 *   1. the lamp drops from the ceiling on its cord and bounces on the string
 *   2. the pull cord drops in beside it
 *   3. a hand reaches in, pinches the bead and pulls
 *   4. the lamp catches, flickers on, and the room fades into the home page
 *
 * The cord and the hand land exactly where the page's own pull cord hangs
 * (measured from it), and the lamp where the page's lamp is, so the hand-off
 * to the real stage is seamless. Skipped under reduced motion: the loader
 * must never gate the content.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<HTMLDivElement | null>(null);
  const beamRef = useRef<HTMLDivElement | null>(null);
  const cordRef = useRef<HTMLDivElement | null>(null);
  const handRef = useRef<SVGSVGElement | null>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const root = rootRef.current;
    const rig = rigRef.current;
    const beam = beamRef.current;
    const cord = cordRef.current;
    const hand = handRef.current;
    if (!root || !rig || !beam || !cord || !hand) return;

    if (sessionStorage.getItem(SESSION_KEY) || prefersReducedMotion()) {
      root.classList.add("is-gone");
      done.current();
      return;
    }

    let cancelled = false;
    const anims: Animation[] = [];
    const play = (el: Element, k: Keyframe[], o: KeyframeAnimationOptions) => {
      const a = el.animate(k, { fill: "forwards", ...o });
      anims.push(a);
      return a.finished;
    };
    const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

    // where the page's own bead hangs
    const bead = document.querySelector(".pull-cord-bead")?.getBoundingClientRect();
    const bx = bead ? bead.left + bead.width / 2 : innerWidth * 0.8;
    const by = bead ? bead.top + bead.height / 2 : 180;
    root.style.setProperty("--bx", `${bx}px`);
    root.style.setProperty("--by", `${by}px`);

    // a body falling on a cord: accelerating down, caught by the string,
    // bouncing back up and settling
    const drop = (from: number): Keyframe[] => [
      { transform: `translateY(${from}px)`, easing: "cubic-bezier(0.55, 0, 1, 0.45)" },
      { transform: "translateY(16px)", offset: 0.5, easing: "cubic-bezier(0.33, 1, 0.68, 1)" },
      { transform: "translateY(-9px)", offset: 0.68, easing: "cubic-bezier(0.33, 0, 0.67, 1)" },
      { transform: "translateY(4px)", offset: 0.83, easing: "cubic-bezier(0.33, 0, 0.67, 1)" },
      { transform: "translateY(0px)" },
    ];

    const run = async () => {
      await Promise.race([document.fonts?.ready, pause(FONT_WAIT)]);
      if (cancelled) return;
      await pause(250);

      // 1. the lamp drops
      void play(rig, drop(-220), { duration: 1150 });
      await pause(700);
      // 2. the cord drops in after it
      await play(cord, drop(-by - 60), { duration: 1000 });
      if (cancelled) return;

      // 3. the hand comes in from the right, pinches, and pulls
      await play(hand, [{ transform: "translate(260px, 30px)", opacity: 0 }, { transform: "translate(0, 0)", opacity: 1 }], {
        duration: 620,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      });
      await pause(120);
      void play(cord, [{ transform: "translateY(0)" }, { transform: "translateY(44px)" }], {
        duration: 260,
        easing: "cubic-bezier(0.55, 0, 0.45, 1)",
      });
      await play(hand, [{ transform: "translate(0, 0)" }, { transform: "translate(0, 44px)" }], {
        duration: 260,
        easing: "cubic-bezier(0.55, 0, 0.45, 1)",
      });
      if (cancelled) return;

      // 4. the light comes up: one smooth warm-up, lens and beam together,
      // ending exactly as the stage's own light looks
      root.classList.add("is-lit");
      void play(beam, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 650,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      });
      // the hand lets go: the cord springs back, the hand withdraws
      void play(cord, drop(44), { duration: 700 });
      void play(hand, [{ transform: "translate(0, 44px)", opacity: 1 }, { transform: "translate(240px, 10px)", opacity: 0 }], {
        duration: 560,
        delay: 120,
        easing: "cubic-bezier(0.55, 0, 1, 0.45)",
      });
      await pause(650);
      if (cancelled) return;

      // the room fades into the page; the name rises in the light
      done.current();
      root.classList.add("is-revealing");
      sessionStorage.setItem(SESSION_KEY, "1");
      await pause(900);
      root.classList.add("is-gone");
    };
    void run();

    return () => {
      cancelled = true;
      anims.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <div className="preloader" ref={rootRef} aria-hidden="true">
      <div className="pl-beam" ref={beamRef}>
        <span className="pl-floor" />
      </div>
      {/* the lamp on its cord, from above the ceiling */}
      <div className="pl-rig" ref={rigRef}>
        <span className="pl-rig-cord" />
        <span className="pre-lamp">
          <i />
        </span>
      </div>
      {/* the pull cord, from the ceiling to its bead */}
      <div className="pl-cord" ref={cordRef}>
        <span className="pl-cord-string" />
        <span className="pl-cord-bead" />
      </div>
      {/* the hand: a gloved pinch reaching in from the right */}
      <svg className="pl-hand" ref={handRef} viewBox="0 0 160 90">
        <defs>
          <linearGradient id="pl-skin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f4e6cf" />
            <stop offset="1" stopColor="#c9ad86" />
          </linearGradient>
        </defs>
        <rect x="104" y="22" width="70" height="46" rx="10" fill="#4a1626" />
        <rect x="98" y="20" width="12" height="50" rx="5" fill="#e8d5b5" />
        <ellipse cx="78" cy="45" rx="28" ry="21" fill="url(#pl-skin)" />
        <rect x="40" y="40" width="44" height="11" rx="5.5" fill="#d8bf9a" />
        <rect x="16" y="27" width="66" height="13" rx="6.5" fill="url(#pl-skin)" />
        <rect x="22" y="51" width="50" height="12" rx="6" fill="url(#pl-skin)" />
      </svg>
    </div>
  );
}
