/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0D2C2F', soft: '#3F5659', mute: '#6B7F82' },
        teal: { DEFAULT: '#00555F', dark: '#00434B', light: '#E3EFF0' },
        blush: '#FFE5EE',
        rose: { DEFAULT: '#F0839C', dark: '#B5465F' },
        danger: { DEFAULT: '#CD505F', light: '#FBEAEC' },
        line: '#E4E9EA',
        canvas: '#F7F9F9',
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      borderRadius: { xl: '0.75rem', '2xl': '1rem' },
      boxShadow: {
        card: '0 1px 2px rgba(13,44,47,0.04), 0 1px 3px rgba(13,44,47,0.06)',
        lift: '0 12px 32px -12px rgba(13,44,47,0.18)',
      },
    },
  },
  plugins: [],
};
