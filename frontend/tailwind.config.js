module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Inter", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#eef5ff",
          100: "#d8e6ff",
          200: "#b1ccff",
          300: "#83adff",
          400: "#4c83ff",
          500: "#225df5",
          600: "#1847d0",
          700: "#1538a4",
          800: "#122f82",
          900: "#0f265b",
        },
      },
      boxShadow: {
        soft: "0 18px 45px rgba(15, 38, 91, 0.12)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
      },
      backgroundImage: {
        "landing-pattern":
          "radial-gradient(circle at 0 0, rgba(76, 131, 255, 0.16) 0, transparent 55%), radial-gradient(circle at 100% 100%, rgba(15, 38, 91, 0.16) 0, transparent 55%)",
      },
    },
  },
  plugins: [],
};

