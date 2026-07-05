/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: '#0a0a0f',
        graveyard: '#1a1a2e',
        neon: '#00ff88',
        purple: '#6c2bd9'
      }
    },
  },
  plugins: [],
}