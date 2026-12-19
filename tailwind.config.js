/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F8F8F6',
        surface: '#FFFFFF',
        ink: '#111111',
        muted: '#777777',
        line: '#E6E6E1',
        accent: '#6C3BFF',
        'accent-hover': '#5829E8',
        charcoal: '#111111',
        'charcoal-soft': '#1A1A1A',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        tightest: '-0.04em',
        tighter: '-0.03em',
        editorial: '-0.025em',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
