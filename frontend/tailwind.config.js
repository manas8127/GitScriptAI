/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // --- Backgrounds ---
        'bg':           '#FFFFFF',
        'bg-secondary': '#F8F8F8',
        'bg-tertiary':  '#F2F2F2',

        // --- Borders (prefixed to avoid colliding with Tailwind's built-in `border` utilities) ---
        'border-default': '#E8E8E8',
        'border-strong':  '#D0D0D0',

        // --- Accent: Cinematic Red ---
        'accent':       '#C41230',
        'accent-light': '#FDEAEC',
        'accent-hover': '#A50F28',

        // --- Text ---
        'text-primary':   '#0A0A0A',
        'text-secondary': '#555555',
        'text-muted':     '#999999',

        // --- Semantic ---
        'success': '#1A5C38',
        'warning': '#92400E',
      },

      fontFamily: {
        display:    ['"Playfair Display"', 'Georgia', 'serif'],
        ui:         ['Inter', 'system-ui', 'sans-serif'],
        screenplay: ['"Courier Prime"', '"Courier New"', 'Courier', 'monospace'],
        mono:       ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },

      boxShadow: {
        card: '0 2px 8px rgba(0, 0, 0, 0.04)',
      },

      borderRadius: {
        card: '8px',
      },

      spacing: {
        section: '24px',
        component: '16px',
      },
    },
  },
  plugins: [],
}
