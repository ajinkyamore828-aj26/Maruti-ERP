/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        erp: {
          sidebar: '#181B1F',        // Matte dark charcoal
          sidebarHover: '#23272D',   // Dark charcoal hover
          sidebarActive: '#2A2E35',  // Active menu item
          sidebarBorder: '#24282F',  // Dark subtle divider
          primary: '#181B1F',        // Matte charcoal primary buttons & accents
          primaryHover: '#2C3138',   // Primary hover
          bg: '#F8F8F7',             // Warm industrial off-white workspace
          surface: '#FFFFFF',        // White cards
          surfaceAlt: '#FAFAF9',     // Slightly warm surface for headers/wells
          border: '#E5E5E3',         // Thin subtle border
          borderSubtle: '#EEEEEC',   // Ultra subtle divider
          textMain: '#141619',       // Deep neutral black for headings/high-contrast
          textBody: '#2E3135',       // Body text
          textMuted: '#686B70',      // Muted labels & captions
          textLight: '#94969A',      // Placeholder / disabled text
          accent: '#2A2E35',
          olive: '#2D5A27',          // Restrained olive green for positive/running
          oliveBg: '#EDF5ED',
          oliveBorder: '#D0E2CE',
          amber: '#8C5E14',          // Restrained warm ochre for warning/maintenance
          amberBg: '#FFF7E8',
          amberBorder: '#F6E3B8',
          rust: '#9E3624',           // Restrained rust/brick red for error/breakdown
          rustBg: '#FDF0ED',
          rustBorder: '#F4CCC4',
          slate: '#334155',          // Restrained steel slate for info/in-progress
          slateBg: '#F1F5F9',
          slateBorder: '#CBD5E1',
        },
        brand: {
          red: '#D71920',
          redHover: '#B9141A',
          redLight: '#FEF2F2',
          redBorder: '#FECACA',
          blue: '#0B356D',
          blueHover: '#072144',
          blueLight: '#EFF6FF',
          blueBorder: '#BFDBFE',
          navy: '#0A2540',
          navyDark: '#061727',
          charcoal: '#0F172A',
          bgGrey: '#F8FAFC',
          textGrey: '#475569',
          textDark: '#0F172A',
          borderGrey: '#E2E8F0',
          borderLight: '#F1F5F9',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
