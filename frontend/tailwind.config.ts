import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0F172A",
        paper: "#F8FAFC",
        crimson: "#B91C1C",
        coral: "#F97316",
        mint: "#14B8A6",
        steel: "#334155"
      },
      boxShadow: {
        glass: "0 20px 45px -18px rgba(11, 18, 32, 0.4)"
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px) translateX(0px)" },
          "50%": { transform: "translateY(-20px) translateX(12px)" }
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.25" },
          "50%": { opacity: "0.6" }
        },
        gridShift: {
          "0%": { backgroundPosition: "0 0, 0 0" },
          "100%": { backgroundPosition: "80px 80px, -80px -80px" }
        }
      },
      animation: {
        float: "float 10s ease-in-out infinite",
        pulseGlow: "pulseGlow 6s ease-in-out infinite",
        gridShift: "gridShift 20s linear infinite"
      }
    }
  },
  plugins: []
};

export default config;
