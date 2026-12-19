/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Space Grotesk"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        paper: "var(--canvas)",
        surface: "var(--surface)",
        inset: "var(--inset)",
        ink: "var(--text)",
        secondary: "var(--secondary)",
        muted: "var(--muted)",
        hairline: "var(--hairline)",
        brand: "var(--brand)",
        threat: {
          low: "var(--low)",
          medium: "var(--medium)",
          high: "var(--high)",
          critical: "var(--critical)",
        },
      },
      boxShadow: {
        specular: "inset 0 1px 0 rgba(255,255,255,0.9), 0 1px 2px rgba(27,27,29,0.025)",
        card: "0 18px 48px rgba(47,42,31,0.07), 0 2px 8px rgba(47,42,31,0.025)",
      },
      borderRadius: {
        card: "16px",
      },
    },
  },
  plugins: [],
};
