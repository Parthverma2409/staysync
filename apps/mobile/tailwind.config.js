/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Heirloom Edition (Teal + Gold) — matches web dashboard palette
        primary: '#0D2B2B',
        'primary-container': '#132828',
        'primary-fixed': '#D4EDE4',
        'on-primary': '#FAF7F2',
        'on-primary-container': '#7D5700',
        secondary: '#7D5700',
        'secondary-container': '#D4C7B0',
        'on-secondary': '#FAF7F2',
        background: '#FAF7F2',
        surface: '#FAF7F2',
        'surface-container': '#F2EDE4',
        'surface-variant': '#EDE8DF',
        'outline-variant': '#D1C7B7',
        'on-surface': '#1C1C16',
        'on-surface-variant': '#4D4739',
        error: '#ba1a1a',
        'error-container': '#ffdad6',
        gold: '#7D5700',
        'gold-muted': '#B8965A',
      },
      fontFamily: {
        headline: ['BarlowCondensed_800ExtraBold_Italic'],
        body: ['Jost_400Regular'],
        'body-medium': ['Jost_500Medium'],
        label: ['SpaceMono_400Regular'],
      },
    },
  },
  plugins: [],
}
