"use client";

import type { CSSProperties } from "react";
import { LINKS, PROJECTS, type Project } from "@/lib/data";
import { asset } from "@/lib/utils";
import { usePortfolio } from "@/components/portfolio-provider";
import { GhostTitle } from "@/components/layout/ghost-title";
import { SectionHead } from "@/components/layout/section-head";

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true">
      <path d="M8 5.14v13.72L19 12 8 5.14z" />
    </svg>
  );
}

export function GithubIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

/** Opens the live site in the in-page preview, or the repo when there is none. */
function useOpen(project: Project) {
  const { openPreview } = usePortfolio();
  const live = Boolean(project.url) && project.url !== "#";
  const preview = () =>
    openPreview({
      url: project.url,
      title: project.title.toLowerCase().replace(/\s+/g, "-"),
    });
  return {
    live,
    preview,
    open: () => (live ? preview() : window.open(project.repo, "_blank", "noopener")),
  };
}

/** The two controls every project tile carries, as small glass pills. */
function Actions({ project }: { project: Project }) {
  const { live, preview } = useOpen(project);
  return (
    <div className="b-actions">
      <button
        className="b-btn"
        data-cursor
        disabled={!live}
        onClick={(e) => {
          e.stopPropagation();
          preview();
        }}
      >
        <PlayIcon />
        Preview
      </button>
      <a
        className="b-btn"
        href={project.repo}
        target="_blank"
        rel="noopener"
        data-cursor
        onClick={(e) => e.stopPropagation()}
      >
        <GithubIcon />
        Code
      </a>
    </div>
  );
}

/**
 * A project tile: dark glass with the site's screenshot asleep under it. The
 * pointer is a torch — wherever it is over the tile, the screenshot shows
 * through at full brightness in a pool around it (see useBentoLight). At rest
 * the pool hangs where an overhead light would put it.
 */
function ShotTile({ project, area }: { project: Project; area: string }) {
  const { open } = useOpen(project);
  const shot = project.shot ? asset(`/assets/shots/${project.id}.webp`) : undefined;
  return (
    <article
      className={`b-cell b-shot${project.featured ? " b-featured" : ""}`}
      style={{ gridArea: area } as CSSProperties}
      data-cursor="open"
      onClick={open}
    >
      {shot && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, no optimiser */}
          <img className="b-img b-img-dim" src={shot} alt="" loading="lazy" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="b-img b-img-lit" src={shot} alt="" loading="lazy" />
        </>
      )}
      <div className="b-copy">
        <h3 className="b-title">{project.title}</h3>
        {project.featured && <p className="b-body">{project.body}</p>}
        <p className="b-tags">{project.tags.join(", ")}</p>
        <Actions project={project} />
      </div>
    </article>
  );
}

/**
 * This portfolio, shown as itself: a small copy of the home stage — the lamp,
 * the cone, the name under it — so the tile is the project rather than a
 * picture of it.
 */
function StageTile({ project, area }: { project: Project; area: string }) {
  const { open } = useOpen(project);
  return (
    <article
      className="b-cell b-stage"
      style={{ gridArea: area } as CSSProperties}
      data-cursor="open"
      onClick={open}
    >
      <div className="b-stage-set" aria-hidden="true">
        <span className="b-stage-lamp" />
        <span className="b-stage-beam" />
        <span className="b-stage-name">
          Pratyush
          <br />
          Garg<i>.</i>
        </span>
      </div>
      <div className="b-copy">
        <h3 className="b-title">{project.title}</h3>
        <p className="b-tags">{project.tags.join(", ")}</p>
        <Actions project={project} />
      </div>
    </article>
  );
}

export function Projects() {
  const featured = PROJECTS.find((p) => p.featured);
  const stage = PROJECTS.find((p) => p.id === "portfolio");
  const rest = PROJECTS.filter((p) => p !== featured && p !== stage);
  // every tool across the work, ranked by how many projects use it
  const uses = new Map<string, number>();
  PROJECTS.flatMap((p) => p.tags).forEach((t) => uses.set(t, (uses.get(t) ?? 0) + 1));
  const stack = [...uses].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const most = stack[0]?.[1] ?? 1;

  return (
    <div className="container section-top">
      <GhostTitle>Projects</GhostTitle>
      <div className="b-head">
        <SectionHead title="Projects" />
        <p className="b-count">
          {PROJECTS.length} projects, 2025 to 2026
        </p>
      </div>

      {/* The sheet is composed, not a list: the featured project is the big
          lit room, this site sits beside it as a miniature of itself, the
          rest stack down the right, and the bottom row carries what all of it
          is made of and where the rest of it lives. Projects past the third
          fall in after it at the same width. */}
      <div className="bento" id="bento">
        {featured && <ShotTile project={featured} area="feat" />}
        {stage && <StageTile project={stage} area="stage" />}
        {rest.map((p, i) => (
          <ShotTile key={p.id} project={p} area={i === 0 ? "next" : "auto"} />
        ))}

        <div className="b-cell b-stack" style={{ gridArea: "stack" }}>
          <p className="b-stack-label">Made with</p>
          <ul className="b-stack-list">
            {stack.map(([tool, n]) => (
              <li key={tool}>
                <span className="b-stack-name">{tool}</span>
                <span className="b-stack-bar" style={{ "--w": n / most } as CSSProperties} />
                <span className="b-stack-n">
                  {n} {n === 1 ? "project" : "projects"}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <a
          className="b-cell b-github"
          style={{ gridArea: "gh" }}
          href={LINKS.github}
          target="_blank"
          rel="noopener"
          data-cursor="github"
        >
          <GithubIcon size={22} />
          <span className="b-github-handle">{LINKS.githubHandle}</span>
          <span className="b-github-cta">Everything else, in public</span>
        </a>
      </div>
    </div>
  );
}
