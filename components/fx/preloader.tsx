"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/fx";

const SESSION_KEY = "pg-intro";
/** Never hold the page longer than this waiting on fonts. */
const FONT_WAIT = 1500;
/** One count of the leader. */
const BEAT = 620;

/**
 * The opening, once per session: a film leader. A sweep goes round the dial
 * for 3, 2, 1, then a hard cut to the page. Skipped under reduced motion:
 * the loader must never gate the content.
 */
export function Preloader({ onDone }: { onDone: () => void }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const sweepRef = useRef<HTMLSpanElement | null>(null);
  const numRef = useRef<HTMLElement | null>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const root = rootRef.current;
    const sweep = sweepRef.current;
    const num = numRef.current;
    if (!root || !sweep || !num) return;

    if (sessionStorage.getItem(SESSION_KEY) || prefersReducedMotion()) {
      root.classList.add("is-gone");
      done.current();
      return;
    }

    let cancelled = false;
    let anim: Animation | undefined;
    const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

    const run = async () => {
      await Promise.race([document.fonts?.ready, pause(FONT_WAIT)]);
      for (const n of [3, 2, 1]) {
        if (cancelled) return;
        num.textContent = String(n);
        anim = sweep.animate([{ "--angle": "0deg" }, { "--angle": "360deg" }], { duration: BEAT });
        await anim.finished.catch(() => {});
      }
      if (cancelled) return;
      // the cut: one white frame, then the picture
      root.classList.add("is-cut");
      await pause(70);
      done.current();
      root.classList.add("is-revealing");
      sessionStorage.setItem(SESSION_KEY, "1");
      await pause(450);
      root.classList.add("is-gone");
    };
    void run();

    return () => {
      cancelled = true;
      anim?.cancel();
    };
  }, []);

  return (
    <div className="preloader" ref={rootRef} aria-hidden="true">
      <div className="pl-leader">
        <span className="pl-sweep" ref={sweepRef} />
        <span className="pl-ring" />
        <span className="pl-ring pl-ring-2" />
        <span className="pl-cross" />
        <b className="pl-num" ref={numRef}>
          3
        </b>
      </div>
      <p className="pl-cap">Reel 01 · Pratyush Garg</p>
    </div>
  );
}
