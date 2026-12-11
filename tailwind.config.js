/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        lav: { 50: '#f6f3ff', 100: '#ede7ff', 200: '#ddd2ff', 300: '#c4b3fb', 500: '#8b6cf0', 700: '#5b3fc4', 900: '#2e1f66' },
        mint: { 100: '#dcf8ee', 200: '#b9f0dc', 300: '#8ee3c3', 600: '#1f9e74', 800: '#126148' },
        peach: { 100: '#ffe9df', 200: '#ffd3bf', 300: '#ffb898', 600: '#e0612c', 800: '#94380f' },
        butter: { 100: '#fff7d6', 200: '#ffefad', 300: '#ffe27a', 700: '#8a6a00' },
        ink: '#2b2540',
      },
      fontFamily: {
        display: ['Fredoka', 'Nunito', 'system-ui', 'sans-serif'],
        body: ['Nunito', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        chunky: '0 5px 0 0 rgba(43,37,64,0.18)',
        soft: '0 10px 30px -10px rgba(91,63,196,0.25)',
      },
    },
  },
  plugins: [],
}
