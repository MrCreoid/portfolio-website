"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/fx";

let take = 0;
/** Which visit this is: counted once per page load. */
function takeNumber() {
  if (!take) {
    take = Number(localStorage.getItem("vf-take") || 0) + 1;
    localStorage.setItem("vf-take", String(take));
  }
  return take;
}


/**
 * The landing page seen through a camera: REC and a running timecode, the
 * scene and take (take = how many times you've come back), an autofocus box
 * that hunts after the cursor and locks onto the name and the buttons, and a click anywhere
 * empty fires the shutter.
 */
export function Viewfinder({ lit }: { lit: boolean }) {
  const tcRef = useRef<HTMLSpanElement>(null);
  const afRef = useRef<HTMLDivElement>(null);
  const takeRef = useRef<HTMLSpanElement>(null);
  const [shots, setShots] = useState(0);
  const [lock, setLock] = useState("");

  // take number: one more per visit (counted once per page load, not each
  // time Home is shown again)
  useEffect(() => {
    if (takeRef.current) takeRef.current.textContent = `TK ${String(takeNumber()).padStart(2, "0")}`;
  }, []);

  // timecode HH:MM:SS:FF at 24 fps since the page opened, written straight
  // into the DOM so it never re-renders React
  useEffect(() => {
    const t0 = performance.now();
    const p = (n: number) => String(n).padStart(2, "0");
    const id = setInterval(() => {
      if (document.hidden || !tcRef.current) return;
      const f = Math.floor(((performance.now() - t0) / 1000) * 24);
      const s = Math.floor(f / 24);
      tcRef.current.textContent = `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}:${p(f % 24)}`;
    }, 1000 / 12);
    return () => clearInterval(id);
  }, []);

  // autofocus: the box chases the pointer with a little lag, and snaps onto
  // the face or the name when the pointer reaches them
  useEffect(() => {
    const af = afRef.current;
    const hero = af?.closest<HTMLElement>(".hero");
    if (!af || !hero || matchMedia("(pointer: coarse)").matches) return;
    let tx = 0, ty = 0, tw = 64, th = 64;
    let x = 0, y = 0, w = 64, h = 64;
    let raf = 0;
    let shown = false;
    let cur = "";
    // the element the box has locked onto, re-measured every frame so it
    // follows a key that opens sideways under the pointer
    let lockEl: Element | null = null;

    const aimAt = (el: Element, pad: number) => {
      const r = hero.getBoundingClientRect();
      const t = el.getBoundingClientRect();
      tx = t.left - r.left + t.width / 2;
      ty = t.top - r.top + t.height / 2;
      tw = t.width + pad * 2;
      th = t.height + pad * 2;
    };

    const step = () => {
      if (lockEl) aimAt(lockEl, lockEl.closest(".hero-title") ? 8 : 6);
      const k = prefersReducedMotion() ? 1 : 0.25;
      x += (tx - x) * k; y += (ty - y) * k;
      w += (tw - w) * k; h += (th - h) * k;
      af.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px)`;
      af.style.width = `${w}px`;
      af.style.height = `${h}px`;
      const done = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tw - w) + Math.abs(th - h) < 0.5;
      raf = done && !lockEl ? 0 : requestAnimationFrame(step);
    };

    const move = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      const el = e.target as Element;
      // a name row, a button or a link: the box snaps around it and says
      // what it is; anywhere else it hunts after the pointer
      lockEl = el.closest(".name-row, a, button");
      let next = "";
      if (lockEl) {
        next = lockEl.classList.contains("name-row")
          ? "Subject"
          : (lockEl.getAttribute("data-af") || lockEl.getAttribute("aria-label") || lockEl.textContent || "").split(":")[0].trim();
        aimAt(lockEl, 6);
      } else {
        tx = e.clientX - r.left;
        ty = e.clientY - r.top;
        tw = th = 64;
      }
      if (next !== cur) setLock((cur = next));
      if (!shown) {
        shown = true;
        x = tx; y = ty; w = tw; h = th;
        af.style.opacity = "1";
      }
      if (!raf) raf = requestAnimationFrame(step);
    };
    const leave = () => {
      shown = false;
      lockEl = null;
      af.style.opacity = "0";
    };

    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  // the shutter: a click on empty stage takes a frame (counted, and the
  // focus box flinches; no flash)
  useEffect(() => {
    const hero = afRef.current?.closest<HTMLElement>(".hero");
    if (!hero) return;
    const click = (e: MouseEvent) => {
      if ((e.target as Element).closest("a, button, .h-letter")) return;
      setShots((n) => n + 1);
      if (prefersReducedMotion()) return;
      afRef.current?.animate(
        [{ scale: 1 }, { scale: 0.86 }, { scale: 1 }],
        { duration: 260, easing: "cubic-bezier(0.34,1.56,0.64,1)", composite: "add" },
      );
    };
    hero.addEventListener("click", click);
    return () => hero.removeEventListener("click", click);
  }, []);

  return (
    <div className="vf" aria-hidden="true">
      <span className="vf-c vf-tl" />
      <span className="vf-c vf-tr" />
      <span className="vf-c vf-bl" />
      <span className="vf-c vf-br" />

      <p className="vf-hud vf-hud-l">
        <span className="vf-rec">REC</span>
        <span ref={tcRef} className="vf-tc">00:00:00:00</span>
        {shots > 0 && <span className="vf-shots">{String(shots).padStart(3, "0")} SHOT{shots > 1 ? "S" : ""}</span>}
      </p>
      <p className="vf-hud vf-hud-r">
        <span>SC 01</span>
        <span ref={takeRef}>TK 01</span>
        <span className="vf-spec">24 FPS · f/1.8 · ISO {lit ? "800" : "12800"}</span>
      </p>

      <div ref={afRef} className={`vf-af${lock ? " is-locked" : ""}`}>
        <i /><i /><i /><i />
        <b>{lock || "AF"}</b>
      </div>
    </div>
  );
}
