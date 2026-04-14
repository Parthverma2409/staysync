import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Heirloom Edition (Teal + Gold) — matches staysync-teal HTML files
        primary: '#0D2B2B',
        'primary-container': '#132828',
        'primary-fixed': '#D4EDE4',
        'primary-fixed-dim': '#A8CFC4',
        'on-primary': '#FAF7F2',
        'on-primary-container': '#7D5700',
        secondary: '#7D5700',
        'secondary-container': '#D4C7B0',
        'secondary-fixed': '#D4C7B0',
        'secondary-fixed-dim': '#C4AD8A',
        'on-secondary': '#FAF7F2',
        background: '#FAF7F2',
        surface: '#FAF7F2',
        'surface-container-lowest': '#FFFFFF',
        'surface-container-low': '#FDFBF7',
        'surface-container': '#F2EDE4',
        'surface-container-high': '#EBE8E2',
        'surface-variant': '#EDE8DF',
        'outline-variant': '#D1C7B7',
        outline: '#9E9585',
        'on-surface': '#1C1C16',
        'on-surface-variant': '#4D4739',
        error: '#ba1a1a',
        'error-container': '#ffdad6',
        'on-error': '#ffffff',
        gold: '#7D5700',
        'gold-muted': '#B8965A',
        teal: '#0D2B2B',
        'teal-dark': '#132828',
      },
      fontFamily: {
        headline: ['Barlow Condensed', 'sans-serif'],
        body: ['Jost', 'sans-serif'],
        label: ['Space Mono', 'monospace'],
        display: ['Playfair Display', 'serif'],
        sans: ['Jost', 'sans-serif'],
      },
      animation: {
        'beacon-pulse': 'beaconPulse 2s infinite',
        'sos-pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.2s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
      },
      keyframes: {
        beaconPulse: {
          '0%': { boxShadow: '0 0 0 0 rgba(125, 87, 0, 0.7)' },
          '70%': { boxShadow: '0 0 0 10px rgba(125, 87, 0, 0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(125, 87, 0, 0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateY(-8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

export default config
