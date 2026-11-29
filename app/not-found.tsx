import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found · Pratyush Garg",
};

/**
 * The page that isn't here, set on the home page's stage: the same lamp and
 * beam, the number floating in the light where the name would be, and one
 * way back. A static export writes this to `404.html`, which is the file
 * GitHub Pages serves for an unknown path, so it covers both.
 */
export default function NotFound() {
  return (
    <main className="nf">
      <div className="hero-light" aria-hidden="true" />
      <div className="hero-lamp" aria-hidden="true" />
      <div className="hero-lens" aria-hidden="true" />
      <div className="hero-floor" aria-hidden="true" />
      <div className="nf-body">
        <h1 className="nf-code">404</h1>
        <p className="nf-note">This page isn&apos;t on the stage.</p>
        <Link className="btn btn-primary" href="/">
          Back to home
        </Link>
      </div>
    </main>
  );
}
