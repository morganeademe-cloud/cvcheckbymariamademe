import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#17171F",
          light: "#232330",
          dark: "#0F0F15",
        },
        gold: {
          DEFAULT: "#D9A62E",
          light: "#E8C25E",
          dark: "#B4841E",
        },
        cream: {
          DEFAULT: "#F5F1E6",
          dark: "#EBE4D2",
        },
      },
      fontFamily: {
        sans: ["Helvetica Neue", "Arial", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};
export default config;
