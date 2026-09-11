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
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "ui-serif", "Georgia", "serif"],
      },
      backgroundImage: {
        "gradient-radial":
          "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      colors: {
        // Legacy tokens kept as aliases during the transition so any
        // page not yet migrated still renders sensibly.
        lamaSky: "#DCE9F5",
        lamaSkyLight: "#F1F6FB",
        lamaPurple: "#E4E1F5",
        lamaPurpleLight: "#F4F3FB",
        lamaYellow: "#F1E4C3",
        lamaYellowLight: "#FAF6EB",

        // Brand ink — deep navy used for the shell, headings and primary actions.
        ink: {
          DEFAULT: "#1B2A4E",
          50: "#EEF1F7",
          100: "#DCE1EC",
          400: "#57699A",
          500: "#33456F",
          600: "#243A5E",
          700: "#1B2A4E",
          800: "#141F3A",
          900: "#0E1526",
        },
        // Brass — the single warm accent, spent sparingly.
        brass: {
          DEFAULT: "#B4893C",
          50: "#FBF4E7",
          100: "#F3E2BE",
          400: "#C7A05C",
          500: "#B4893C",
          600: "#94702F",
          700: "#725625",
        },
        canvas: "#F4F5F8",
        surface: "#FFFFFF",
        hairline: "#E4E7EE",
        ledger: {
          DEFAULT: "#2F6F52",
          light: "#E8F1EB",
        },
        seal: {
          DEFAULT: "#A6403A",
          light: "#F7E9E8",
        },
        ink_text: {
          DEFAULT: "#17203A",
          soft: "#4B5468",
          muted: "#8890A0",
        },
      },
      borderRadius: {
        sm: "6px",
        DEFAULT: "10px",
        md: "10px",
        lg: "14px",
        xl: "18px",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -12px rgba(15, 23, 42, 0.10)",
        pop: "0 12px 32px -8px rgba(15, 23, 42, 0.22)",
      },
      fontSize: {
        "display-lg": ["2.25rem", { lineHeight: "1.15", letterSpacing: "-0.01em" }],
        "display-md": ["1.625rem", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
      },
    },
  },
  plugins: [],
};
export default config;
