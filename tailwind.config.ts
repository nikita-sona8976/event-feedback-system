import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#14232B", soft: "#4A5B65" },
        paper: "#F2F6F8",
        line: "#D3DDE3",
        brand: { DEFAULT: "#0F6E6E", dark: "#0A5252", tint: "#E0F0EF" },
        mark: "#E8A317",
      },
      fontFamily: {
        sans: [
          "Avenir Next",
          "Segoe UI",
          "Helvetica Neue",
          "Roboto",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
