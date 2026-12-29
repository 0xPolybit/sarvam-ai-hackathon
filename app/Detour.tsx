import type { ReactNode } from "react";
import { Logo, Pom } from "./Pom";

export function Detour({ title, children }: { title: string; children: ReactNode }) {
  return <main className="info-page detour">
    <a href="/" aria-label="Return to Parley"><Logo /></a>
    <section>
      <Pom size={128} mood="oops" />
      <h1>{title}</h1>
      {children}
    </section>
  </main>;
}
