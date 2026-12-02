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
        marble: {
          DEFAULT: "#FCF9F7",
          warm: "#F8F2EE",
          rose: "#F3E3DF",
        },
        rosegold: {
          light: "#E8C3B8",
          DEFAULT: "#C88D7C",
          dark: "#A96E5D",
        },
        gold: {
          light: "#DFC39D",
          DEFAULT: "#C5A06D",
          dark: "#9F7B49",
        },
        espresso: {
          DEFAULT: "#2B1B18",
          soft: "#543D38",
          muted: "#846C66",
        },
      },
      fontFamily: {
        playfair: ["var(--font-playfair)", "serif"],
        vibes: ["var(--font-vibes)", "cursive"],
        montserrat: ["var(--font-montserrat)", "sans-serif"],
        poppins: ["var(--font-poppins)", "sans-serif"],
      },
      backgroundImage: {
        "rosegold-metallic":
          "linear-gradient(90deg, #C88D7C 0%, #E8C3B8 50%, #C88D7C 100%)",
        "gold-shimmer":
          "linear-gradient(135deg, #C5A06D 0%, #F3E3DF 50%, #C5A06D 100%)",
      },
      borderRadius: {
        leaf: "24px 4px 24px 4px",
        "leaf-sm": "16px 4px 16px 4px",
        "leaf-lg": "32px 6px 32px 6px",
      },
      boxShadow: {
        luxury: "0 14px 40px -10px rgba(43, 27, 24, 0.08)",
        "gold-glow": "0 8px 25px -4px rgba(197, 160, 109, 0.25)",
        "rosegold-cta": "0 10px 25px -5px rgba(200, 141, 124, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
