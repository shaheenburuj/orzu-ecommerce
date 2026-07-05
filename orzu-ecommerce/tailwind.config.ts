import type { Config } from 'tailwindcss';
import colors from 'tailwindcss/colors';
import { tokens } from './lib/design-tokens';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        accent:  colors[tokens.colors.accent],
        neutral: colors[tokens.colors.neutral],
        success: colors[tokens.colors.success],
        warning: colors[tokens.colors.warning],
        danger:  colors[tokens.colors.danger],
        info:    colors[tokens.colors.info],
      },
      fontFamily: {
        sans:    tokens.fonts.sans.split(',').map((s) => s.trim()),
        display: tokens.fonts.display.split(',').map((s) => s.trim()),
        mono:    tokens.fonts.mono.split(',').map((s) => s.trim()),
      },
      boxShadow: {
        'soft':     '0 1px 2px 0 rgb(0 0 0 / 0.04), 0 1px 3px 0 rgb(0 0 0 / 0.06)',
        'elevated': '0 10px 25px -5px rgb(0 0 0 / 0.08), 0 8px 10px -6px rgb(0 0 0 / 0.06)',
        'floating': '0 25px 50px -12px rgb(0 0 0 / 0.18)',
        'glow':     '0 0 0 1px rgb(255 255 255 / 0.05), 0 8px 32px -8px var(--accent-glow, rgb(244 63 94 / 0.35))',
        'ring-accent': '0 0 0 2px var(--accent-ring, rgb(244 63 94 / 0.4))',
      },
      backgroundImage: {
        'hero-mesh':    'radial-gradient(at 20% 0%, var(--mesh-1, rgb(244 63 94 / 0.25)) 0px, transparent 50%), radial-gradient(at 80% 100%, var(--mesh-2, rgb(168 85 247 / 0.18)) 0px, transparent 50%)',
        'accent-grad':  'linear-gradient(135deg, var(--accent-from, #e11d48) 0%, var(--accent-to, #be123c) 100%)',
        'shimmer':      'linear-gradient(90deg, transparent 0%, rgb(255 255 255 / 0.06) 50%, transparent 100%)',
      },
      keyframes: {
        'fade-in':        { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'fade-in-up':     { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'scale-in':       { '0%': { opacity: '0', transform: 'scale(0.96)' },     '100%': { opacity: '1', transform: 'scale(1)' } },
        'slide-in-right': { '0%': { transform: 'translateX(100%)' }, '100%': { transform: 'translateX(0)' } },
        'slide-in-down':  { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(0)' } },
        'shimmer':        { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        'pulse-glow':     { '0%, 100%': { boxShadow: '0 0 0 0 var(--accent-pulse, rgb(244 63 94 / 0.4))' }, '50%': { boxShadow: '0 0 0 8px transparent' } },
      },
      animation: {
        'fade-in':        'fade-in 200ms ease-out',
        'fade-in-up':     'fade-in-up 240ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        'scale-in':       'scale-in 180ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        'slide-in-right': 'slide-in-right 240ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        'slide-in-down':  'slide-in-down 240ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        'shimmer':        'shimmer 1.6s linear infinite',
        'pulse-glow':     'pulse-glow 2s ease-in-out infinite',
      },
      backdropBlur: { 'glass': '12px' },
      transitionDuration: { DEFAULT: tokens.motion.duration },
      transitionTimingFunction: { DEFAULT: tokens.motion.easing, 'spring': 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
      letterSpacing: { 'tightest': '-0.04em' },
    },
  },
  plugins: [],
};
export default config;
