"use client";
import { useState } from "react";
import { apiFetch, ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";

/** Newsletter sign-up → POST /api/access-requests/public/subscribe. `tone` matches navy footer or white pages. */
export function NewsletterForm({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  const dark = tone === "dark";
  return (
    <form
      className={cn("w-full max-w-sm", className)}
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setState("busy");
        setError("");
        try {
          await apiFetch("/api/access-requests/public/subscribe", { body: { email: String(f.get("email")), website: String(f.get("website") ?? "") } });
          setState("done");
        } catch (err) {
          setError(err instanceof ApiError ? err.message : "Please try again.");
          setState("idle");
        }
      }}
    >
      <div className="flex">
        <label htmlFor={`nl-${tone}`} className="sr-only">Email address</label>
        <input
          id={`nl-${tone}`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Enter your email"
          disabled={state === "done"}
          aria-invalid={!!error || undefined}
          className={cn("h-12 min-w-0 flex-1 border bg-transparent px-4 text-sm focus:outline-none", dark ? "border-white/40 text-white placeholder:text-white/50 focus:border-white" : "border-ink/30 text-ink placeholder:text-mark focus:border-blue")}
        />
        {/* honeypot: real users never fill this (server drops submissions that do) */}
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <button
          type="submit"
          disabled={state !== "idle"}
          className={cn("h-12 shrink-0 border border-coral-ink bg-coral-ink px-5 font-mono text-[0.72rem] uppercase text-white transition-colors disabled:cursor-default", dark ? "hover:border-white hover:bg-paper hover:text-ink" : "hover:border-ink hover:bg-ink", state === "done" && "border-ok bg-ok")}
        >
          {state === "done" ? "Subscribed" : state === "busy" ? "Sending…" : "Subscribe"}
        </button>
      </div>
      <p role={error ? "alert" : "status"} className={cn("mt-2 text-[0.78rem]", error ? "text-bad" : dark ? "text-white/55" : "text-muted")}>
        {error || (state === "done" ? "Thanks, check your inbox to confirm." : "No noise. Unsubscribe any time.")}
      </p>
    </form>
  );
}
