/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Core surfaces
        alabaster: "#B8CCDA",
        creme: "#EDE8DF",
        baby: { blue: "#B8D4E3" },
        dusty: { blue: "#92B4C7", rose: "#D4A9A0" },

        // Accents
        blush: "#E3CFC6",
        sage: "#C4CEBB",
        lavender: "#C5BFCF",
        wheat: "#D9CDB7",
        fern: "#BACDB0",

        // Neutrals
        charcoal: "#3E3E38",
        stone: "#8A8680",
        pebble: "#C9C5BE",
        linen: "#E5E1DA",

        // Calendar categories
        cal: {
          lecture: "#B8D4E3",
          lab: "#BACDB0",
          exam: "#D4A9A0",
          study: "#C5BFCF",
          office: "#C7BDA8",
          personal: "#A8B8BF",
        },

        // Semantic tokens
        surface: {
          DEFAULT: "#B8CCDA",
          card: "#EDE8DF",
          elevated: "#E5E1DA",
        },
        primary: {
          DEFAULT: "#B8D4E3",
          dark: "#92B4C7",
          muted: "#D1E3ED",
        },
        accent: {
          urgent: "#E3CFC6",
          success: "#C4CEBB",
          focus: "#C5BFCF",
          reminder: "#D9CDB7",
        },
      },
      borderRadius: {
        "4xl": "2rem",
      },
      fontSize: {
        "7xl": ["4.5rem", { lineHeight: "1" }],
        "8xl": ["5rem", { lineHeight: "1" }],
        "9xl": ["6rem", { lineHeight: "1" }],
      },
    },
  },
  plugins: [],
};
