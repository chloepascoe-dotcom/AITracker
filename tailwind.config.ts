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
        'sg-teal': '#2d9a9a',
        'sg-teal-light': '#3dbdb8',
        'sg-orange': '#e86f34',
        'sg-orange-light': '#ff9966',
        'sg-dark': '#1a1a1a',
      },
    },
  },
  plugins: [],
}
export default config
