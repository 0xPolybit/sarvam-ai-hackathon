"use client";

import { useEffect } from "react";
import { Detour } from "./Detour";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return <Detour title="Parley stalled">
    <p>Your saved progress is still on this device.</p>
    <button type="button" className="key primary" onClick={retry}>Try again</button>
  </Detour>;
}
