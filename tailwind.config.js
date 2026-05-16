/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        montserrat: ['Montserrat', 'sans-serif'],
      },
      colors: {
        gold: {
          50:  '#FDF9EC',
          100: '#FAF0C4',
          200: '#F5E08A',
          300: '#F0D050',
          400: '#E8C84A',
          500: '#D4AF37',
          600: '#BF9B2F',
          700: '#A08428',
          800: '#7A6420',
          900: '#554618',
        },
        dark: {
          50:  '#F5F5F5',
          100: '#E5E5E5',
          200: '#CBCBCB',
          300: '#A8A8A8',
          400: '#737373',
          500: '#525252',
          600: '#3A3A3A',
          700: '#2A2A2A',
          800: '#1A1A1A',
          900: '#0D0D0D',
          950: '#080808',
        },
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #D4AF37 0%, #E8C84A 50%, #BF9B2F 100%)',
        'dark-gradient': 'linear-gradient(135deg, #0D0D0D 0%, #1A1A1A 100%)',
      },
      boxShadow: {
        'gold': '0 4px 24px rgba(212, 175, 55, 0.25)',
        'gold-lg': '0 8px 40px rgba(212, 175, 55, 0.35)',
        'dark': '0 4px 24px rgba(0, 0, 0, 0.5)',
      },
      animation: {
        'shimmer': 'shimmer 2s infinite',
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
