/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/{app,components}/**/*.{ts,tsx}'],
  // Built from a prop in VintageButton, so the scanner cannot see them
  safelist: ['vintage-button-face', 'vintage-button-teal', 'vintage-button-purple'],
  theme: {
    extend: {},
  },
  plugins: [],
}
