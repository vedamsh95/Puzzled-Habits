/**
 * Shared color constants for use in both Tailwind config and inline styles.
 * 
 * USAGE:
 *   In components (inline styles/props):
 *     import { COLORS } from '@/constants/colors';
 *     <Icon color={COLORS.pop.cyan} />
 *
 *   In tailwind.config.js, these same hex values are mirrored.
 */

export const COLORS = {
    background: '#0a0a1e',
    surface: {
        DEFAULT: '#16162a',
        glass: 'rgba(255, 255, 255, 0.05)',
    },
    dream: {
        dark: '#0f0c29',
        base: '#302b63',
        light: '#24243e',
        overlay: 'rgba(48, 43, 99, 0.8)',
    },
    pop: {
        pink: '#ff2a6d',
        cyan: '#05d9e8',
        purple: '#d236f9',
        yellow: '#f9f871',
        rose: '#ff8fab',
        indigo: '#3c18ff',
        magenta: '#ff00cc',  // Used for debug/accent interactions
    },
    accent: {
        lavender: '#d1d1e9',
        mint: '#98f5e1',
    },
    status: {
        success: '#4ade80',
        danger: '#ff3333',
    }
} as const;
