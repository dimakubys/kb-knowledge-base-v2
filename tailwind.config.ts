import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        light: {
          background: "#F5EFE6",
          card: "#E9DFD1",
          accent: "#4F9AFF",
          accentMuted: "#7FC7FF"
        },
        dark: {
          background: "#1F1F1F",
          card: "#2A2A2A",
          accent: "#2ECC71",
          accentMuted: "#27AE60"
        }
      },
      borderRadius: {
        "2xl": "1.5rem"
      },
      boxShadow: {
        soft: "0 20px 45px -24px rgba(15, 23, 42, 0.25)",
        glow: "0 0 0 3px rgba(79, 154, 255, 0.35)"
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(79, 154, 255, 0.35)" },
          "50%": { boxShadow: "0 0 0 12px rgba(79, 154, 255, 0)" }
        }
      },
      animation: {
        pulseGlow: "pulseGlow 3s infinite"
      }
    }
  },
  plugins: [
    require("@tailwindcss/typography"),
    plugin(({ addVariant }) => {
      addVariant("sidebar-expanded", ".sidebar-expanded &");
    })
  ]
};

export default config;
