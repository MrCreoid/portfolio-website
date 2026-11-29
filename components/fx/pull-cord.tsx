"use client";

import { useEffect, useRef } from "react";

/** Rest length of the cord (px), and how far down it has to be pulled before
 *  letting go switches the light. */
const REST = 180;
const PULL_AT = 48;
/** Past these the cord resists (rubber-banding) instead of following 1:1. */
const REACH_X = 140;
const REACH_DOWN = 110;

/** Apple's rubber-band: the further past the bound, the less it follows. */
const band = (over: number, dim: number, c = 0.55) =>
  (over * dim * c) / (dim + c * Math.abs(over));

const soft = (v: number, lo: number, hi: number) =>
  v > hi ? hi + band(v - hi, hi || 60) : v < lo ? lo - band(lo - v, Math.abs(lo) || 60) : v;

/**
 * Spring constants from Apple's two designer parameters: damping ratio (1 is
 * no overshoot) and response (seconds). The cord swings, so X is lightly
 * damped and keeps going for a few swings; Y settles faster, like a cord that
 * cannot compress.
 */
const spring = (damping: number, response: number) => ({
  k: (2 * Math.PI / response) ** 2,
  c: (4 * Math.PI * damping) / response,
});
const SX = spring(0.22, 0.9);
const SY = spring(0.6, 0.35);

/**
 * The stage light's pull cord. Grab the bead and pull it anywhere: it tracks
 * the pointer 1:1 from where you grabbed it, resists past its reach, and on
 * release keeps your hand's velocity and swings back to rest as a pendulum.
 * A downward pull past PULL_AT switches the light. Keyboard: Enter or Space.
 */
export function PullCord({ lit, onToggle }: { lit: boolean; onToggle: () => void }) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<SVGLineElement | null>(null);
  const beadRef = useRef<HTMLButtonElement | null>(null);
  const toggle = useRef(onToggle);
  useEffect(() => {
    toggle.current = onToggle;
  }, [onToggle]);

  useEffect(() => {
    const box = boxRef.current;
    const line = lineRef.current;
    const bead = beadRef.current;
    if (!box || !line || !bead) return;

    // x, y: the bead's offset from its rest point; vx, vy in px/s
    const st = { x: 0, y: 0, vx: 0, vy: 0 };
    let drag: { px: number; py: number; ox: number; oy: number } | null = null;
    let hist: { t: number; x: number; y: number }[] = [];
    let raf = 0;
    let last = 0;

    const paint = () => {
      const ax = box.clientWidth / 2;
      const bx = ax + st.x;
      const by = REST + st.y;
      line.setAttribute("x1", String(ax));
      line.setAttribute("x2", bx.toFixed(1));
      line.setAttribute("y2", by.toFixed(1));
      // the bead hangs along the cord, so it tilts with the swing
      const angle = (-Math.atan2(st.x, REST + st.y) * 180) / Math.PI;
      bead.style.transform = `translate(${st.x.toFixed(1)}px, ${st.y.toFixed(1)}px) rotate(${angle.toFixed(1)}deg)`;
    };

    const step = (t: number) => {
      const dt = Math.min(0.032, (t - last) / 1000 || 0.016);
      last = t;
      // a few substeps keep the light damping stable at 60 and 120 Hz
      for (let i = 0; i < 4; i++) {
        const h = dt / 4;
        st.vx += (-SX.k * st.x - SX.c * st.vx) * h;
        st.vy += (-SY.k * st.y - SY.c * st.vy) * h;
        st.x += st.vx * h;
        st.y += st.vy * h;
      }
      paint();
      const still =
        Math.abs(st.x) < 0.2 && Math.abs(st.y) < 0.2 && Math.abs(st.vx) < 2 && Math.abs(st.vy) < 2;
      if (still) {
        st.x = st.y = st.vx = st.vy = 0;
        paint();
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(step);
    };
    const settle = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };

    const down = (e: PointerEvent) => {
      bead.setPointerCapture(e.pointerId);
      cancelAnimationFrame(raf);
      raf = 0;
      // interruptible: grab it mid-swing and it starts from where it is
      drag = { px: e.clientX, py: e.clientY, ox: st.x, oy: st.y };
      hist = [{ t: e.timeStamp, x: st.x, y: st.y }];
      box.classList.add("is-pulling");
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      st.x = soft(drag.ox + e.clientX - drag.px, -REACH_X, REACH_X);
      st.y = soft(drag.oy + e.clientY - drag.py, 0, REACH_DOWN);
      hist.push({ t: e.timeStamp, x: st.x, y: st.y });
      if (hist.length > 5) hist.shift();
      paint();
    };
    const up = () => {
      if (!drag) return;
      drag = null;
      box.classList.remove("is-pulling");
      // hand the hand's velocity to the springs, so there is no seam
      const a = hist[0];
      const b = hist[hist.length - 1];
      const span = (b.t - a.t) / 1000;
      if (span > 0.004) {
        st.vx = (b.x - a.x) / span;
        st.vy = (b.y - a.y) / span;
      }
      if (st.y >= PULL_AT) toggle.current();
      settle();
    };
    const key = (e: MouseEvent) => {
      // a click with no pointer behind it is Enter or Space
      if (e.detail !== 0) return;
      toggle.current();
      st.vy += 520;
      settle();
    };

    paint();
    bead.addEventListener("pointerdown", down);
    bead.addEventListener("pointermove", move);
    bead.addEventListener("pointerup", up);
    bead.addEventListener("pointercancel", up);
    bead.addEventListener("click", key);
    addEventListener("resize", paint);
    return () => {
      cancelAnimationFrame(raf);
      bead.removeEventListener("pointerdown", down);
      bead.removeEventListener("pointermove", move);
      bead.removeEventListener("pointerup", up);
      bead.removeEventListener("pointercancel", up);
      bead.removeEventListener("click", key);
      removeEventListener("resize", paint);
    };
  }, []);

  return (
    <div className="pull-cord" ref={boxRef}>
      <svg className="pull-cord-svg" aria-hidden="true">
        <line ref={lineRef} x1="0" y1="0" x2="0" y2={REST} />
      </svg>
      <button
        ref={beadRef}
        className="pull-cord-bead"
        style={{ top: REST }}
        aria-pressed={!lit}
        aria-label={lit ? "Pull to switch the spotlight off" : "Pull to switch the spotlight on"}
      />
    </div>
  );
}
