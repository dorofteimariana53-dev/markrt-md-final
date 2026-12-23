/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
        ink: {
          50: '#f6f6f7',
          100: '#ececed',
          200: '#d5d6d8',
          300: '#b0b1b5',
          400: '#7d7e84',
          500: '#55565c',
          600: '#3f4045',
          700: '#2c2d31',
          800: '#1d1e21',
          900: '#131316',
          950: '#0a0a0b',
        },
      },
    },
  },
  plugins: [],
};
