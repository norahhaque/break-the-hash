/** @type {import('tailwindcss').Config} */
// Palette sampled from the "Break the Hash" presentation slides:
// royal blue background, sage green, mustard yellow, dark teal, sky blue, pink, lilac, white, black outlines.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        royal: { DEFAULT: '#1D21B5', dark: '#141893', light: '#3D43D0' },
        sage: { DEFAULT: '#7DB7A2', light: '#A9D2C3', dark: '#5A957F' },
        mustard: { DEFAULT: '#F6CE7F', light: '#FBE6BC', dark: '#E0AE4C' },
        teal: { DEFAULT: '#276076' },
        sky: { DEFAULT: '#C2E1FC', light: '#E4F1FE' },
        pink: { DEFAULT: '#F6B9D7', light: '#FBDDEC' },
        lilac: { DEFAULT: '#857ACA' },
        // The older names are kept so every screen picks up the new palette.
        lav: { 50: '#F1F7FE', 100: '#E4F1FE', 200: '#C2E1FC', 300: '#9CC8F5', 500: '#3D43D0', 700: '#1D21B5', 900: '#141893' },
        mint: { 100: '#E3F1EB', 200: '#C3E0D4', 300: '#A9D2C3', 600: '#5A957F', 800: '#2E6652' },
        peach: { 100: '#FCE6F1', 200: '#F9D0E4', 300: '#F6B9D7', 600: '#C2477F', 800: '#8E2A5A' },
        butter: { 100: '#FDF3DF', 200: '#FBE6BC', 300: '#F6CE7F', 700: '#8A6414' },
        ink: '#111233',
      },
      fontFamily: {
        // Big outlined titles (the slides use Funtastic; Titan One is the closest free match).
        title: ['"Titan One"', 'Jua', 'system-ui', 'sans-serif'],
        // Spaced-out uppercase labels and button text ("GAME PRESENTATION", "NEXT").
        label: ['Lexend', 'system-ui', 'sans-serif'],
        // Body and small headings: Jua, the same font as the slides.
        display: ['Jua', 'system-ui', 'sans-serif'],
        body: ['Jua', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        chunky: '0 4px 0 0 #111233',
        soft: '0 10px 30px -10px rgba(17,18,51,0.35)',
      },
    },
  },
  plugins: [],
}
