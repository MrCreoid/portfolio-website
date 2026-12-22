"use client";

import { LINKS, PROJECTS, type Project } from "@/lib/data";
import { asset } from "@/lib/utils";
import { usePortfolio } from "@/components/portfolio-provider";
import { GhostTitle } from "@/components/layout/ghost-title";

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

/**
 * One feature: a still from the project and its billing beside it. The still
 * is in the site's own black and white until it is looked at; then the
 * project's real colours come up. Pressing it opens the live site in place.
 */
function Feature({ project }: { project: Project }) {
  const { openPreview } = usePortfolio();
  const preview = () =>
    openPreview({
      url: project.url,
      title: project.title.toLowerCase().replace(/\s+/g, "-"),
    });
  return (
    <li className={`pj${project.featured ? " is-lead" : ""}`}>
      <button
        type="button"
        className="pj-still"
        onClick={preview}
        aria-label={`Preview ${project.title}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, no optimiser */}
        <img
          src={asset(`/assets/shots/${project.id}.webp`)}
          alt=""
          width={1280}
          height={800}
          loading="lazy"
          decoding="async"
        />
      </button>
      <div className="pj-copy">
        <h3 className="pj-title">{project.title}</h3>
        <p className="pj-body">{project.body}</p>
        <p className="billing">
          <small>built with</small> {project.tags.join(", ")}
        </p>
        <p className="pj-links">
          <button type="button" className="link" onClick={preview}>
            Preview
          </button>
          <a className="link" href={project.repo} target="_blank" rel="noopener">
            Code
          </a>
        </p>
      </div>
    </li>
  );
}

export function Projects() {
  // the end credits: every tool, and the projects it appears in
  const uses = new Map<string, string[]>();
  PROJECTS.forEach((p) => p.tags.forEach((t) => uses.set(t, [...(uses.get(t) ?? []), p.title])));
  const credits = [...uses].sort((a, b) => b[1].length - a[1].length);

  return (
    <div className="container section-top">
      <GhostTitle>Projects</GhostTitle>
      <header className="page-head">
        <h2 className="page-title">Projects</h2>
        <p>{PROJECTS.length} projects, 2025 to 2026</p>
      </header>

      <ol className="pj-list">
        {PROJECTS.map((p) => (
          <Feature key={p.id} project={p} />
        ))}
      </ol>

      <section className="end">
        <h3 className="ab-title">Made with</h3>
        <dl className="credits">
          {credits.map(([tool, titles]) => (
            <div key={tool}>
              <dt>{tool}</dt>
              <dd>{titles.join(", ")}</dd>
            </div>
          ))}
          <div>
            <dt>Everything else</dt>
            <dd>
              <a className="link" href={LINKS.github} target="_blank" rel="noopener">
                {LINKS.githubHandle}
              </a>
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
