/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        nifes: {
          navy: {
            DEFAULT: '#0B2545',
            dark: '#06162B',
            light: '#133E87',
            accent: '#1E40AF',
            soft: '#EFF6FF',
          },
          gold: {
            DEFAULT: '#D97706',
            light: '#F59E0B',
            dark: '#B45309',
            soft: '#FEF3C7',
          },
          emerald: '#059669',
          amber: '#F59E0B',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(11, 37, 69, 0.08), 0 2px 6px -1px rgba(11, 37, 69, 0.04)',
        glow: '0 0 25px -5px rgba(217, 119, 6, 0.3)',
      }
    }
  },
  plugins: []
}
