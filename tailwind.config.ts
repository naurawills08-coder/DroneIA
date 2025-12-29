import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'main': '#51b054',
        'second': '#ae563f',
        'black': '#101113',
        'gray': '#1d1f25',
        'white': '#e4e1d5',
      },
      fontFamily: {
        'merriweather': ['Merriweather', 'serif'],
        'nunito': ['Nunito Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config

