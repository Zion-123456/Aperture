import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: "var(--card)",
        "card-elevated": "var(--card-elevated)",
        muted: "var(--muted)",
        "muted-foreground": "var(--muted-foreground)",
        border: "var(--border)",
        accent: {
          green: "var(--accent-green)",
          amber: "var(--accent-amber)",
          red: "var(--accent-red)",
          blue: "var(--accent-blue)",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "-apple-system", "BlinkMacSystemFont", "SF Pro Text", "Inter", "ui-sans-serif", "system-ui"],
        serif: ["var(--font-serif)", "New York", "Georgia", "Times New Roman", "serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace"],
      },
      borderRadius: {
        card: "22px",
        inner: "18px",
        pill: "999px",
      },
      fontSize: {
        greeting: ["clamp(28px, 7.2vw, 34px)", { lineHeight: "1.08", letterSpacing: "-0.04em", fontWeight: "700" }],
        "section-title": ["clamp(17px, 4.4vw, 18px)", { lineHeight: "1.3", letterSpacing: "-0.01em", fontWeight: "600" }],
        "recommendation-value": ["clamp(40px, 10vw, 48px)", { lineHeight: "0.92", letterSpacing: "-0.05em", fontWeight: "700" }],
        "editorial-title": ["clamp(30px, 8vw, 34px)", { lineHeight: "1.02", letterSpacing: "-0.035em", fontWeight: "400" }],
        "editorial-body": ["15px", { lineHeight: "1.78", letterSpacing: "-0.01em", fontWeight: "400" }],
      },
      spacing: {
        "nav-offset": "var(--nav-offset)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease forwards",
        "slide-up": "slideUp 0.5s ease forwards",
        "draw-line": "drawLine 1.2s ease forwards",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        drawLine: {
          "0%": { strokeDashoffset: "100" },
          "100%": { strokeDashoffset: "0" },
        },
      },
      maxWidth: {
        mobile: "430px",
      },
      boxShadow: {
        card: "0 22px 48px rgba(0,0,0,0.28), 0 2px 10px rgba(0,0,0,0.18)",
        nav: "0 18px 44px rgba(0,0,0,0.42)",
      },
    },
  },
  plugins: [],
};
export default config;
