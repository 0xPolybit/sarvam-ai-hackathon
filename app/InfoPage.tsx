import type { ReactNode } from "react";
import { Logo } from "./Pom";

export function CreatorLink() {
  return <a href="https://www.linkedin.com/in/polybit/">LinkedIn</a>;
}

export function InfoPage({ title, children }: { title: string; children: ReactNode }) {
  return <main className="info-page">
    <a href="/" aria-label="Return to Parley"><Logo /></a>
    <article>
      <h1>{title}</h1>
      {title !== "Credits" && <p className="info-date">Last updated 28 December 2026</p>}
      {children}
    </article>
    <footer className="info-links">
      <a href="/">Return to Parley</a>
      {title !== "Privacy Policy" && <a href="/privacy">Privacy Policy</a>}
      {title !== "Terms of Service" && <a href="/terms">Terms of Service</a>}
      {title !== "Credits" && <a href="/credits">Credits</a>}
    </footer>
  </main>;
}
