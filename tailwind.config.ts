import type { Config } from "tailwindcss";
/* LOCKED DESIGN SYSTEM (user, 2027-01-02)
   Colours 60/30/10: warm ivory #F7EFDC (60 ground) · lake teal #0E5A52/#07332F/#17806F (30 structure)
   · marigold #E9A319 (10, buttons/CTAs only). Tints/shades/alpha of these three hues only.
   Fonts (2): Newsreader (display) + Geist (sans; mono utilities map to Geist).
   Spacing: ONE 8px grid — every spacing key resolves to a multiple of 8px (8/16/24/32/48/64…).
   Type (3 sizes): display 72px desktop / 40px mobile · body 16px · labels 14px. */
const spacing: Record<string, string> = {
  px: "8px", "0": "0px", "0.5": "8px", "1": "8px", "1.5": "8px", "2": "8px", "2.5": "16px",
  "3": "16px", "3.5": "16px", "4": "16px", "5": "24px", "6": "24px", "7": "32px", "8": "32px",
  "9": "40px", "10": "40px", "11": "48px", "12": "48px", "14": "56px", "16": "64px", "20": "80px",
  "24": "96px", "28": "112px", "32": "128px", "36": "144px", "40": "160px", "44": "176px",
  "56": "224px", "64": "256px", "120": "480px",
  full: "100%", screen: "100vw", auto: "auto", min: "min-content", max: "max-content", fit: "fit-content",
};
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    spacing,
    fontSize: {
      xs: ["14px", { lineHeight: "1.45" }], sm: ["14px", { lineHeight: "1.45" }],
      base: ["16px", { lineHeight: "1.6" }], lg: ["16px", { lineHeight: "1.6" }],
      xl: ["16px", { lineHeight: "1.6" }],
      "2xl": ["40px", { lineHeight: "1.1" }], "3xl": ["40px", { lineHeight: "1.1" }],
      "4xl": ["40px", { lineHeight: "1.05" }],
      "5xl": ["72px", { lineHeight: "1" }], "6xl": ["72px", { lineHeight: "1" }],
      "7xl": ["72px", { lineHeight: "0.95" }],
    },
    extend: {
      colors: {
        canvas: "var(--bg)", surface: "var(--surface)", hairline: "var(--hairline)",
        ink: "var(--ink)", muted: "var(--muted)", live: "#17806F",
        ivory: "#F7EFDC", teal: "#0E5A52", "teal-mid": "#17806F", "teal-deep": "#07332F",
        marigold: "#E9A319",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      maxWidth: { shell: "1080px" },
    },
  },
  plugins: [],
};
export default config;
