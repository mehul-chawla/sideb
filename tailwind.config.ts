import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#141020",        // deep aubergine-black base
        panel: "#1E1830",      // raised surfaces
        line: "#332A4D",       // hairline borders
        cream: "#F3EFE4",      // primary text
        faded: "#9A92B4",      // secondary text
        coral: "#FF5470",      // primary accent (signature)
        lime: "#D6F35B",       // data / highlight accent
        gold: "#F2B85A",       // era / nostalgia accent
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      keyframes: {
        spinSlow: { from: { transform: "rotate(0deg)" }, to: { transform: "rotate(360deg)" } },
        rise: {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        spinSlow: "spinSlow 9s linear infinite",
        rise: "rise .5s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
