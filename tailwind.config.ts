import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Earthy / agricultural palette
        soil: {
          50: "#f7f4ef",
          100: "#ece4d7",
          700: "#6b4f3a",
          900: "#3d2c1e",
        },
        leaf: {
          50: "#f0f7ee",
          100: "#dcefd5",
          400: "#5fb04a",
          500: "#3f9d2e",
          600: "#2f7d22",
          700: "#256319",
        },
        wheat: {
          400: "#e6b84c",
          500: "#d99e2b",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
