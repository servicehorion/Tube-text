import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        cabinet: ["Cabinet Grotesk", "sans-serif"],
        satoshi: ["Satoshi", "sans-serif"],
      },
      colors: {
        brand: {
          orange: "#FF6B35",
          "orange-light": "#FF8C5A",
          "orange-dark": "#E55A2B",
          green: "#4CAF50",
          "green-light": "#66BB6A",
          yellow: "#FFC107",
          dark: "#1A1A2E",
          gray: "#F5F5F5",
          "gray-mid": "#9E9E9E",
        },
      },
    },
  },
  plugins: [],
};

export default config;
