import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  getProfile,
  getRecentlyPlayed,
  getTopArtists,
  getTopTracks,
} from "@/lib/spotify";
import { buildReport } from "@/lib/personality";

export const dynamic = "force-dynamic";

export async function POST() {
  const session = (await getServerSession(authOptions)) as any;

  if (!session?.accessToken || session.error === "RefreshAccessTokenError") {
    return NextResponse.json(
      { error: "Not authenticated — sign in with Spotify again." },
      { status: 401 }
    );
  }

  const token = session.accessToken as string;

  try {
    // Fire everything in parallel — 5 independent Spotify calls
    const [profile, artistsShort, artistsLong, tracks, recent] =
      await Promise.all([
        getProfile(token),
        getTopArtists(token, "short_term"),
        getTopArtists(token, "long_term"),
        getTopTracks(token, "medium_term"),
        getRecentlyPlayed(token).catch(() => []), // scope may be missing; degrade gracefully
      ]);

    if (artistsShort.length === 0 && tracks.length === 0) {
      return NextResponse.json(
        {
          error:
            "Spotify returned no listening history for this account. Listen to some music first, then try again.",
        },
        { status: 422 }
      );
    }

    const report = buildReport({ artistsShort, artistsLong, tracks, recent });

    // Upsert the user, then persist the snapshot so it's shareable forever
    const user = await prisma.user.upsert({
      where: { spotifyId: profile.id },
      create: {
        spotifyId: profile.id,
        displayName: profile.display_name ?? "Listener",
        image: profile.images?.[0]?.url ?? null,
      },
      update: {
        displayName: profile.display_name ?? "Listener",
        image: profile.images?.[0]?.url ?? null,
      },
    });

    const analysis = await prisma.analysis.create({
      data: {
        userId: user.id,
        archetype: report.archetype,
        data: report as unknown as object,
      },
    });

    return NextResponse.json({ id: analysis.id, report });
  } catch (err) {
    console.error("analyze failed", err);
    return NextResponse.json(
      { error: "Something went wrong talking to Spotify. Try again in a moment." },
      { status: 500 }
    );
  }
}
