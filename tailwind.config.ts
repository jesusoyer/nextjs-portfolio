import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      colors: {
        // NEW: black + burnt orange (use these going forward)
        night: '#3A3430',     // page background
        surface: {
          DEFAULT: '#463F39', // cards, panels
          light: '#524A43',   // raised / hover
        },
        line: '#6A6058',      // borders, dividers
        fg: '#F5EFE6',        // main text
        muted: '#D2C9BE',     // captions, dates, blurbs
        accent: {
          DEFAULT: '#F08A24', // burnt orange: buttons, links, highlights
          dark: '#D96A1B',    // hover / pressed
        },

        // OLD names, REMAPPED so every existing page flips to the new look
        // without editing it. Replace with the names above over time, then delete.
        cream: '#F5EFE6',
        ink: '#0F0E0D',
        burgundy: {
          DEFAULT: '#3A3430', // was burgundy backgrounds -> warm charcoal
          light: '#F08A24',   // was hover/accent -> burnt orange
        },
        palette1: '#ff6600',
        palette2: '#000000',
        palette3: '#ff6e00',
        palette4: '#000000',
        palette5: '#ffffff',
        palette6: '#ff6600',
      },
    },
  },
  plugins: [],
}
export default config