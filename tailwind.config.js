/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        civic: {
          primary:        '#1D4ED8',
          'primary-dark': '#1E3A8A',
          accent:         '#0F766E',
          ai:             '#6D28D9',
          bg:             '#F8FAFC',
          surface:        '#FFFFFF',
          border:         '#E2E8F0',
          ink:            '#0F172A',
          muted:          '#475569',
        },
        'dark-bg':      '#0B1220',
        'dark-surface': '#111A2E',
        'dark-border':  '#22304A',
        'dark-text':    '#E5EAF3',
        'dark-muted':   '#9AA8BF',
        'dark-primary': '#60A5FA',
        'dark-accent':  '#2DD4BF',
        'dark-ai':      '#A78BFA',
      },
    },
  },
  plugins: [],
}
