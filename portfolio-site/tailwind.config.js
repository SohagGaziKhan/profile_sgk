/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'rgb(var(--color-ink) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        panel: 'rgb(var(--color-panel) / <alpha-value>)',
        line: 'rgb(var(--color-line) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        ember: 'rgb(var(--color-ember) / <alpha-value>)',
        flame: 'rgb(var(--color-flame) / <alpha-value>)',
        navbar: 'rgb(var(--color-navbar) / <alpha-value>)',
        footer: 'rgb(var(--color-footer) / <alpha-value>)',
        white: 'rgb(var(--color-text) / <alpha-value>)',
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'Impact', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 42px rgb(var(--color-ember) / .22)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0) rotate(-3deg)' },
          '50%': { transform: 'translateY(-16px) rotate(3deg)' },
        },
        rise: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        rise: 'rise .6s ease-out both',
      },
    },
  },
  plugins: [],
};
