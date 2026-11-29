"use client";

import { useEffect } from "react";
import type Lenis from "lenis";
import type { View } from "@/lib/data";
import { gsap, ScrollTrigger, getLenis, startLenis } from "@/lib/scroll";
import { prefersReducedMotion, splitWords } from "@/lib/fx";

const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) =>
  Array.from(c.querySelectorAll<T>(s));

/** How far a doubled marquee track travels before it repeats.
 *
 *  Not `scrollWidth / 2`: the track is a flex row with a gap, and `scrollWidth`
 *  has no trailing gap after the last item — so the naive half is short by half
 *  a gap, and the band jumps back by that much on every cycle. */
const repeatWidth = (track: HTMLElement) =>
  (track.scrollWidth + (parseFloat(getComputedStyle(track).columnGap) || 0)) / 2;

/**
 * One edge of ink travelling through a paragraph.
 *
 * The words are laid end to end in reading order — each line's own width added
 * to the ones above it — and the scroll drives a single head along that path.
 * A word behind the head is inked, one ahead of it is not, and the one the head
 * is crossing carries the edge itself, so the fill is continuous rather than
 * stepped word by word.
 *
 * Geometry comes from layout offsets rather than rects: the paragraph may be
 * carrying a parallax transform, and offsets are the one measure that ignores
 * it. Only the words whose fill actually changed are written, which on any
 * given frame is the one or two under the head.
 */
const inkFill = (el: HTMLElement) => {
  const words = splitWords(el);
  if (!words.length) return;

  let starts: number[] = [];
  let widths: number[] = [];
  let total = 1;
  const last: number[] = new Array(words.length).fill(-1);

  const measure = () => {
    const geo = words.map((w) => ({ t: w.offsetTop, l: w.offsetLeft, w: w.offsetWidth }));
    // reading order, and a new line wherever the top steps down
    const order = geo.map((_, i) => i).sort((a, b) => geo[a].t - geo[b].t || geo[a].l - geo[b].l);
    starts = new Array(words.length).fill(0);
    widths = geo.map((g) => g.w || 1);
    let cum = 0;
    for (let i = 0; i < order.length; ) {
      const top = geo[order[i]].t;
      let j = i;
      while (j < order.length && geo[order[j]].t - top < 4) j++;
      const line = order.slice(i, j);
      const left = Math.min(...line.map((k) => geo[k].l));
      let right = left;
      for (const k of line) {
        starts[k] = cum + (geo[k].l - left);
        right = Math.max(right, geo[k].l + geo[k].w);
      }
      cum += right - left;
      i = j;
    }
    total = cum || 1;
    last.fill(-1);
  };

  const state = { p: 0 };
  const paint = () => {
    const head = state.p * total;
    for (let i = 0; i < words.length; i++) {
      const v = Math.round(Math.max(0, Math.min(1, (head - starts[i]) / widths[i])) * 100);
      if (v === last[i]) continue;
      last[i] = v;
      words[i].style.setProperty("--fill", `${v}%`);
    }
  };

  measure();
  /* A paragraph that is already on screen when the view opens has no scroll
     above it to fill with — both ends of the trigger clamp to zero and the
     head never leaves the first word, so the lede of "About" simply sat there
     in half-tone waiting for a scroll that had already happened. If there is
     no runway, the paragraph is one you are reading now: it is inked. */
  if (el.getBoundingClientRect().top < innerHeight * 0.85) {
    state.p = 1;
    paint();
    return;
  }
  paint();
  gsap.to(state, {
    p: 1,
    ease: "none",
    onUpdate: paint,
    scrollTrigger: {
      trigger: el,
      // Both ends are clamped into the scroll, and the far one is a distance
      // rather than a second position: a paragraph already on screen when the
      // view opens has both positions behind it, and two clamped positions
      // collapse onto scroll 0 — a zero-length trigger that never moves.
      start: "clamp(top 88%)",
      end: "clamp(+=55%)",
      scrub: true,
      invalidateOnRefresh: true,
      onRefresh: measure,
    },
  });
};

/**
 * The scroll chrome that lives outside any one view: Lenis itself, the header
 * that ducks on the way down and returns on the way up, the red progress rule
 * under it, and the telemetry readout.
 */
export function useScrollChrome(ready: boolean) {
  useEffect(() => {
    if (!ready || prefersReducedMotion()) return;
    const lenis = startLenis();
    if (!lenis) return;

    const rule = document.querySelector<HTMLElement>(".progress-rule");
    const onScroll = (l: Lenis) => {
      if (rule) rule.style.transform = `scaleX(${l.progress})`;
    };
    /* The velocity skew is gone. It wrote a skewY() onto the whole active view
       every frame from the scroll speed, which sheared every line of type on
       the page as you moved — the single loudest "interaction demo" signal
       here, a full-page repaint per frame, and the thing that made the site
       hardest to read once a reader had zoomed in. */

    lenis.on("scroll", onScroll);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      lenis.off("scroll", onScroll);
    };
  }, [ready]);
}

/**
 * Scroll-linked motion inside the active view, declared in the markup:
 *
 *   data-parallax="0.3"   moves against the scroll by 0.3 × 60vh across its
 *                         [data-scope] ancestor (negative lags behind)
 *   data-drift="-35"      slides horizontally from 10% to -35% of its width
 *   data-fade             fades to 20% as its scope leaves the top of the screen
 *   data-scrub-words      words resolve one by one as the reader reaches them
 *   data-rail             a rule that draws itself down its parent
 *   data-pass             gains .is-passed once the reader is past it
 *
 * Everything is scoped to the view and torn down when it goes, so the four
 * hidden views never own a trigger.
 */
export function useViewScrollFx(view: View, ready: boolean) {
  useEffect(() => {
    if (!ready || prefersReducedMotion()) return;
    const root = document.getElementById(`view-${view}`);
    if (!root) return;

    const scope = (el: Element) => el.closest("[data-scope]") ?? el;
    const across = (el: Element) => ({
      trigger: scope(el),
      start: "clamp(top bottom)",
      end: "clamp(bottom top)",
      scrub: true,
      invalidateOnRefresh: true,
    });

    const ctx = gsap.context(() => {
      for (const el of $$("[data-parallax]", root)) {
        const speed = parseFloat(el.dataset.parallax || "0.2");
        gsap.fromTo(
          el,
          { y: 0 },
          { y: () => -speed * innerHeight * 0.6, ease: "none", scrollTrigger: across(el) },
        );
      }
      for (const el of $$("[data-drift]", root)) {
        gsap.fromTo(
          el,
          // not a positive start: a track many times the width of the viewport
          // parks its left edge hundreds of pixels in, and the band arrives
          // with its left half empty
          { xPercent: -4 },
          { xPercent: parseFloat(el.dataset.drift || "-30"), ease: "none", scrollTrigger: across(el) },
        );
      }
      for (const el of $$("[data-fade]", root)) {
        gsap.to(el, {
          opacity: 0.2,
          ease: "none",
          scrollTrigger: { trigger: scope(el), start: "clamp(top top)", end: "bottom top", scrub: true },
        });
      }
      for (const el of $$("[data-scrub-words]", root)) {
        gsap.fromTo(
          splitWords(el),
          // 0.14 was a word you could see was there but could not read — the
          // effect was costing the reader the paragraph. It resolves from
          // half-tone to full now, which is the same gesture and still legible
          // at every point in it.
          { opacity: 0.55 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.04,
            // clamp: a paragraph near the foot of the page must still be
            // able to finish resolving before the scroll runs out
            scrollTrigger: { trigger: el, start: "top 88%", end: "clamp(top 45%)", scrub: true },
          },
        );
      }
      for (const el of $$("[data-rail]", root)) {
        gsap.fromTo(
          el,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top 72%", end: "bottom 60%", scrub: true },
          },
        );
      }
      for (const el of $$("[data-ink]", root)) {
        inkFill(el);
      }
      /* The field is the hero's atmosphere and nothing beyond it.
         `data-view` already drops it on the other four views, but the home
         view is four screens tall and the wash was following the reader all
         the way down — which turns the second plate into ambient glow across
         the whole page, the one thing the design contract rules out. It burns
         off with the hero and the paper goes back to being near-black. */
      const field = document.querySelector<HTMLElement>(".bg-shader");
      const heroEl = root.querySelector<HTMLElement>(".hero");
      if (field && heroEl) {
        gsap.fromTo(
          field,
          { opacity: 1 },
          {
            opacity: 0.16,
            ease: "none",
            scrollTrigger: { trigger: heroEl, start: "top top", end: "bottom top", scrub: true },
          },
        );
      }
      for (const el of $$("[data-pass]", root)) {
        // a latch, not a toggle: toggleClass ends at "bottom top", so anything
        // that scrolled off the top lost the class it had just earned
        ScrollTrigger.create({
          trigger: el,
          start: "top 62%",
          onEnter: () => el.classList.add("is-passed"),
          onLeaveBack: () => el.classList.remove("is-passed"),
        });
      }
    }, root);

    // the marquee runs on the scroll's own velocity: faster when you scroll
    // fast, backwards when you scroll up, barely moving when you stop
    const tracks = $$(".marquee-track", root);
    const pos = tracks.map(() => 0);
    let halves = tracks.map(repeatWidth);
    const measure = () => {
      halves = tracks.map(repeatWidth);
    };
    const tick = (_t: number, dt: number) => {
      const l = getLenis();
      const speed = 60 + Math.min(Math.abs(l?.velocity ?? 0) * 9, 900);
      // idle: the band gives up on the reader and drifts the other way for a
      // beat every eight seconds, then goes back to its own direction
      const idling = document.body.classList.contains("is-idle");
      const dir = (l?.direction || 1) * (idling && (_t / 1000) % 8 > 6 ? -1 : 1);
      tracks.forEach((track, i) => {
        const half = halves[i];
        if (!half) return;
        const slow = track.parentElement?.matches(":hover") ? 0.22 : 1;
        const sign = (i % 2 ? 1 : -1) * dir;
        pos[i] = (pos[i] + (sign * speed * slow * dt) / 1000) % half;
        const x = pos[i] > 0 ? pos[i] - half : pos[i];
        track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      });
    };
    if (tracks.length) {
      gsap.ticker.add(tick);
      addEventListener("resize", measure);
    }

    // the view just became display:block — measure it once it has painted
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(raf);
      ctx.revert();
      if (tracks.length) {
        gsap.ticker.remove(tick);
        removeEventListener("resize", measure);
        tracks.forEach((t) => (t.style.transform = ""));
      }
    };
  }, [view, ready]);
}
