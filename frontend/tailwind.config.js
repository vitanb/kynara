/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // ── Neutral ramp — slate-tinted, DARK orientation (default theme is dark)
        // bg-ink-950 = page (darkest), text-ink-50 = primary text (lightest).
        ink: {
          50:  "#F8FAFC",   // primary text
          100: "#E8EDF5",   // strong text
          200: "#CBD5E1",   // body text
          300: "#94A3B8",   // muted text
          400: "#64748B",   // faint text / icons
          500: "#475569",   // subtle / disabled
          600: "#334155",   // strong hairline
          700: "#1E2533",   // hairline / secondary surface
          800: "#151A24",   // card surface
          900: "#0F131B",   // sidebar / elevated rail
          950: "#0B0E14",   // page background
        },
        // ── Brand accent — Clarity soft purple (Figma-inspired) ───────────────
        accent: {
          50:  "#F3F1FC",
          100: "#EEEBFE",
          300: "#C4BBFB",
          400: "#9B8CFF",   // accent text / links on dark
          500: "#6D5EF6",   // primary interactive
          600: "#5A4FD1",   // primary resting / button
          700: "#4A3FCB",   // hover
          800: "#3C34A3",
        },
        // Secondary data accent — cyan/teal for charts / live indicators
        teal: {
          300: "#7DD3FC",
          400: "#38BDF8",
          500: "#0EA5E9",
          600: "#0284C7",
          700: "#0369A1",
        },
        // ── Status palette — readable on dark and light surfaces ──────────────
        ok:     { 300: "#6EE7B7", 400: "#10B981", 500: "#059669", 700: "#047857" },
        warn:   { 300: "#FCD34D", 400: "#F59E0B", 500: "#D97706", 700: "#B45309" },
        danger: { 300: "#FDA4AF", 400: "#F43F5E", 500: "#E11D48", 700: "#BE123C" },
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "Inter", "ui-sans-serif", "system-ui"],
        mono: ["ui-monospace", "Menlo", "monospace"],
      },
      boxShadow: {
        "card":        "0 1px 2px rgba(30,30,60,0.04), 0 2px 8px rgba(30,30,60,0.04)",
        "card-hover":  "0 10px 30px rgba(80,70,180,0.12), 0 2px 6px rgba(30,30,60,0.05)",
        "glow-accent": "0 0 0 3px rgba(109,94,246,0.20)",
        "glow-sm":     "0 0 12px rgba(109,94,246,0.16)",
        "btn":         "0 1px 2px rgba(30,30,60,0.10)",
        "btn-hover":   "0 8px 18px rgba(109,94,246,0.28)",
      },
    },
  },
  plugins: [],
};
