"use client";

import { useEffect } from "react";
import { animate, stagger, utils } from "animejs";
import { SPRING, prefersReducedMotion } from "@/lib/fx";

/**
 * Grab a letter of the name and fling it — it springs back.
 * The letters themselves are rendered by <SplitText>; this only wires physics.
 */
export function useGrabbableLetters() {
  useEffect(() => {
    const letters = Array.from(document.querySelectorAll<HTMLElement>(".h-letter"));
    const cleanups: (() => void)[] = [];

    letters.forEach((el) => {
      // per-letter state so simultaneous grabs never share or fight over data
      const st = {
        ox: 0,
        oy: 0,
        sx: 0,
        sy: 0,
        dx: 0,
        dy: 0,
        vx: 0,
        vy: 0,
        lastX: 0,
        lastY: 0,
        lastT: 0,
        flingTimer: undefined as ReturnType<typeof setTimeout> | undefined,
      };

      const down = (e: PointerEvent) => {
        // hands off while the letters are in transit to the marquee
        if (el.parentElement?.closest(".is-flying")) return;
        e.preventDefault();
        clearTimeout(st.flingTimer); // a re-grab cancels any pending spring-home
        el.setPointerCapture(e.pointerId);
        el.classList.add("is-grabbed");
        // resume from wherever the letter currently is (it may be mid-spring)
        const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
        st.ox = m.e;
        st.oy = m.f;
        st.dx = st.ox;
        st.dy = st.oy;
        st.sx = e.clientX;
        st.sy = e.clientY;
        st.vx = st.vy = 0;
        st.lastX = e.clientX;
        st.lastY = e.clientY;
        st.lastT = performance.now();
        el.style.transition = "none";
        el.style.transform = `translate(${st.ox}px, ${st.oy}px) rotate(${st.ox * 0.08}deg)`;
      };

      const move = (e: PointerEvent) => {
        if (!el.classList.contains("is-grabbed")) return;
        st.dx = st.ox + (e.clientX - st.sx);
        st.dy = st.oy + (e.clientY - st.sy);
        const t = performance.now();
        const dt = Math.min(Math.max(t - st.lastT, 1), 60);
        st.vx = (e.clientX - st.lastX) / dt;
        st.vy = (e.clientY - st.lastY) / dt;
        st.lastX = e.clientX;
        st.lastY = e.clientY;
        st.lastT = t;
        el.style.transform = `translate(${st.dx}px, ${st.dy}px) rotate(${st.dx * 0.08}deg)`;
      };

      const release = () => {
        if (!el.classList.contains("is-grabbed")) return;
        el.classList.remove("is-grabbed");
        // stale velocity from a pause shouldn't launch the letter
        if (performance.now() - st.lastT > 80) st.vx = st.vy = 0;
        const fx = st.dx + Math.max(Math.min(st.vx * 60, 220), -220);
        const fy = st.dy + Math.max(Math.min(st.vy * 60, 220), -220);
        el.style.transition = "transform 0.09s ease-out";
        el.style.transform = `translate(${fx}px, ${fy}px) rotate(${fx * 0.1}deg)`;
        st.flingTimer = setTimeout(() => {
          el.style.transition = `transform 0.9s ${SPRING}`;
          el.style.transform = "translate(0,0) rotate(0deg)";
        }, 90);
      };

      el.addEventListener("pointerdown", down);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", release);
      el.addEventListener("pointercancel", release);
      el.addEventListener("lostpointercapture", release);

      cleanups.push(() => {
        clearTimeout(st.flingTimer);
        el.removeEventListener("pointerdown", down);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", release);
        el.removeEventListener("pointercancel", release);
        el.removeEventListener("lostpointercapture", release);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);
}

/**
 * The name's glyphs. On entering the home view they rise out of the baseline
 * one after another. The glyph is the inner
 * <i> — the outer span belongs to the grab physics, so the two never fight
 * over one transform.
 */
export function useHeroLetters(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const title = document.querySelector<HTMLElement>(".hero-title");
    if (!title) return;
    title.classList.add("is-lit");
    if (prefersReducedMotion()) return;

    const glyphs = Array.from(
      title.querySelectorAll<HTMLElement>(".h-letter > i, .hero-dot"),
    );
    animate(glyphs, {
      translateY: ["1.15em", "0em"],
      rotate: [9, 0],
      opacity: [0, 1],
      duration: 1150,
      ease: "outExpo",
      delay: stagger(26, { start: 240 }),
    });

    return () => {
      utils.remove(glyphs);
      /* `remove` stops the animation where it stands and leaves that frame
         inline. Stopped on its first one — leaving the view while the name is
         still rising — that is a glyph parked 1.15em low and turned 9°, which
         is how a letter ends up sitting under the line it belongs to. */
      for (const g of glyphs) {
        g.style.transform = "";
        g.style.opacity = "";
      }
      title.classList.remove("is-lit");
    };
  }, [active]);
}

/**
 * Colours the hero portrait only while the pointer is genuinely over him.
 *
 * The element is a rectangle but the photograph inside it is an alpha cut-out,
 * so a plain :hover lit it up from the empty corners of the box. This samples
 * the image's alpha channel at the pointer instead: the frame is drawn once
 * into a small offscreen canvas, and each move reads one pixel from it.
 */