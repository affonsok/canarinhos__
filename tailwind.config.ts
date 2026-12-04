import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-public-sans)", "system-ui", "sans-serif"],
      },
      colors: {
        dasher: {
          primary: "#00a76f",
          primaryLighter: "#c8fad6",
          primaryLight: "#5be49b",
          primaryDark: "#007867",
          primaryDarker: "#004b50",
          info: "#00b8d9",
          warning: "#ffab00",
          danger: "#ff5630",
          success: "#22c55e",
          surface: "#f9fafb",
          surfaceDark: "#141a21",
          cardDark: "#1c252e",
          border: "#dfe3e8",
          borderDark: "#2d3741",
        },
        canarinhos: {
          blue: "#1e3a5f",
          gold: "#c9a227",
        },
      },
    },
  },
  plugins: [],
};

export default config;
