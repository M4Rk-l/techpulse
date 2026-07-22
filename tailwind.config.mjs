/** @type {import('tailwindcss').Config} */
export default {
  // lib/ is included too: lib/categoryStyles.js holds literal Tailwind
  // class-name strings (e.g. "bg-cat-ai") that components reference
  // dynamically, so the scanner needs to see that file's source text.
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}', './lib/**/*.js'],
  theme: {
    extend: {
      colors: {
        // Base surfaces: a cool graphite-blue near-black, layered in steps
        // rather than a single flat gray-900, so cards/bars sit visibly
        // "above" the page.
        base: '#0B0D12',
        surface1: '#12151C', // top bar / sidebar
        surface2: '#181C25', // article cards
        surface3: '#1F2430', // hover / elevated state
        line: '#262B36', // hairline borders

        ink: {
          primary: '#ECEEF3',
          secondary: '#93A0B4',
          muted: '#5C6577',
        },

        // Brand accent — a warm signal-amber, used for the logo mark,
        // active filters, focus rings and primary buttons.
        pulse: {
          DEFAULT: '#F5B942',
          soft: '#3A2E17',
        },

        // Category accents double as a functional legend: every card
        // shows a dot in its category color, matched in the sidebar
        // and in the "pulse strip" signature element.
        cat: {
          ai: '#A78BFA',
          programming: '#38BDF8',
          security: '#FB7185',
          gamedev: '#34D399',
        },
      },
      fontFamily: {
        // Deliberate system-font pairing instead of a loaded webfont:
        // no external network call at build/runtime, zero layout shift.
        sans: [
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
        // Utility face for metadata: timestamps, popularity counts,
        // source tags — gives them a "data readout" feel.
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Consolas',
          'Liberation Mono',
          'monospace',
        ],
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(255,255,255,0.03) inset',
      },
    },
  },
  plugins: [],
};
