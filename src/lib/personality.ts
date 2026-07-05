import type {
  RecentlyPlayedItem,
  SpotifyArtist,
  SpotifyTrack,
} from "./spotify";

/**
 * The personality engine.
 *
 * Spotify's audio-features endpoint is restricted for apps created after
 * Nov 2024, so every trait here is derived from data that all apps can
 * still read: top artists, top tracks, genres, popularity, release dates
 * and recently-played timestamps.
 *
 * Five traits, each scored 0–100:
 *   mainstream      → avg popularity of top artists/tracks
 *   adventurousness → genre diversity across top artists
 *   nostalgia       → how far back the music reaches (release years)
 *   loyalty         → overlap between recent (4-week) and all-time top artists
 *   intensity       → genre-keyword energy proxy (metal/edm ↑, ambient/folk ↓)
 */

export interface Traits {
  mainstream: number;
  adventurousness: number;
  nostalgia: number;
  loyalty: number;
  intensity: number;
}

export interface PersonalityReport {
  archetype: string;
  tagline: string;
  description: string;
  traits: Traits;
  topGenres: { name: string; weight: number }[];
  topArtists: { name: string; image: string | null }[];
  topTracks: { name: string; artist: string; image: string | null }[];
  era: { label: string; medianYear: number };
  listeningClock: { label: string; peakHour: number };
  obscurityLine: string;
  generatedAt: string;
}

// ── helpers ────────────────────────────────────────────────────────

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const avg = (xs: number[]) =>
  xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;

const HIGH_ENERGY = [
  "metal", "punk", "hardcore", "edm", "house", "techno", "dubstep",
  "drum and bass", "trap", "drill", "rock", "hyperpop", "dance", "phonk",
];
const LOW_ENERGY = [
  "ambient", "acoustic", "folk", "classical", "jazz", "lo-fi", "lofi",
  "singer-songwriter", "piano", "chill", "soul", "bossa nova", "sleep",
];

function releaseYear(t: SpotifyTrack): number | null {
  const y = parseInt(t.album.release_date?.slice(0, 4), 10);
  return Number.isFinite(y) ? y : null;
}

function median(xs: number[]): number {
  if (!xs.length) return new Date().getFullYear();
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

// ── trait computation ──────────────────────────────────────────────

function computeTraits(
  artistsShort: SpotifyArtist[],
  artistsLong: SpotifyArtist[],
  tracks: SpotifyTrack[]
): Traits {
  // Mainstream: popularity is Spotify's 0–100 "how big is this right now"
  const mainstream = clamp(
    avg([...artistsShort.map((a) => a.popularity), ...tracks.map((t) => t.popularity)])
  );

  // Adventurousness: unique genres relative to how many genre slots exist
  const allGenres = artistsShort.flatMap((a) => a.genres ?? []).filter(Boolean);
  const uniqueGenres = new Set(allGenres).size;
  const adventurousness = clamp(
    allGenres.length ? (uniqueGenres / Math.min(allGenres.length, 60)) * 130 : 40
  );

  // Nostalgia: median release year mapped so ~2024 → 5 and ~1975 → 95
  const years = tracks.map(releaseYear).filter((y): y is number => y !== null);
  const med = median(years);
  const nostalgia = clamp(((new Date().getFullYear() - med) / 45) * 100);

  // Loyalty: how much of your last 4 weeks is also in your all-time top
  const longIds = new Set(artistsLong.map((a) => a.id));
  const overlap = artistsShort.filter((a) => longIds.has(a.id)).length;
  const loyalty = clamp(
    artistsShort.length ? (overlap / artistsShort.length) * 100 : 50
  );

  // Intensity: keyword-based energy proxy over the genre list
  let hi = 0;
  let lo = 0;
  for (const g of allGenres) {
    if (HIGH_ENERGY.some((k) => g.includes(k))) hi++;
    if (LOW_ENERGY.some((k) => g.includes(k))) lo++;
  }
  const intensity = clamp(50 + ((hi - lo) / Math.max(allGenres.length, 1)) * 120);

  return { mainstream, adventurousness, nostalgia, loyalty, intensity };
}

// ── archetypes ─────────────────────────────────────────────────────

interface Archetype {
  name: string;
  tagline: string;
  description: string;
  match: (t: Traits) => number; // higher = better fit
}

const ARCHETYPES: Archetype[] = [
  {
    name: "The Cartographer",
    tagline: "Mapping territory the charts haven't found yet",
    description:
      "You treat streaming like an expedition. Your genre spread is wide, your artists fly under the radar, and your queue is a passport full of stamps nobody recognizes.",
    match: (t) => t.adventurousness * 1.2 + (100 - t.mainstream) - t.loyalty * 0.3,
  },
  {
    name: "The Time Traveler",
    tagline: "Living decades before your time",
    description:
      "Release dates mean nothing to you. Your library reaches back across eras, and you'd rather dig through a back catalog than wait for Friday's new drops.",
    match: (t) => t.nostalgia * 1.5 - Math.abs(50 - t.intensity) * 0.3,
  },
  {
    name: "The Ride-or-Die",
    tagline: "Loyalty is the whole personality",
    description:
      "When you love an artist, you LOVE an artist. Your four-week rotation and your all-time list are basically the same list. Devotion looks good on you.",
    match: (t) => t.loyalty * 1.4 - t.adventurousness * 0.4,
  },
  {
    name: "The Main Character",
    tagline: "The charts exist because of people like you",
    description:
      "You're fluent in what everyone's playing — not as a follower, but because you're tapped in. Big hooks, big artists, zero shame. The mainstream is mainstream for a reason.",
    match: (t) => t.mainstream * 1.3 - t.nostalgia * 0.3,
  },
  {
    name: "The Storm Chaser",
    tagline: "If it doesn't rattle the windows, why bother",
    description:
      "Your library runs hot: distortion, drops, double-kick, drums that hit like weather. You listen the way other people work out.",
    match: (t) => t.intensity * 1.4 - Math.abs(50 - t.mainstream) * 0.2,
  },
  {
    name: "The Slow Burner",
    tagline: "Music as atmosphere, not adrenaline",
    description:
      "You curate a mood. Quiet arrangements, patient songs, artists who trust silence. Your library is basically emotional climate control.",
    match: (t) => (100 - t.intensity) * 1.3 + t.loyalty * 0.2,
  },
  {
    name: "The Shape-Shifter",
    tagline: "A different person every four weeks",
    description:
      "Your recent obsessions barely overlap with your history — you reinvent your taste in seasons. Whoever you were last month, you've already moved on.",
    match: (t) => (100 - t.loyalty) * 1.2 + t.adventurousness * 0.5,
  },
  {
    name: "The Balanced Set",
    tagline: "A little of everything, exactly on purpose",
    description:
      "No single trait runs your library — you pull from the charts and the crates, the loud and the quiet, the new and the old. Range is the flex.",
    match: (t) => {
      const vals = Object.values(t);
      const spread = Math.max(...vals) - Math.min(...vals);
      return 90 - spread; // wins only when everything is genuinely even
    },
  },
];

// ── report assembly ────────────────────────────────────────────────

export function buildReport(input: {
  artistsShort: SpotifyArtist[];
  artistsLong: SpotifyArtist[];
  tracks: SpotifyTrack[];
  recent: RecentlyPlayedItem[];
}): PersonalityReport {
  const { artistsShort, artistsLong, tracks, recent } = input;
  const traits = computeTraits(artistsShort, artistsLong, tracks);

  // Winner archetype
  const ranked = ARCHETYPES.map((a) => ({ a, score: a.match(traits) })).sort(
    (x, y) => y.score - x.score
  );
  const winner = ranked[0].a;

  // Genre weights
  const genreCount = new Map<string, number>();
  for (const a of artistsShort) {
   for (const g of a.genres ?? []) genreCount.set(g, (genreCount.get(g) ?? 0) + 1);
  }
  const topGenres = [...genreCount.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({
      name,
      weight: Math.round((count / Math.max(artistsShort.length, 1)) * 100),
    }));

  // Era label
  const years = tracks.map(releaseYear).filter((y): y is number => y !== null);
  const medYear = median(years);
  const decade = Math.floor(medYear / 10) * 10;
  const era = { label: `${decade}s core`, medianYear: medYear };

  // Listening clock from recently-played timestamps
  const hourCount = new Array(24).fill(0);
  for (const item of recent) {
    hourCount[new Date(item.played_at).getHours()]++;
  }
  const peakHour = hourCount.indexOf(Math.max(...hourCount));
  const clockLabel =
    peakHour >= 5 && peakHour < 12 ? "Morning listener"
    : peakHour >= 12 && peakHour < 18 ? "Afternoon listener"
    : peakHour >= 18 && peakHour < 23 ? "Evening listener"
    : "Night owl";

  // Obscurity one-liner
  const obscurityLine =
    traits.mainstream >= 70
      ? `Your taste is ${traits.mainstream}% chart-certified.`
      : traits.mainstream >= 40
      ? `You keep one foot in the charts, one in the crates.`
      : `Only ${traits.mainstream}% mainstream — the algorithm studies YOU.`;

  return {
    archetype: winner.name,
    tagline: winner.tagline,
    description: winner.description,
    traits,
    topGenres,
    topArtists: artistsShort.slice(0, 5).map((a) => ({
      name: a.name,
      image: a.images?.[0]?.url ?? null,
    })),
    topTracks: tracks.slice(0, 5).map((t) => ({
      name: t.name,
      artist: t.artists.map((x) => x.name).join(", "),
      image: t.album.images?.[0]?.url ?? null,
    })),
    era,
    listeningClock: { label: clockLabel, peakHour },
    obscurityLine,
    generatedAt: new Date().toISOString(),
  };
}
