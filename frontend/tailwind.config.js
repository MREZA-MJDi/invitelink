/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['IRANYekanXVF', 'IRANYekanX', 'IRANYekan', 'Tahoma', 'Arial', 'sans-serif'],
        iranyekan: ['IRANYekanX', 'IRANYekan', 'Tahoma', 'Arial', 'sans-serif'],
        iranyekanvf: ['IRANYekanXVF', 'IRANYekanX', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
