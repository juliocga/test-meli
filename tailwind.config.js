/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'meli-yellow': '#FFE600',
        'meli-blue': '#3483FA',
      },
    },
  },
  plugins: [],
}