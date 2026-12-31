/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#4F46E5', light: '#6366F1', dark: '#3730A3' },
        civic: {
          primary: '#4F46E5',
          'primary-dark': '#3730A3',
          accent: '#10B981',
          ai: '#7C3AED',
          bg: '#F5F3FF',
          surface: '#FFFFFF',
          border: '#E0E7FF',
          ink: '#1E1B4B',
          muted: '#6B7280',
        },
        'dark-bg': '#09090B',
        'dark-surface': '#18181B',
        'dark-border': '#27272A',
        'dark-text': '#F4F4F5',
        'dark-muted': '#A1A1AA',
        'dark-primary': '#818CF8',
        'dark-accent': '#34D399',
        'dark-ai': '#C4B5FD',
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #4F46E5, #7C3AED)',
        'gradient-mesh': 'radial-gradient(at 40% 20%, #4F46E5 0px, transparent 50%), radial-gradient(at 80% 0%, #7C3AED 0px, transparent 50%), radial-gradient(at 0% 50%, #06B6D4 0px, transparent 50%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'fade-in': 'fadeIn 0.5s ease-out',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        fadeIn: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
      boxShadow: {
        'brand': '0 10px 40px -10px rgba(79,70,229,0.4)',
        'card': '0 4px 24px -4px rgba(0,0,0,0.08)',
        'glow': '0 0 20px rgba(79,70,229,0.3)',
      },
    },
  },
  plugins: [],
}
