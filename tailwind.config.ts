import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: {
      canvas: "var(--bg)",
      surface: "var(--surface)",
      hairline: "var(--hairline)",
      ink: "var(--ink)",
      muted: "var(--muted)",
      live: "#22C55E",
    },
    fontFamily: {
      display: ["var(--font-display)", "Georgia", "serif"],
      sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      mono: ["var(--font-mono)", "ui-monospace", "monospace"],
    },
    maxWidth: { shell: "1080px" },
  }},
  plugins: [],
};
export default config;
