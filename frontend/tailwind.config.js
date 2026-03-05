/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f0f0f5',
          100: '#e0e0eb',
          200: '#c2c2d6',
          300: '#9494ba',
          400: '#6b6b9e',
          500: '#4a4a82',
          600: '#3a3a6a',
          700: '#2a2a52',
          800: '#1a1a3a',
          900: '#0d0d22',
          950: '#07071a',
        },
        acid: {
          DEFAULT: '#a8ff3e',
          dark: '#7acc20',
        },
      },
    },
  },
  plugins: [],
}