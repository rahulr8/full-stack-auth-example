import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "../../packages/ui/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  presets: [require("../../packages/ui/tailwind.config")],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
