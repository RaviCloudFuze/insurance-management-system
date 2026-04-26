import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg:        "#07090c",
        surface:   "#0c1014",
        panel:     "#10151b",
        border:    "#1b222b",
        muted:     "#6b7685",
        fg:        "#e6edf3",
        accent:    "#10b981",
        accent2:   "#22d3ee",
        danger:    "#f43f5e",
        warn:      "#f59e0b",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        glow:   "0 0 0 1px rgba(16,185,129,0.25), 0 0 30px rgba(16,185,129,0.12)",
        glass:  "inset 0 1px 0 rgba(255,255,255,0.04), 0 20px 40px -20px rgba(0,0,0,0.6)",
      },
      backgroundImage: {
        "grid-lines": "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
        "radial-fade": "radial-gradient(ellipse at top, rgba(16,185,129,0.08), transparent 60%)",
      },
    },
  },
  plugins: [],
};

export default config;
