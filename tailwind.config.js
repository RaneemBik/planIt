/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        graphite: { DEFAULT: '#111111', light: '#1A1A1A' },
        neutral: { DEFAULT: '#6B7280', light: '#9CA3AF', lightest: '#F9FAFB' },
        emerald: { DEFAULT: '#10B981', hover: '#059669' },
        gold: { DEFAULT: '#C9A24A', light: '#E8C97A', dark: '#A07830', muted: 'rgba(201,162,74,0.12)' },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
      letterSpacing: { widest: '.25em' },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'float 9s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s ease-in-out infinite',
        'slide-in': 'slideIn 0.4s ease forwards',
        'fade-up': 'fadeUp 0.6s ease forwards',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0px) rotate(0deg)' }, '50%': { transform: 'translateY(-18px) rotate(3deg)' } },
        pulseSoft: { '0%,100%': { opacity: '0.6' }, '50%': { opacity: '1' } },
        shimmer: { '0%': { backgroundPosition: '-200% center' }, '100%': { backgroundPosition: '200% center' } },
        slideIn: { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(0)' } },
        fadeUp: { from: { opacity: '0', transform: 'translateY(24px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
      boxShadow: {
        'gold': '0 4px 24px rgba(201,162,74,0.18)',
        'emerald': '0 4px 24px rgba(16,185,129,0.18)',
        'glass': '0 8px 32px rgba(0,0,0,0.06)',
      },
    },
  },
  plugins: [],
}
