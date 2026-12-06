/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#EEE8DF',
        beige: '#C4BCB0',
        ocean: '#2C365A',
        weave: '#52705A',
        'ink-light': '#FAF7F2',
        // Legacy tokens retained temporarily for untouched pages until full-site pass
        warmth: {
          50: '#fffaf5',
          100: '#fef3e7',
          200: '#fde3ca',
          300: '#fbc99d',
          400: '#f79f64',
          500: '#f37b38',
          600: '#e45d1f',
          700: '#bd4618',
          800: '#97381b',
          900: '#7a3119',
        },
        sage: {
          50: '#f4f7f4',
          100: '#e5ece5',
          500: '#52796f',
          600: '#354f52',
          700: '#2f3e46',
        }
      },
      fontFamily: {
        serif: ['"Overlock"', 'Georgia', 'serif'],
        sans: ['"Overlock"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        btn: '12px',
        card: '18px',
      }
    },
  },
  plugins: [],
}
