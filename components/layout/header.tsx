"use client";

import { type MouseEvent, type ReactNode } from "react";
import { NAV, type View } from "@/lib/data";
import { usePortfolio } from "@/components/portfolio-provider";

/** Nav clicks pass their own centre so the wipe grows out of the button. */
export function useNavClick() {
  const { goTo } = usePortfolio();
  return (name: View) => (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    goTo(name, r.left + r.width / 2, r.top + r.height / 2);
  };
}

/** A label that rolls up out of its own box on hover, a copy rolling in
 *  under it. The parent's :hover drives it, so it works inside any control. */
export function Roll({ children }: { children: ReactNode }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

export function Header() {
  const { view } = usePortfolio();
  const nav = useNavClick();

  return (
    <>
      {/* the corner mark. On home the floating name lands here as you scroll,
          so the mark itself steps aside there. */}
      <header className={`header${view === "home" ? " is-home" : ""}`}>
        <button className="logo" onClick={nav("home")} aria-label="Go to home">
          {/* set exactly like the floating name, which lands on it */}
          <span className="logo-mark">
            <span>Pratyush</span>
            <span>
              Garg<i>.</i>
            </span>
          </span>
        </button>
        {/* how far down the page you are, as a hairline along the top */}
        <span className="progress-rule" aria-hidden="true" />
      </header>

      {/* the site's navigation, as one glass dock at the bottom of the screen */}
      <nav
        className="nav"
        aria-label="Main"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty("--gx", `${e.clientX - r.left}px`);
        }}
      >
        <span className="nav-indicator" aria-hidden="true" />
        {NAV.map((item) => (
          <button
            key={item.id}
            className={`nav-link${view === item.id ? " is-active" : ""}`}
            onClick={nav(item.id)}
            aria-current={view === item.id ? "page" : undefined}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </>
  );
}
