/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#080F1E',
          2: '#0D1629',
          3: '#152035',
        },
        slate: {
          lms: '#1E2D4A',
          light: '#2A3F5F',
        },
        edge: {
          DEFAULT: '#C8A84B',
          hi: '#E8CA7A',
          lo: '#8B6B1A',
          muted: 'rgba(200,168,75,0.15)',
        },
        cream: {
          DEFAULT: '#F5F0E8',
          2: '#EDE7DC',
          3: '#E2D9CC',
        },
        lms: {
          white: '#FFFDF8',
          muted: '#7A8BAA',
          muted2: '#4E5F7A',
          ok: '#1B9E72',
          err: '#C43A2A',
          info: '#2868B2',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Outfit', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        lms: '10px',
        'lms-sm': '7px',
        'lms-lg': '18px',
        'lms-xl': '28px',
      },
      boxShadow: {
        'lms-sm': '0 2px 8px rgba(8,15,30,0.10)',
        'lms-md': '0 8px 24px rgba(8,15,30,0.14)',
        'lms-lg': '0 20px 50px rgba(8,15,30,0.22)',
        'lms-gold': '0 0 0 3px rgba(200,168,75,0.22)',
      },
    },
  },
  plugins: [],
};
