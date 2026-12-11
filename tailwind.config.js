/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        obsidian: '#07080d',
        void: '#0b0d16',
        surface: '#121521',
        elevated: '#181c2c',
        neonViolet: '#8b5cf6',
        neonPurple: '#a855f7',
        neonBlue: '#3b82f6',
        neonCyan: '#38bdf8',
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Outfit"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        neon: '0 0 25px rgba(139, 92, 246, 0.35), 0 0 60px rgba(59, 130, 246, 0.15)',
        'neon-sm': '0 0 14px rgba(139, 92, 246, 0.35)',
        card: '0 12px 32px -12px rgba(0, 0, 0, 0.75)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.65' },
          '50%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'fade-in-up': 'fadeInUp 0.45s ease-out forwards',
      },
    },
  },
  plugins: [],
};
