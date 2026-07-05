"use client";

import { useEffect, useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import Link from "next/link";
import { PersonalityCard } from "@/components/PersonalityCard";
import { ShareButton } from "@/components/ShareButton";
import type { PersonalityReport } from "@/lib/personality";

type State =
  | { phase: "loading" }
  | { phase: "error"; message: string }
  | { phase: "done"; id: string; report: PersonalityReport };

export default function ResultsPage() {
  const { data: session, status } = useSession();
  const [state, setState] = useState<State>({ phase: "loading" });

  useEffect(() => {
    if (status !== "authenticated") return;

    let cancelled = false;
    (async () => {
      const res = await fetch("/api/analyze", { method: "POST" });
      const body = await res.json();
      if (cancelled) return;
      if (!res.ok) {
        setState({ phase: "error", message: body.error ?? "Analysis failed." });
      } else {
        setState({ phase: "done", id: body.id, report: body.report });
      }
    })().catch(() =>
      setState({ phase: "error", message: "Network error — try again." })
    );

    return () => {
      cancelled = true;
    };
  }, [status]);

  if (status === "loading") return <Centered>Checking your session…</Centered>;

  if (status === "unauthenticated") {
    return (
      <Centered>
        <p className="mb-6 text-faded">You need to connect Spotify first.</p>
        <button
          onClick={() => signIn("spotify", { callbackUrl: "/results" })}
          className="rounded-full bg-coral px-8 py-4 font-display text-sm font-bold uppercase tracking-widest text-ink"
        >
          Connect Spotify
        </button>
      </Centered>
    );
  }

  if (state.phase === "loading") {
    return (
      <Centered>
        <div className="grooves mb-6 h-24 w-24 animate-spinSlow rounded-full border border-line bg-panel motion-reduce:animate-none" />
        <p className="font-mono text-sm text-lime">
          Dropping the needle on your history…
        </p>
      </Centered>
    );
  }

  if (state.phase === "error") {
    return (
      <Centered>
        <p className="mb-6 max-w-md text-faded">{state.message}</p>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="rounded-full border border-line px-6 py-3 font-mono text-xs uppercase tracking-widest text-cream"
        >
          Sign out and retry
        </button>
      </Centered>
    );
  }

  const shareUrl = `${window.location.origin}/share/${state.id}`;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center gap-8 px-4 py-12">
      <PersonalityCard
        report={state.report}
        ownerName={session?.user?.name ?? "You"}
      />
      <div className="flex flex-wrap items-center justify-center gap-4">
        <ShareButton shareUrl={shareUrl} />
        <Link
          href="/"
          className="font-mono text-xs uppercase tracking-widest text-faded hover:text-cream"
        >
          Back to start
        </Link>
      </div>
    </main>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      {children}
    </main>
  );
}
