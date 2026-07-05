import type { NextAuthOptions } from "next-auth";
import SpotifyProvider from "next-auth/providers/spotify";

/**
 * Scopes we need:
 *  - user-top-read              → top artists + top tracks (the core data)
 *  - user-read-recently-played → listening clock (time-of-day habits)
 *  - user-read-email            → basic profile
 */
const SCOPES = [
  "user-top-read",
  "user-read-recently-played",
  "user-read-email",
].join(" ");

const AUTH_URL = `https://accounts.spotify.com/authorize?scope=${encodeURIComponent(SCOPES)}`;

/** Exchange the refresh token for a fresh access token when it expires. */
async function refreshAccessToken(token: any) {
  try {
    const basic = Buffer.from(
      `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
    ).toString("base64");

    const res = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: token.refreshToken,
      }),
    });

    const refreshed = await res.json();
    if (!res.ok) throw refreshed;

    return {
      ...token,
      accessToken: refreshed.access_token,
      expiresAt: Date.now() + refreshed.expires_in * 1000,
      // Spotify may or may not rotate the refresh token
      refreshToken: refreshed.refresh_token ?? token.refreshToken,
    };
  } catch (err) {
    console.error("Failed to refresh Spotify token", err);
    return { ...token, error: "RefreshAccessTokenError" as const };
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    SpotifyProvider({
      clientId: process.env.SPOTIFY_CLIENT_ID!,
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET!,
      authorization: AUTH_URL,
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, account, profile }) {
      // First sign-in: persist the OAuth tokens on the JWT
      if (account && profile) {
        return {
          ...token,
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          expiresAt: (account.expires_at ?? 0) * 1000,
          spotifyId: (profile as any).id,
        };
      }
      // Token still valid → reuse it
      if (Date.now() < (token.expiresAt as number) - 60_000) return token;
      // Expired → refresh
      return refreshAccessToken(token);
    },
    async session({ session, token }) {
      (session as any).accessToken = token.accessToken;
      (session as any).spotifyId = token.spotifyId;
      (session as any).error = token.error;
      return session;
    },
  },
};
