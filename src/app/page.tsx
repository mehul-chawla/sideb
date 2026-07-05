import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SignInButton } from "@/components/SignInButton";

export default async function Home() {
  const session = await getServerSession(authOptions);

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center gap-12 px-6 py-16 text-center">
      {/* Signature: a spinning record whose label is the wordmark */}
      <div className="grooves relative flex h-56 w-56 items-center justify-center rounded-full border border-line bg-panel animate-spinSlow motion-reduce:animate-none">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-coral">
          <span className="font-display text-xs font-black uppercase tracking-widest text-ink">
            Sideb
          </span>
        </div>
        <div className="absolute h-2 w-2 rounded-full bg-ink" />
      </div>

      <div className="space-y-5">
        <p className="font-mono text-xs uppercase tracking-[0.35em] text-lime">
          33⅓ questions, zero of them asked out loud
        </p>
        <h1 className="font-display text-4xl font-black leading-tight sm:text-6xl">
          Your listening has
          <br />
          a <span className="text-coral">personality.</span>
        </h1>
        <p className="mx-auto max-w-xl text-lg text-faded">
          Connect Spotify and we&apos;ll read your top artists, genres, eras and
          listening clock — then hand you an archetype worth arguing about.
        </p>
      </div>

      {session ? (
        <Link
          href="/results"
          className="rounded-full bg-coral px-8 py-4 font-display text-sm font-bold uppercase tracking-widest text-ink transition-transform hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-cream"
        >
          Read my personality
        </Link>
      ) : (
        <SignInButton />
      )}

      <footer className="font-mono text-xs text-faded">
        We only read your listening stats. Nothing is posted for you.
      </footer>
    </main>
  );
}
