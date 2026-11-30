import type { Config } from "tailwindcss";

// Colour roles: vyr = VYR only, xp = XP/progression only, soc = social only.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: "#0B1030",
        night2: "#131A4B",
        night3: "#1B2260",
        line: "#2A2F6E",
        cloud: "#EEF0FF",
        mist: "#A9B0DD",
        card: "#EEF0FA",
        cardink: "#12163A",
        vyr: "#FFC857",
        xp: "#A895FF",
        xpd: "#5B3CF0",
        soc: "#3DE0F5",
        bad: "#FF8CA0",
        badd: "#C2263B",
        good: "#4BD6A0",
        goodd: "#0F7A55",
      },
      fontFamily: {
        display: ["var(--font-display)", "Trebuchet MS", "sans-serif"],
        body: ["var(--font-body)", "Segoe UI", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
