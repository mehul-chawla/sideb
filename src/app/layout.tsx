import type { Metadata } from "next";
import { Unbounded, Space_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const display = Unbounded({ subsets: ["latin"], variable: "--font-display", weight: ["500", "700", "900"] });
const body = Space_Grotesk({ subsets: ["latin"], variable: "--font-body" });
const mono = Space_Mono({ subsets: ["latin"], variable: "--font-mono", weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "Sideb — your Spotify listening personality",
  description:
    "Connect Spotify and get a shareable breakdown of your music personality: archetype, traits, era, and listening clock.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${display.variable} ${body.variable} ${mono.variable} font-body bg-ink text-cream antialiased min-h-screen`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
