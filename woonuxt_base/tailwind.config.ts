import type { Config } from 'tailwindcss';

// Ensure primary color is always defined
const primaryColor = process.env.PRIMARY_COLOR || '#c40653';

export default <Partial<Config>>{
  content: [
    './app/components/**/*.{js,vue,ts}',
    './app/layouts/**/*.vue',
    './app/pages/**/*.vue',
    './app/plugins/**/*.{js,ts}',
    './app/nuxt.config.{js,ts}',
    './app/app.vue'
  ],
  safelist: [
    'text-primary',
    'hover:text-primary',
    'bg-primary',
    'border-primary'
  ],
  theme: {
    container: {
      center: true,
      padding: '1rem',
    },
    extend: {
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
        'lg-headline': ['LG EI Headline', 'sans-serif'],
        'lg-text': ['LG EI Text', 'sans-serif'],
        sans: ['LG EI Text', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      typography: {
        DEFAULT: {
          css: {
            'h1, h2, h3, h4, h5, h6': {
              fontFamily: 'LG EI Headline, sans-serif',
            },
            'p, span, div, a, button, input, textarea, select, label': {
              fontFamily: 'LG EI Text, sans-serif',
            },
          },
        },
      },
      colors: {
        primary: {
          light: '#d4266a',
          DEFAULT: primaryColor,
          dark: '#9b2a46',
        },
        accent: {
          light: '#d4266a',
          DEFAULT: '#c40653',
          dark: '#9b2a46',
        },
      },
      aspectRatio: {
        '9/8': '1 / 1.125',
      },
      screens: {
        'lg': '1300px',
        'xl': '1600px',
        '2xl': '1400px',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
