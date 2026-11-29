/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        ledger: {
          paper: '#F4F5F7',
          well: '#ECEEF2',
          rule: '#D4D8E0',
          sheet: '#FFFFFF',
        },
        port: {
          ink: '#0F1E33',
          slate: '#4B586B',
          muted: '#6C788A',
          cobalt: '#174EA6',
          cobaltHover: '#123E85',
        },
      },
    },
  },
  plugins: [],
}
