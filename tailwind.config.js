/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"Lora"', 'Georgia', 'serif'],
      },
      colors: {
        zaika: {
          bg: '#0A0A0A',
          black: '#000000',
          surface: '#141414',
          surfaceAlt: '#1A1A1A',
          orange: '#F26B0F',
          orangeHover: '#FF7F1F',
          muted: '#A1A1A1',
        },
      },
      borderRadius: {
        card: '20px',
        pill: '9999px',
      },
      boxShadow: {
        surface: '0 20px 50px rgba(0, 0, 0, 0.6)',
      },
      transitionTimingFunction: {
        zaika: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}
