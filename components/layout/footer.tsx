"use client";

import { EMAIL, LINKS } from "@/lib/data";

/** The foot of every page but home: who made it, and where else to find him. */
export function Footer() {
  return (
    <footer className="footer">
      <span>Pratyush Garg, 2026</span>
      <nav className="footer-links" aria-label="Elsewhere">
        <a href={LINKS.github} target="_blank" rel="noopener">
          GitHub
        </a>
        <a href={LINKS.linkedin} target="_blank" rel="noopener">
          LinkedIn
        </a>
        <a href={`mailto:${EMAIL}`}>Email</a>
      </nav>
    </footer>
  );
}
