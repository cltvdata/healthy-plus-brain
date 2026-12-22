/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './legacy-home.html',
    './js/**/*.js',
    './App.tsx',
    './index.tsx',
    './types.ts',
    './components/**/*.{js,jsx,ts,tsx}',
    './services/**/*.{js,ts}',
  ],
  theme: {
    extend: {
      colors: {
        // Legacy (páginas estáticas)
        primary: '#ff8a00',
        neon: '#00d1ff',
        dark: '#0a0a0a',
        // PALETA SPA (regla 60-30-10 · spec §3)
        'bio-orange': '#ff8a00',
        'bio-green': '#13ec5b',
        'bio-purple': '#b537f2',
        'neuro-blue': '#00d1ff',
        'glass-noir': '#121212',
      },
      fontFamily: {
        sans: ['Outfit', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
