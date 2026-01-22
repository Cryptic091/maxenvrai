/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          red: '#FF1744',
          blue: '#2196F3',
          orange: '#FF6F00',
          purple: '#9C27B0',
          dark: '#0A0A0A',
          'dark-gray': '#1A1A1A',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px #FF1744, 0 0 10px #FF1744, 0 0 15px #FF1744' },
          '100%': { boxShadow: '0 0 10px #2196F3, 0 0 20px #2196F3, 0 0 30px #2196F3' },
        },
      },
    },
  },
  plugins: [],
}
