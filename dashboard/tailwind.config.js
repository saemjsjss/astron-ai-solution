/** @type {import('tailwindcss').Config} */
// Colours are the website's tokens (src/index.css at the repo root), declared again in dashboard/src/index.css.
const t = (n) => `rgb(var(--rgb-${n}) / <alpha-value>)`;
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Geist', 'system-ui', 'sans-serif'] },
      colors: {
        ink: t('ink'), paper: t('paper'), line: t('line'), mist: t('mist'), gold: t('gold'), 'gold-deep': t('gold-deep'), 'gold-wash': t('gold-wash'),
        jade: t('jade'), 'teal-wash': t('teal-wash'), 'teal-text': t('teal-text'), 'rose-wash': t('rose-wash'), 'rose-text': t('rose-text'), cobalt: t('cobalt'),
        slate: { 50: t('slate-50'), 100: t('slate-100'), 200: t('slate-200'), 300: t('slate-300'), 400: t('slate-400'), 500: t('slate-500'), 600: t('slate-600'), 700: t('slate-700'), 800: t('slate-800'), 900: t('slate-900') }
      }
    }
  },
  plugins: []
};
