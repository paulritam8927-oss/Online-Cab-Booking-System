/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cab: {
          amber: '#F59E0B',
          gold: '#D97706',
          dark: '#0F172A',
          slate: '#1E293B',
        },
      },
    },
  },
  plugins: [],
};
