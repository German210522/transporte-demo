/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        chepita: {
          blue: '#1e3a8a',   // Azul corporativo
          green: '#16a34a',  // Verde vibrante
          yellow: '#fbbf24', // Amarillo detalle
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'], // Fuente moderna y limpia
      }
    },
  },
  plugins: [],
}