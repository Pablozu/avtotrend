import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        app: {
          bg: '#141414',
          surface: '#1C1C1E',
          hover: '#252527'
        },
        tg: {
          bg: 'rgb(var(--tg-bg) / <alpha-value>)',
          text: 'rgb(var(--tg-text) / <alpha-value>)',
          hint: 'rgb(var(--tg-hint) / <alpha-value>)',
          link: 'rgb(var(--tg-link) / <alpha-value>)',
          button: 'rgb(var(--tg-button) / <alpha-value>)',
          buttonText: 'rgb(var(--tg-button-text) / <alpha-value>)',
          secondaryBg: 'rgb(var(--tg-secondary-bg) / <alpha-value>)'
        }
      },
      borderRadius: {
        card: '1.25rem'
      },
      spacing: {
        'safe-b': 'max(0.625rem, env(safe-area-inset-bottom))'
      },
      boxShadow: {
        marketplace: '0 4px 24px rgba(0, 0, 0, 0.35)'
      }
    }
  },
  plugins: []
} satisfies Config;
