import { ImageResponse } from "next/og";
import { prisma } from "@/lib/prisma";
import type { PersonalityReport } from "@/lib/personality";

export const runtime = "nodejs";

/** 1200×630 Open Graph card so shared links unfurl with the archetype. */
export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const analysis = await prisma.analysis.findUnique({
    where: { id: params.id },
    include: { user: true },
  });

  if (!analysis) return new Response("Not found", { status: 404 });

  const report = analysis.data as unknown as PersonalityReport;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "#141020",
          color: "#F3EFE4",
          fontFamily: "sans-serif",
          padding: 60,
        }}
      >
        <div style={{ fontSize: 26, letterSpacing: 8, color: "#D6F35B" }}>
          {analysis.user.displayName.toUpperCase()} · LISTENING PERSONALITY
        </div>
        <div
          style={{
            fontSize: 88,
            fontWeight: 800,
            color: "#FF5470",
            marginTop: 24,
            textAlign: "center",
          }}
        >
          {report.archetype}
        </div>
        <div style={{ fontSize: 32, color: "#9A92B4", marginTop: 16 }}>
          {report.tagline}
        </div>
        <div
          style={{
            display: "flex",
            gap: 18,
            marginTop: 48,
            fontSize: 24,
            color: "#F3EFE4",
          }}
        >
          {report.topGenres.slice(0, 4).map((g) => (
            <div
              key={g.name}
              style={{
                border: "1px solid #332A4D",
                borderRadius: 999,
                padding: "10px 24px",
              }}
            >
              {g.name}
            </div>
          ))}
        </div>
        <div style={{ fontSize: 22, color: "#9A92B4", marginTop: 48 }}>
          sideb · get yours
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
