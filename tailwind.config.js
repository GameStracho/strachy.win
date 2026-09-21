/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{astro,html,md,mdx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: {
            primary: 'var(--bg-primary)',
            secondary: 'var(--bg-secondary)',
            ternary: 'var(--bg-ternary)',
            accent: 'var(--bg-accent)',
            'accent-hover': 'var(--bg-accent-hover)',
          },
          border: {
            primary: 'var(--border-primary)',
            accent: 'var(--border-accent)',
            'accent-hover': 'var(--border-accent-hover)',
          },
          text: {
            primary: 'var(--text-primary)',
            secondary: 'var(--text-secondary)',
            ternary: 'var(--text-ternary)',
            accent: 'var(--text-accent)',
            'accent-hover': 'var(--text-accent-hover)',
          }
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography')
  ],
}
