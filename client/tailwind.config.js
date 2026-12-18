/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
        display: ['Cinzel', 'Georgia', 'serif'],
      },
      colors: {
        emeraldDeep: {
          950: '#011f18',
          900: '#022c22',
          800: '#064e3b',
          700: '#047857',
        },
        gold: {
          200: '#fef08a',
          300: '#fde047',
          400: '#eab308',
          500: '#d4af37',
          600: '#b48a1e',
          700: '#854d0e',
        },
        ivory: {
          50: '#fffdf9',
          100: '#faf6ee',
          200: '#f3ebd8',
        },
        primary: {
          50: '#ecfdf5',
          100: '#d1fae5',
          500: '#d4af37',
          600: '#047857',
          700: '#064e3b',
        },
      },
    },
  },
  plugins: [],
}
