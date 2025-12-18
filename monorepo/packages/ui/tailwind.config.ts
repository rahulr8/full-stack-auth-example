import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        switch: {
          DEFAULT: "#365BD7",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      cssVariables: {
        "--background": "0 0% 9%",
        "--foreground": "0 0% 98%",
        "--card": "0 0% 11%",
        "--card-foreground": "0 0% 98%",
        "--popover": "0 0% 11%",
        "--popover-foreground": "0 0% 98%",
        "--primary": "336 91% 65%",
        "--primary-foreground": "0 0% 98%",
        "--secondary": "0 0% 13%",
        "--secondary-foreground": "0 0% 98%",
        "--muted": "0 0% 13%",
        "--muted-foreground": "0 0% 63.9%",
        "--accent": "336 91% 65%",
        "--accent-foreground": "0 0% 98%",
        "--destructive": "0 84.2% 60.2%",
        "--destructive-foreground": "0 0% 98%",
        "--border": "0 0% 14.9%",
        "--input": "0 0% 14.9%",
        "--ring": "336 91% 65%",
        "--radius": "0.5rem",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
      fontSize: {
        // Base text
        base: [
          "16px",
          {
            lineHeight: "normal",
            fontWeight: "500",
          },
        ],
        // Light text
        light: [
          "16px",
          {
            lineHeight: "normal",
            fontWeight: "500",
          },
        ],
        // Header text
        header: [
          "28px",
          {
            lineHeight: "normal",
            fontWeight: "600",
          },
        ],
      },
      backgroundColor: {
        input: "#1e1e1e", // Dark input background
      },
      borderColor: {
        input: "#333", // Dark input border
      },
      textColor: {
        label: "#9ca3af", // Gray label text
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
