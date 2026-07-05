"use client";

import { signIn } from "next-auth/react";

export function SignInButton() {
  return (
    <button
      onClick={() => signIn("spotify", { callbackUrl: "/results" })}
      className="group inline-flex items-center gap-3 rounded-full bg-coral px-8 py-4 font-display text-sm font-bold uppercase tracking-widest text-ink transition-transform hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-cream"
    >
      <span
        aria-hidden
        className="h-3 w-3 rounded-full border-2 border-ink transition-transform group-hover:animate-spinSlow"
      />
      Connect Spotify
    </button>
  );
}
