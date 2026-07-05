"use client";

import { useState } from "react";

export function ShareButton({ shareUrl }: { shareUrl: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    // Native share sheet on mobile, clipboard everywhere else
    if (navigator.share) {
      try {
        await navigator.share({ title: "My listening personality", url: shareUrl });
        return;
      } catch {
        /* user dismissed — fall through to copy */
      }
    }
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={share}
      className="rounded-full border border-lime px-6 py-3 font-display text-xs font-bold uppercase tracking-widest text-lime transition-colors hover:bg-lime hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-cream"
    >
      {copied ? "Link copied" : "Share this card"}
    </button>
  );
}
