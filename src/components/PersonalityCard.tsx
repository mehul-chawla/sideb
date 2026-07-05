import type { PersonalityReport } from "@/lib/personality";

const TRAIT_LABELS: Record<keyof PersonalityReport["traits"], string> = {
  mainstream: "Mainstream",
  adventurousness: "Adventurous",
  nostalgia: "Nostalgic",
  loyalty: "Loyal",
  intensity: "Intense",
};

function TraitBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <span className="font-mono text-xs uppercase tracking-widest text-faded">
          {label}
        </span>
        <span className="font-mono text-xs text-lime">{value}</span>
      </div>
      <div
        role="meter"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className="h-2 overflow-hidden rounded-full bg-ink"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-coral to-lime"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export function PersonalityCard({
  report,
  ownerName,
}: {
  report: PersonalityReport;
  ownerName: string;
}) {
  return (
    <article className="animate-rise w-full max-w-2xl overflow-hidden rounded-3xl border border-line bg-panel shadow-2xl">
      {/* Header — the record sleeve */}
      <header className="grooves relative border-b border-line px-8 py-10 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.35em] text-faded">
          {ownerName} · listening personality
        </p>
        <h2 className="mt-3 font-display text-3xl font-black text-coral sm:text-4xl">
          {report.archetype}
        </h2>
        <p className="mt-2 font-mono text-sm text-lime">{report.tagline}</p>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-faded">
          {report.description}
        </p>
      </header>

      <div className="grid gap-8 px-8 py-8 sm:grid-cols-2">
        {/* Traits */}
        <section className="space-y-4">
          <h3 className="font-display text-xs font-bold uppercase tracking-widest text-cream">
            Trait readout
          </h3>
          {(
            Object.entries(report.traits) as [
              keyof PersonalityReport["traits"],
              number,
            ][]
          ).map(([key, value]) => (
            <TraitBar key={key} label={TRAIT_LABELS[key]} value={value} />
          ))}
        </section>

        {/* Genres + stats */}
        <section className="space-y-6">
          <div>
            <h3 className="mb-3 font-display text-xs font-bold uppercase tracking-widest text-cream">
              Genre DNA
            </h3>
            <ul className="flex flex-wrap gap-2">
              {report.topGenres.map((g) => (
                <li
                  key={g.name}
                  className="rounded-full border border-line px-3 py-1 font-mono text-xs text-cream"
                >
                  {g.name}
                </li>
              ))}
            </ul>
          </div>

          <dl className="space-y-3 font-mono text-sm">
            <div className="flex justify-between border-b border-line pb-2">
              <dt className="text-faded">Era</dt>
              <dd className="text-gold">
                {report.era.label} · median {report.era.medianYear}
              </dd>
            </div>
            <div className="flex justify-between border-b border-line pb-2">
              <dt className="text-faded">Clock</dt>
              <dd className="text-cream">
                {report.listeningClock.label} · peaks{" "}
                {String(report.listeningClock.peakHour).padStart(2, "0")}:00
              </dd>
            </div>
          </dl>

          <p className="rounded-2xl bg-ink px-4 py-3 text-center font-mono text-xs text-lime">
            {report.obscurityLine}
          </p>
        </section>
      </div>

      {/* Top 5s */}
      <div className="grid gap-8 border-t border-line px-8 py-8 sm:grid-cols-2">
        <section>
          <h3 className="mb-3 font-display text-xs font-bold uppercase tracking-widest text-cream">
            Heavy rotation · artists
          </h3>
          <ol className="space-y-2">
            {report.topArtists.map((a, i) => (
              <li key={a.name} className="flex items-center gap-3 text-sm">
                <span className="w-5 font-mono text-xs text-coral">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {a.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={a.image}
                    alt=""
                    className="h-8 w-8 rounded-full object-cover"
                  />
                )}
                <span className="truncate">{a.name}</span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h3 className="mb-3 font-display text-xs font-bold uppercase tracking-widest text-cream">
            Heavy rotation · tracks
          </h3>
          <ol className="space-y-2">
            {report.topTracks.map((t, i) => (
              <li key={`${t.name}-${i}`} className="flex items-center gap-3 text-sm">
                <span className="w-5 font-mono text-xs text-coral">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {t.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.image} alt="" className="h-8 w-8 rounded object-cover" />
                )}
                <span className="truncate">
                  {t.name}
                  <span className="text-faded"> — {t.artist}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <footer className="border-t border-line px-8 py-4 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-faded">
        Sideb · pressed {new Date(report.generatedAt).toLocaleDateString()}
      </footer>
    </article>
  );
}
