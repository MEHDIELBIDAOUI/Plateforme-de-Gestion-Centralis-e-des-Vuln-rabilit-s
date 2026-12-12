/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        soc: {
          dark: '#0B0F19',
          card: '#131A29',
          surface: '#1A2338',
          border: '#23304B',
          hover: '#222E48',
          text: '#E2E8F0',
          muted: '#94A3B8'
        },
        cyber: {
          cyan: '#00F0FF',
          blue: '#3B82F6',
          purple: '#A855F7',
          green: '#00E676',
          yellow: '#FFD700',
          orange: '#FF7B00',
          red: '#FF2E63',
        },
      },
      boxShadow: {
        'glow-cyan': '0 0 20px -3px rgba(0, 240, 255, 0.35)',
        'glow-red': '0 0 25px -4px rgba(255, 46, 99, 0.5)',
        'glow-green': '0 0 20px -3px rgba(0, 230, 118, 0.35)',
        'glow-orange': '0 0 20px -3px rgba(255, 123, 0, 0.4)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      backgroundImage: {
        'cyber-gradient': 'linear-gradient(135deg, #0B0F19 0%, #131A29 50%, #1A2338 100%)',
        'card-gradient': 'linear-gradient(145deg, rgba(26, 35, 56, 0.8) 0%, rgba(19, 26, 41, 0.9) 100%)',
        'cyan-purple-gradient': 'linear-gradient(to right, #00F0FF, #A855F7)',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.8', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.02)' },
        },
        radarScan: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'radar': 'radarScan 8s linear infinite',
      }
    },
  },
  plugins: [],
}
