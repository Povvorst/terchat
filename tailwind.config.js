/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        base: {
          950: '#0B0F19',
          900: '#0E1320',
          800: '#131A2A',
          700: '#1B2436',
        },
        cyan: {
          400: '#22D3EE',
          500: '#06B6D4',
        },
        emerald: {
          400: '#34D399',
          500: '#10B981',
        },
        violet: {
          400: '#A78BFA',
          500: '#8B5CF6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 24px -4px rgba(34,211,238,0.45)',
        'glow-emerald': '0 0 24px -4px rgba(52,211,153,0.45)',
        'glow-violet': '0 0 24px -4px rgba(167,139,250,0.45)',
        glass: '0 8px 32px 0 rgba(0,0,0,0.35)',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'fade-in-up': 'fadeInUp .4s cubic-bezier(0.16,1,0.3,1)',
        'pulse-soft': 'pulseSoft 2.4s ease-in-out infinite',
        'ping-slow': 'pingSlow 2.2s cubic-bezier(0,0,0.2,1) infinite',
        'flow-right': 'flowRight 1.8s linear infinite',
        'spin-slow': 'spin 1.4s linear infinite',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: 0, transform: 'translateY(10px) scale(0.98)' },
          '100%': { opacity: 1, transform: 'translateY(0) scale(1)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.55 },
        },
        pingSlow: {
          '0%': { transform: 'scale(1)', opacity: 0.6 },
          '75%, 100%': { transform: 'scale(2.2)', opacity: 0 },
        },
        flowRight: {
          '0%': { strokeDashoffset: 24 },
          '100%': { strokeDashoffset: 0 },
        },
      },
    },
  },
  plugins: [],
}
