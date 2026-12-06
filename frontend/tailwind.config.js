/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        sidebar: {
          DEFAULT: '#221947',
          dark: '#191236',
          hover: '#2F245C',
          active: '#6D5BD0',
        },
        brand: {
          purple: '#6D5BD0',
          indigo: '#5A67D8',
          pastel: '#F2EFFE',
        },
      },
      boxShadow: {
        card: '0 4px 20px rgba(24, 16, 64, 0.05)',
        soft: '0 2px 10px rgba(24, 16, 64, 0.04)',
      },
    },
  },
  plugins: [],
};
