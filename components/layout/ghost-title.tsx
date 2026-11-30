"use client";

import { useEffect, useRef } from "react";

/**
 * A page's name, huge and blurred behind it, spanning the window from edge
 * to edge. Each word is a different width, so its width per em is measured
 * once (when its view is first shown and the font has loaded) and handed to
 * the stylesheet, which sizes it to the viewport from then on: no resize
 * handling needed.
 */
export function GhostTitle({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = el.scrollWidth;
      if (!w) return false; // the view is hidden: try again when it shows
      el.style.setProperty("--fit", String(w / parseFloat(getComputedStyle(el).fontSize)));
      return true;
    };
    const ro = new ResizeObserver(() => {
      if (measure()) ro.disconnect();
    });
    document.fonts?.ready.then(() => {
      if (!measure()) ro.observe(el);
    });
    return () => ro.disconnect();
  }, []);
  return (
    <span className="ghost-title" aria-hidden="true" ref={ref}>
      {children}
    </span>
  );
}
