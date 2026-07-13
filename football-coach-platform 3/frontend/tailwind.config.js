/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Core brief palette: Grey, Sky Blue, Black, White
        pitch: {
          black: "#0B0D0F",   // near-black, floodlight-night backgrounds
          charcoal: "#171B1F", // elevated dark surfaces
        },
        sky: {
          50: "#EFF9FF",
          100: "#DEF1FE",
          200: "#B8E4FD",
          300: "#7FCFFB",
          400: "#3DB5F5",
          500: "#0EA0E6", // primary brand blue
          600: "#0480C4",
          700: "#04649D",
          800: "#0A5480",
          900: "#0E4569",
        },
        slate: {
          50: "#F6F7F8",
          100: "#EBEDEF",
          200: "#D8DBDF",
          300: "#B7BCC3",
          400: "#8B929C",
          500: "#666E79",
          600: "#4D545E",
          700: "#383D45",
          800: "#252932",
          900: "#171A20",
        },
      },
      fontFamily: {
        display: ["'Big Shoulders Display'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'Space Mono'", "monospace"],
      },
      backgroundImage: {
        "pitch-lines": "radial-gradient(circle at center, transparent 0, transparent 59px, rgba(255,255,255,0.06) 60px, rgba(255,255,255,0.06) 61px, transparent 62px)",
      },
    },
  },
  plugins: [],
}

