/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      colors: {
        cinema: {
          950: '#07080c',
          900: '#0c0e14',
          850: '#12151d',
          800: '#181c27',
          700: '#242a38',
          600: '#343b4d',
          400: '#8b93a7',
          300: '#b4bac8',
          200: '#d5d9e2',
          100: '#eceef3',
        },
        gold: {
          DEFAULT: '#e8c47c',
          dim: '#c9a35a',
          soft: 'rgba(232, 196, 124, 0.12)',
        },
        rose: {
          DEFAULT: '#e11d48',
          soft: 'rgba(225, 29, 72, 0.14)',
        },
      },
      boxShadow: {
        card: '0 12px 40px rgba(0,0,0,0.35)',
        glow: '0 0 40px rgba(232, 196, 124, 0.08)',
      },
      backgroundImage: {
        'hero-grid':
          'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(232,196,124,0.12), transparent), radial-gradient(ellipse 60% 40% at 100% 0%, rgba(225,29,72,0.08), transparent)',
      },
    },
  },
  plugins: [],
};
