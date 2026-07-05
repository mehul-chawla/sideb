/**
 * Thin, typed wrapper around the Spotify Web API endpoints this app uses.
 * All calls take the user's OAuth access token from the NextAuth session.
 */

const BASE = "https://api.spotify.com/v1";

export interface SpotifyArtist {
  id: string;
  name: string;
  genres: string[];
  popularity: number;
  images: { url: string; width: number; height: number }[];
}

export interface SpotifyTrack {
  id: string;
  name: string;
  popularity: number;
  explicit: boolean;
  duration_ms: number;
  artists: { id: string; name: string }[];
  album: {
    name: string;
    release_date: string; // "YYYY" | "YYYY-MM" | "YYYY-MM-DD"
    images: { url: string }[];
  };
}

export interface RecentlyPlayedItem {
  played_at: string; // ISO timestamp
  track: SpotifyTrack;
}

export type TimeRange = "short_term" | "medium_term" | "long_term";

async function api<T>(token: string, path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    // Personality data should always be fresh
    cache: "no-store",
  });

  if (res.status === 429) {
    // Basic rate-limit handling: wait as instructed once, then retry.
    const wait = Number(res.headers.get("Retry-After") ?? "1");
    await new Promise((r) => setTimeout(r, (wait + 0.5) * 1000));
    return api<T>(token, path);
  }

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Spotify ${res.status} on ${path}: ${body}`);
  }
  return res.json() as Promise<T>;
}

export function getTopArtists(token: string, range: TimeRange, limit = 50) {
  return api<{ items: SpotifyArtist[] }>(
    token,
    `/me/top/artists?time_range=${range}&limit=${limit}`
  ).then((r) => r.items);
}

export function getTopTracks(token: string, range: TimeRange, limit = 50) {
  return api<{ items: SpotifyTrack[] }>(
    token,
    `/me/top/tracks?time_range=${range}&limit=${limit}`
  ).then((r) => r.items);
}

export function getRecentlyPlayed(token: string, limit = 50) {
  return api<{ items: RecentlyPlayedItem[] }>(
    token,
    `/me/player/recently-played?limit=${limit}`
  ).then((r) => r.items);
}

export function getProfile(token: string) {
  return api<{
    id: string;
    display_name: string;
    images: { url: string }[];
  }>(token, "/me");
}
