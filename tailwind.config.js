/** @type {import('tailwindcss').Config} */
// ADVERE visual identity: black + lime, minimalist.
// Token names are kept stable so every page re-themes from here.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#0A0A0A', soft: '#404040', mute: '#737373' },
        lime: { DEFAULT: '#C8F04A', hover: '#B8E22F', deep: '#9CC51A' },
        // "teal" = readable positive/brand green on white (dark lime)
        teal: { DEFAULT: '#3F6212', dark: '#2E4A0B', light: '#F1F9DC' },
        blush: '#EEF8CF', // highlight background (pale lime)
        rose: { DEFAULT: '#F5A524', dark: '#A16207' }, // moderate risk (amber)
        danger: { DEFAULT: '#E5484D', light: '#FDECEC' },
        line: '#E8E8E4',
        canvas: '#FAFAF8',
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      borderRadius: { xl: '0.75rem', '2xl': '1rem' },
      boxShadow: {
        card: '0 1px 2px rgba(10,10,10,0.04)',
        lift: '0 20px 48px -20px rgba(10,10,10,0.35)',
      },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: { 'fade-up': 'fade-up 600ms cubic-bezier(.2,.7,.2,1) both' },
    },
  },
  plugins: [],
};
