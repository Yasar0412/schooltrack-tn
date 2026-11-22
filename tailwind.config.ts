import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#6d3ff2', light: '#efe9ff' },
        ink: '#1d1b3a', muted: '#7b7a93', line: '#e6e3f3',
        ok: '#1fa05a', info: '#2f6bff', warn: '#f08a1c', danger: '#e5484d',
      },
      maxWidth: { frame: '420px' },
    },
  },
  plugins: [],
};
export default config;
