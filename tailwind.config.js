/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Point to all your folders
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: '#0a0a1e', // Deep Space
        surface: {
            DEFAULT: '#16162a',
            glass: 'rgba(255, 255, 255, 0.05)',
        },
        dream: {
          dark: '#0f0c29', 
          base: '#302b63', 
          light: '#24243e', 
          overlay: 'rgba(48, 43, 99, 0.8)',
        },
        pop: {
          pink: '#ff2a6d', // Hotter Pink
          cyan: '#05d9e8', // Electric Cyan
          purple: '#d236f9', // Neon Violet
          yellow: '#f9f871', // Hyper Lemon
          rose: '#ff8fab', // Soft Rose
          indigo: '#3c18ff', // Deep Indigo
        },
        accent: {
          lavender: '#d1d1e9',
          mint: '#98f5e1',
        }
      },
      fontFamily: {
        heading: ['System', 'sans-serif'], // In real app, we'd load a custom font like 'Clash Display'
        mono: ['Courier New', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 20px rgba(5, 217, 232, 0.5)',
        'glow-pink': '0 0 20px rgba(255, 42, 109, 0.5)',
        'glass-hard': '4px 4px 0px 0px rgba(255,255,255,0.1)',
      }
    },
  },
  plugins: [],
}
