/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  safelist: [
    'animate-home-streak-flicker',
    'animate-home-streak-glow',
    'animate-home-streak-num',
    'animate-home-dots-spin',
    'animate-home-dots-ring',
    'animate-home-dots-line',
    'animate-home-dot-orbit',
    'animate-home-dot-pulse',
    'animate-home-orb-texture',
    'animate-home-orb-hue',
    'animate-home-orb-flow',
    'animate-home-orb-glow',
    'animate-home-orb-sheen',
    'animate-shop-spin',
    'animate-ri-lead-rise',
  ],
  theme: {
    extend: {
      fontFamily:{
        sans: ['Prodigy Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      animation: {
        'home-streak-flicker': 'home-streak-flicker 2.35s ease-in-out infinite',
        'home-streak-glow': 'home-streak-glow 2.2s ease-in-out infinite',
        'home-streak-num': 'home-streak-num 2.35s ease-in-out infinite',
        'home-dots-spin': 'home-dots-spin 28s linear infinite',
        'home-dots-ring': 'home-dots-ring 4.8s cubic-bezier(0.22, 1, 0.36, 1) infinite',
        'home-dots-line': 'home-dots-line 3.6s ease-in-out infinite',
        'home-dot-orbit': 'home-dot-orbit var(--dur, 7s) ease-in-out var(--delay, 0s) infinite',
        'home-dot-pulse': 'home-dot-pulse var(--pulse, 2.4s) ease-in-out var(--delay, 0s) infinite',
        'home-orb-texture': 'home-orb-texture 18s ease-in-out infinite',
        'home-orb-hue': 'home-orb-hue 16s linear infinite',
        'home-orb-flow': 'home-orb-flow 14s ease-in-out infinite',
        'home-orb-glow': 'home-orb-glow 11s ease-in-out infinite',
        'home-orb-sheen': 'home-orb-sheen 7.5s ease-in-out infinite',
        'shop-spin': 'shop-spin 0.7s linear infinite',
        'ri-lead-rise': 'ri-lead-rise 0.28s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
      keyframes: {
        'sf-rise': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'sf-fade': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'sf-pop': {
          from: { opacity: '0', transform: 'translateY(10px) scale(.98)' },
          to: { opacity: '1', transform: 'none' },
        },
        'sf-sheet': {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'gold-fade': {
          from: { opacity: '0' },
        },
        'gold-rise': {
          from: { transform: 'translateY(100%)' },
        },
        'ri-auth-rise': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'ri-auth-logo-in': {
          from: { opacity: '0', transform: 'translateY(8px) scale(0.96)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'ri-auth-glow': {
          from: { opacity: '0.5', transform: 'translate3d(0, 0, 0) scale(1)' },
          to: { opacity: '0.95', transform: 'translate3d(-5%, -4%, 0) scale(1.1)' },
        },
        'ri-auth-glow-alt': {
          from: { opacity: '0.28', transform: 'translate3d(0, 0, 0) scale(1)' },
          to: { opacity: '0.55', transform: 'translate3d(6%, 5%, 0) scale(1.12)' },
        },
        'home-streak-flicker': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) rotate(0deg) scale(1, 1)' },
          '18%': { transform: 'translate3d(-1px, -3px, 0) rotate(-2.4deg) scale(1.045, 1.08)' },
          '42%': { transform: 'translate3d(1px, 1px, 0) rotate(1.8deg) scale(0.97, 1.02)' },
          '68%': { transform: 'translate3d(-1px, -4px, 0) rotate(-1.1deg) scale(1.06, 1.04)' },
          '84%': { transform: 'translate3d(1px, -1px, 0) rotate(1.4deg) scale(1.02, 1.06)' },
        },
        'home-streak-glow': {
          '0%, 100%': { opacity: '0.4', transform: 'scale(0.88)' },
          '50%': { opacity: '0.95', transform: 'scale(1.18)' },
        },
        'home-streak-num': {
          '0%, 100%': { transform: 'translate(-50%, -50%) scale(1)' },
          '50%': { transform: 'translate(-50%, -50%) scale(1.07)' },
        },
        'home-dots-spin': {
          '0%': { transform: 'rotate(0deg)' },
          '50%': { transform: 'rotate(180deg) scale(1.04)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'home-dots-ring': {
          '0%': { transform: 'scale(0.52)', opacity: '0.45' },
          '100%': { transform: 'scale(1.38)', opacity: '0' },
        },
        'home-dots-line': {
          '0%, 100%': { opacity: '0.08' },
          '50%': { opacity: '0.32' },
        },
        'home-dot-orbit': {
          '0%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '18%': { transform: 'translate3d(var(--ox), var(--oy)) scale(1.42)' },
          '36%': { transform: 'translate3d(calc(var(--ox) * -0.55), calc(var(--oy) * 1.15)) scale(0.72)' },
          '58%': { transform: 'translate3d(calc(var(--ox) * -1.2), calc(var(--oy) * -0.4)) scale(1.28)' },
          '78%': { transform: 'translate3d(calc(var(--ox) * 0.7), calc(var(--oy) * -1.05)) scale(0.88)' },
          '100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
        },
        'home-dot-pulse': {
          '0%, 100%': { opacity: '0.42', boxShadow: '0 0 0 0 rgba(32, 53, 91, 0)' },
          '50%': { opacity: '1', boxShadow: '0 0 22px 4px rgba(51, 119, 196, 0.28)' },
        },
        'home-orb-texture': {
          '0%, 100%': { transform: 'scale(1.04) translate3d(0, 0, 0)' },
          '50%': { transform: 'scale(1.18) translate3d(-4%, 3%, 0)' },
        },
        'home-orb-hue': {
          '0%': { filter: 'hue-rotate(0deg) saturate(1.05)', transform: 'scale(1.08) rotate(0deg)' },
          '50%': { filter: 'hue-rotate(28deg) saturate(1.2)', transform: 'scale(1.2) rotate(10deg)' },
          '100%': { filter: 'hue-rotate(0deg) saturate(1.05)', transform: 'scale(1.08) rotate(0deg)' },
        },
        'home-orb-flow': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
          '33%': { transform: 'translate3d(12%, -10%, 0) rotate(16deg)' },
          '66%': { transform: 'translate3d(-14%, -8%, 0) rotate(-12deg)' },
        },
        'home-orb-glow': {
          '0%, 100%': { transform: 'translate3d(-6%, 4%, 0) scale(1)', opacity: '0.55' },
          '50%': { transform: 'translate3d(8%, -6%, 0) scale(1.18)', opacity: '0.9' },
        },
        'home-orb-sheen': {
          '0%': { transform: 'translateX(-35%) rotate(8deg)', opacity: '0.15' },
          '45%': { opacity: '0.7' },
          '100%': { transform: 'translateX(35%) rotate(8deg)', opacity: '0.15' },
        },
        'shop-spin': {
          to: { transform: 'rotate(360deg)' },
        },
        'ri-lead-rise': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'sf-jump-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'none' },
        },
      },
    },
  },
  plugins: [],
}
