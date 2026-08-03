/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#121212',
          surface: '#1a1a1a',
          surface2: '#212121',
          border: '#2c2c2c',
        },
        safelight: {
          DEFAULT: '#ff5a36',
          dim: '#c9451f',
          glow: '#ff8a5c',
        },
        paper: '#efe9dd',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(255, 90, 54, 0.25)',
      },
      keyframes: {
        pulseIn: {
          '0%': { opacity: 0, transform: 'translateY(-6px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        popIn: {
          '0%': { transform: 'scale(0.6)', opacity: 0 },
          '60%': { transform: 'scale(1.15)', opacity: 1 },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        pulseIn: 'pulseIn 0.35s ease-out',
        popIn: 'popIn 0.3s ease-out',
      },
    },
  },
  plugins: [],
};
