/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0A0A0B',
          900: '#111113',
          850: '#16161A',
          800: '#1D1D22',
          700: '#2A2A31',
        },
        volt: {
          300: '#FCE38A',
          400: '#F9D23C',
          500: '#F5BE1E',
          600: '#D99E0B',
        },
        ember: {
          400: '#FF5C38',
          500: '#F03E1E',
        },
        brand: {
          volt: '#B9FF52',
          coral: '#FF8066',
          electric: '#4C6FFF',
          violet: '#A855F7',
          sun: '#FFD84D',
          pink: '#FF7BB0',
          teal: '#25D0B8',
        },
      },
      fontFamily: {
        display: ['"Archivo Black"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        floatY: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.5', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.05)' },
        },
        shakeBox: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '20%': { transform: 'rotate(-2.5deg)' },
          '40%': { transform: 'rotate(2deg)' },
          '60%': { transform: 'rotate(-1.5deg)' },
          '80%': { transform: 'rotate(1deg)' },
        },
        riseIn: {
          from: { opacity: '0', transform: 'translateY(32px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        slideInLeft: {
          from: { transform: 'translateX(-100%)' },
          to: { transform: 'translateX(0)' },
        },
        spinSlow: {
          to: { transform: 'rotate(360deg)' },
        },
        pageIn: {
          from: { opacity: '0', transform: 'translateY(26px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        wipeIn: {
          from: { clipPath: 'inset(0 0 100% 0)' },
          to: { clipPath: 'inset(0 0 0% 0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-160% 0' },
          '100%': { backgroundPosition: '260% 0' },
        },
        gradientFlow: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        popIn: {
          '0%': { opacity: '0', transform: 'scale(0.94)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-18px) rotate(3deg)' },
        },
        marqueeReverse: {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.15' },
        },
      },
      animation: {
        marquee: 'marquee 22s linear infinite',
        marqueeFast: 'marquee 14s linear infinite',
        marqueeReverse: 'marqueeReverse 26s linear infinite',
        floatY: 'floatY 4s ease-in-out infinite',
        floatSlow: 'floatSlow 9s ease-in-out infinite',
        glowPulse: 'glowPulse 3.5s ease-in-out infinite',
        shakeBox: 'shakeBox 0.7s ease-in-out infinite',
        riseIn: 'riseIn 0.7s cubic-bezier(0.22,1,0.36,1) both',
        pageIn: 'pageIn 0.6s cubic-bezier(0.22,1,0.36,1) both',
        wipeIn: 'wipeIn 0.9s cubic-bezier(0.65,0,0.35,1) both',
        shimmer: 'shimmer 1.5s linear infinite',
        gradientFlow: 'gradientFlow 12s ease-in-out infinite',
        popIn: 'popIn 0.45s cubic-bezier(0.22,1,0.36,1) both',
        slideInRight: 'slideInRight 0.35s cubic-bezier(0.22,1,0.36,1) both',
        slideInLeft: 'slideInLeft 0.35s cubic-bezier(0.22,1,0.36,1) both',
        spinSlow: 'spinSlow 9s linear infinite',
        blink: 'blink 1.4s steps(2, start) infinite',
      },
    },
  },
  plugins: [],
};
