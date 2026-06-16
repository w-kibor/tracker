import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          cream: 'rgb(var(--cream) / <alpha-value>)',
          beige: 'rgb(var(--beige) / <alpha-value>)',
          linen: 'rgb(var(--linen) / <alpha-value>)',
          terracotta: 'rgb(var(--terracotta) / <alpha-value>)',
          'terracotta-dark': 'rgb(var(--terracotta-dark) / <alpha-value>)',
          earth: 'rgb(var(--earth) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ["var(--font-outfit)", "sans-serif"],
        serif: ["var(--font-playfair)", "serif"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};
export default config;
