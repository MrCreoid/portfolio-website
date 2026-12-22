"use client";

import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { VIEWS } from "@/lib/data";
import { PortfolioProvider, usePortfolio } from "@/components/portfolio-provider";
import { Ambient } from "@/components/fx/ambient";
import { Preloader } from "@/components/fx/preloader";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { About } from "@/components/sections/about";
import { Projects } from "@/components/sections/projects";
import { Achievements } from "@/components/sections/achievements";
import { Contact } from "@/components/sections/contact";
import {
  Lightbox,
  PreviewWindow,
  Toast,
} from "@/components/overlays/overlays";
import {
  useNavIndicator,
  useViewEnter,
} from "@/hooks/use-view-effects";
import { useScrollChrome, useViewScrollFx } from "@/hooks/use-scroll-fx";
import { useHeroLetters } from "@/hooks/use-toys";
import { splitWords } from "@/lib/fx";
import { getLenis } from "@/lib/scroll";

const SECTIONS = {
  home: Hero,
  about: About,
  projects: Projects,
  achievements: Achievements,
  contact: Contact,
} as const;

function Site() {
  const { view, openDeepLink } = usePortfolio();
  const [ready, setReady] = useState(false);

  const onPreloaderDone = useCallback(() => {
    setReady(true);
    openDeepLink();
  }, [openDeepLink]);

  // the scroll stays locked until the intro is done, and home is one screen
  useEffect(() => {
    const locked = !ready || view === "home";
    document.body.classList.toggle("is-locked", locked);
    const lenis = getLenis();
    if (lenis) (locked ? lenis.stop : lenis.start).call(lenis);
  }, [ready, view]);

  // the word cascades need their spans before the first reveal fires, and
  // this runs before useViewEnter because it is declared before it
  useLayoutEffect(() => {
    document.querySelectorAll<HTMLElement>("[data-words]").forEach(splitWords);
  }, []);

  useViewEnter(view, ready);
  useNavIndicator(view, ready);
  useScrollChrome(ready);
  useViewScrollFx(view, ready);
  useHeroLetters(view === "home" && ready);

  /* `?print` opens the print dialog once the page has settled — the same
     sheet ⌘P gives you, for anyone who would rather link to it. */
  useEffect(() => {
    if (!ready || !location.search.toLowerCase().includes("print")) return;
    const t = setTimeout(() => print(), 400);
    return () => clearTimeout(t);
  }, [ready]);

  return (
    <>
      <Ambient view={view} />
      <Preloader onDone={onPreloaderDone} />

      {/* first stop for a keyboard, and the only thing on the page that is
          allowed to appear out of nowhere */}
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />

      <main id="main" tabIndex={-1}>
        {VIEWS.map((name) => {
          const Section = SECTIONS[name];
          return (
            <section
              key={name}
              className={`view${view === name ? " is-active" : ""}`}
              id={`view-${name}`}
            >
              {name === "home" ? <Hero ready={ready} /> : <Section />}
            </section>
          );
        })}
      </main>

      {/* home is one screen: nothing under the stage */}
      {view !== "home" && <Footer />}

      <Toast />
      <PreviewWindow />
      <Lightbox />
    </>
  );
}

export function Portfolio() {
  return (
    <PortfolioProvider>
      <Site />
    </PortfolioProvider>
  );
}
