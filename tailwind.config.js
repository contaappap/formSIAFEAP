/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        siafe: {
          blue: '#005b96',
          teal: '#00a896',
          dark: '#013a63',
          light: '#eaf4f4'
        }
      }
    },
  },
  plugins: [],
}

