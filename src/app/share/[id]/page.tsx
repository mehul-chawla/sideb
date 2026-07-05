import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PersonalityCard } from "@/components/PersonalityCard";
import type { PersonalityReport } from "@/lib/personality";

export const dynamic = "force-dynamic";

async function getAnalysis(id: string) {
  return prisma.analysis.findUnique({
    where: { id },
    include: { user: true },
  });
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const analysis = await getAnalysis(params.id);
  if (!analysis) return { title: "Not found — Sideb" };

  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return {
    title: `${analysis.user.displayName} is ${analysis.archetype} — Sideb`,
    description: "A Spotify listening personality, pressed by Sideb.",
    openGraph: {
      images: [`${base}/api/og/${analysis.id}`],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function SharePage({
  params,
}: {
  params: { id: string };
}) {
  const analysis = await getAnalysis(params.id);
  if (!analysis) notFound();

  const report = analysis.data as unknown as PersonalityReport;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center gap-8 px-4 py-12">
      <PersonalityCard report={report} ownerName={analysis.user.displayName} />
      <Link
        href="/"
        className="rounded-full bg-coral px-8 py-4 font-display text-sm font-bold uppercase tracking-widest text-ink transition-transform hover:scale-[1.03]"
      >
        Get your own card
      </Link>
    </main>
  );
}
