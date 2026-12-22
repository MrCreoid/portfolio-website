"use client";

import { useState } from "react";
import { ACHIEVEMENTS, type Achievement } from "@/lib/data";
import { usePortfolio } from "@/components/portfolio-provider";
import { FallbackImage } from "@/components/ui/fallback-image";
import { useNavClick } from "@/components/layout/header";
import { GhostTitle } from "@/components/layout/ghost-title";

function AchievementRow({ item }: { item: Achievement }) {
  const { openLightbox } = usePortfolio();
  // an image that 404s removes itself, so track whether one is actually there
  const [hasImage, setHasImage] = useState(Boolean(item.image));

  /* A row with no scan behind it is not a control. It used to open a toast
     addressed to the site's author — "drop the certificate image into
     public/assets" — which is a note to me, shown to a visitor. */
  const open = hasImage && item.image
    ? () => openLightbox({ src: item.image!, caption: item.title })
    : undefined;

  /* The row is an <article>, not a <button> — a heading can't legally live
     inside one. The whole row is still clickable when there is something to
     open; the trailing button is what the keyboard actually lands on. */
  return (
    <article
      className={`ach-card${item.featured ? " featured" : ""}`}
      /* not a class: `useViewEnter` writes `is-in` onto this element and a
         re-render rewriting className would wipe it */
      data-openable={open ? "" : undefined}
      data-reveal
      data-cursor={open ? "" : undefined}
      onClick={open}
    >
      <span className="ach-year">{item.year}</span>

      <span className="ach-media">
        <item.fallback className="ach-media-fallback" strokeWidth={1.3} aria-hidden="true" />
        {hasImage && item.image && (
          <FallbackImage
            src={item.image}
            alt={`${item.title} certificate`}
            onMissing={() => setHasImage(false)}
          />
        )}
      </span>

      <div className="ach-body">
        <span className="ach-kind">{item.kind}</span>
        <h3>{item.title}</h3>
        <p>{item.issuer}</p>
      </div>

      {open ? (
        <button
          className="ach-view"
          onClick={(e) => {
            e.stopPropagation();
            open();
          }}
        >
          View the scan
        </button>
      ) : (
        <span className="ach-view is-none">No scan</span>
      )}
    </article>
  );
}

export function Achievements() {
  const nav = useNavClick();
  return (
    <div className="container section-top">
      <GhostTitle>Achievements</GhostTitle>
      {ACHIEVEMENTS.length === 0 ? (
        /* nobody on stage yet: the lamp from the home page, lighting an empty
           floor, and the title standing in it */
        <div className="empty-stage">
          <div className="hero-light" aria-hidden="true" />
          <div className="hero-lamp" aria-hidden="true" />
          <div className="hero-lens" aria-hidden="true" />
          <h2 className="page-title">Achievements</h2>
          <p>
            The stage is empty for now. Certificates and placements go here as
            they happen.
          </p>
          <button type="button" className="link" onClick={nav("contact")}>
            Offer me the first one
          </button>
        </div>
      ) : (
        <>
          <header className="page-head">
            <h2 className="page-title">Achievements</h2>
          </header>
          <p className="sec-note" data-reveal>
            A short list for now, and it grows as the work does.
          </p>
          <div className="ach-list">
            {ACHIEVEMENTS.map((a) => (
              <AchievementRow item={a} key={a.title} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
