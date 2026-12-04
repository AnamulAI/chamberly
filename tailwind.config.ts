import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Brand: deep teal
        brand: {
          50: "#F0FDFA",
          100: "#CCFBF1",
          200: "#99F6E4",
          300: "#5EEAD4",
          400: "#2DD4BF",
          500: "#14B8A6",
          600: "#0F766E",
          700: "#0D6B63",
          800: "#115E59",
          900: "#134E4A",
          950: "#042F2E",
        },
        // Ink: slate text scale
        ink: {
          50: "#F8FAFC",
          100: "#F1F5F9",
          200: "#E2E8F0",
          300: "#CBD5E1",
          400: "#94A3B8",
          500: "#64748B",
          600: "#475569",
          700: "#334155",
          800: "#1E293B",
          900: "#0F172A",
          950: "#020617",
        },
        // Surface: warm off-white
        surface: {
          DEFAULT: "#F8FAFB",
          card: "#FFFFFF",
        },
        // Moved: violet — only for "Moved ahead" badge
        moved: {
          50: "#F5F3FF",
          100: "#EDE9FE",
          200: "#DDD6FE",
          600: "#7C3AED",
          700: "#6D28D9",
        },
        // Warn: amber — notices and privacy note
        warn: {
          50: "#FFFBEB",
          100: "#FEF3C7",
          200: "#FDE68A",
          600: "#D97706",
          700: "#B45309",
          800: "#92400E",
        },
      },
      fontFamily: {
        hind: ["Hind Siliguri", "sans-serif"],
        noto: ["Noto Sans Bengali", "sans-serif"],
        inter: ["Inter", "sans-serif"],
        sans: ["Hind Siliguri", "Inter", "system-ui", "sans-serif"],
      },
      fontSize: {
        hero: ["40px", { lineHeight: "1.15", fontWeight: "700" }],
        "h1": ["28px", { lineHeight: "1.25", fontWeight: "700" }],
        "h2": ["20px", { lineHeight: "1.3", fontWeight: "600" }],
        body: ["16px", { lineHeight: "1.6" }],
        small: ["14px", { lineHeight: "1.5" }],
      },
      borderRadius: {
        card: "16px",
        btn: "12px",
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.04)",
        "card-hover": "0 4px 12px 0 rgb(0 0 0 / 0.08), 0 2px 4px -1px rgb(0 0 0 / 0.04)",
        modal: "0 20px 60px -10px rgb(0 0 0 / 0.25)",
      },
      maxWidth: {
        content: "1120px",
      },
      animation: {
        "fade-in": "fadeIn 200ms ease-out both",
        "slide-up": "slideUp 200ms ease-out both",
        "pulse-dot": "pulseDot 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        pulseDot: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.4", transform: "scale(0.85)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
