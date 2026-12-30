import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { canvas: "#0B0D12", ink: "#F8FAFC", muted: "#94A3B8", accent: "#38BDF8" },
    fontFamily: { sans: ["var(--font-sans)","system-ui","sans-serif"], mono: ["var(--font-mono)","monospace"] },
    maxWidth: { shell: "1120px" },
  }},
  plugins: [],
};
export default config;
