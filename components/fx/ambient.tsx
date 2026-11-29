"use client";

import type { View } from "@/lib/data";

/**
 * Everything behind the content: the frosted field and the scrim that keeps
 * copy legible on it.
 */
export function Ambient({ view }: { view: View }) {
  return (
    <>
      <div className="bg-shader" data-view={view} aria-hidden="true" />
      <div className="bg-scrim" aria-hidden="true" />
      {/* cozy mode's lamp: a warm pool that follows the pointer. Always in the
          DOM, lit only by the stylesheet — the cursor loop moves it either
          way, and one transform on a hidden element is not worth branching on */}
      <div className="cozy-lamp" aria-hidden="true" />
    </>
  );
}
