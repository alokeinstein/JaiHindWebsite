/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Segoe UI", "Arial", "sans-serif"],
      },
      colors: {
        pink: {400:"#df7897",500:"#b72150",600:"#9b153e",700:"#851137",800:"#640d2a"},
      },
    },
  },
  plugins: [],
}

