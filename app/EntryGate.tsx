"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "./Pom";

type TurnstileOptions = {
  sitekey: string;
  action?: string;
  theme?: "light" | "dark" | "auto";
  size?: "normal" | "flexible" | "compact";
  appearance?: "always" | "execute" | "interaction-only";
  callback?: (token: string) => void;
  "error-callback"?: () => void;
  "expired-callback"?: () => void;
};

declare global {
  interface Window {
    turnstile?: {
      render: (target: HTMLElement, options: TurnstileOptions) => string;
      reset: (widget?: string) => void;
      remove: (widget?: string) => void;
    };
  }
}

const scriptId = "parley-turnstile";
let loader: Promise<void> | null = null;

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve();
  if (!loader) {
    loader = new Promise<void>((resolve, reject) => {
      const existing = document.getElementById(scriptId) as HTMLScriptElement | null;
      const script = existing ?? document.createElement("script");
      script.id = scriptId;
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.addEventListener(
        "load",
        () => (window.turnstile ? resolve() : reject(new Error("Turnstile unavailable"))),
        { once: true },
      );
      script.addEventListener(
        "error",
        () => reject(new Error("Turnstile failed to load")),
        { once: true },
      );
      if (!existing) document.head.appendChild(script);
    }).catch((error) => {
      loader = null;
      throw error;
    });
  }
  return loader;
}

export function EntryGate({
  siteKey,
  onPassed,
}: {
  siteKey: string;
  onPassed: () => void;
}) {
  const target = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const [state, setState] = useState<
    "loading" | "ready" | "verifying" | "error"
  >("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    loadTurnstile()
      .then(() => {
        if (cancelled || !target.current || !window.turnstile) return;
        setState("ready");
        widget.current = window.turnstile.render(target.current, {
          sitekey: siteKey,
          action: "parley_entry",
          theme: "light",
          size: "flexible",
          appearance: "always",
          callback: async (token) => {
            if (cancelled) return;
            setState("verifying");
            setMessage("");
            try {
              const response = await fetch("/api/entry/verify", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ token }),
              });
              if (!response.ok) throw new Error("Verification failed");
              if (!cancelled) onPassed();
            } catch {
              if (cancelled) return;
              setState("error");
              setMessage("That check didn’t go through. Please try again.");
              if (widget.current && window.turnstile)
                window.turnstile.reset(widget.current);
            }
          },
          "error-callback": () => {
            if (cancelled) return;
            setState("error");
            setMessage("That check didn’t load. Please try again.");
          },
          "expired-callback": () => {
            if (cancelled) return;
            setState("ready");
            setMessage("");
          },
        });
      })
      .catch(() => {
        if (cancelled) return;
        setState("error");
        setMessage(
          "Could not load the verification check. Check your connection and try again.",
        );
      });
    return () => {
      cancelled = true;
      if (widget.current && window.turnstile) {
        window.turnstile.remove(widget.current);
        widget.current = null;
      }
    };
  }, [siteKey, onPassed]);

  return (
    <main className="entry-gate">
      <div className="entry-card">
        <Logo size={54} />
        <p className="entry-tagline">Learn the words for your next ride.</p>
        <div
          className="entry-check"
          ref={target}
          aria-label="Security check"
        />
        <p className="entry-status" role="status">
          {state === "verifying"
            ? "Verifying…"
            : state === "loading"
              ? "Loading security check…"
              : message}
        </p>
        {state === "error" && (
          <button
            className="key primary entry-retry"
            onClick={() => window.location.reload()}
          >
            Try again
          </button>
        )}
      </div>
    </main>
  );
}
