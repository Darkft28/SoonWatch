/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#08080f',
          secondary: '#10101a',
          card: '#14141f',
          elevated: '#1c1c2e',
        },
        accent: {
          DEFAULT: '#7c5cfc',
          light: '#a78bfa',
          glow: 'rgba(124,92,252,0.3)',
        },
        text: {
          primary: '#f0f0ff',
          secondary: 'rgba(240,240,255,0.55)',
          muted: 'rgba(240,240,255,0.3)',
        },
        border: {
          DEFAULT: 'rgba(255,255,255,0.06)',
          hover: 'rgba(255,255,255,0.12)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'shimmer': 'shimmer 2s infinite linear',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(124,92,252,0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(124,92,252,0.6)' },
        },
      },
      boxShadow: {
        'accent': '0 0 30px rgba(124,92,252,0.25)',
        'card': '0 4px 24px rgba(0,0,0,0.4)',
        'modal': '0 25px 50px rgba(0,0,0,0.7)',
        'glow-sm': '0 0 10px rgba(124,92,252,0.2)',
        'glow-md': '0 0 20px rgba(124,92,252,0.35)',
        'glow-lg': '0 0 40px rgba(124,92,252,0.5)',
      },
      backdropBlur: {
        xs: '2px',
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
    },
  },
  plugins: [],
};
