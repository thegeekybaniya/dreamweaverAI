import { defineConfig, presetUno, presetIcons, transformerDirectives } from 'unocss';

const BASE_COLORS = {
  white: '#FFFFFF',
  gray: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#E5E5E5',
    300: '#D4D4D4',
    400: '#A3A3A3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
    950: '#0A0A0A',
  },
  accent: {
    50: '#F8F5FF',
    100: '#F0EBFF',
    200: '#E1D6FF',
    300: '#CEBEFF',
    400: '#B69EFF',
    500: '#9C7DFF',
    600: '#8A5FFF',
    700: '#7645E8',
    800: '#6234BB',
    900: '#502D93',
    950: '#2D1959',
  },
  green: {
    50: '#F0FDF4',
    100: '#DCFCE7',
    200: '#BBF7D0',
    300: '#86EFAC',
    400: '#4ADE80',
    500: '#22C55E',
    600: '#16A34A',
    700: '#15803D',
    800: '#166534',
    900: '#14532D',
    950: '#052E16',
  },
  red: {
    50: '#FEF2F2',
    100: '#FEE2E2',
    200: '#FECACA',
    300: '#FCA5A5',
    400: '#F87171',
    500: '#EF4444',
    600: '#DC2626',
    700: '#B91C1C',
    800: '#991B1B',
    900: '#7F1D1D',
    950: '#450A0A',
  },
};

export default defineConfig({
  shortcuts: {
    'dreamweaver-ease-cubic-bezier': 'ease-[cubic-bezier(0.4,0,0.2,1)]',
    'transition-theme': 'transition-[background-color,border-color,color] duration-150 dreamweaver-ease-cubic-bezier',
    'max-w-chat': 'max-w-[var(--chat-max-width)]',
  },
  rules: [
    ['b', {}], // Override any 'b' conflicts
  ],
  theme: {
    colors: {
      ...BASE_COLORS,
      dreamweaver: {
        elements: {
          borderColor: 'var(--dreamweaver-elements-borderColor)',
          borderColorActive: 'var(--dreamweaver-elements-borderColorActive)',
          background: {
            depth: {
              1: 'var(--dreamweaver-elements-bg-depth-1)',
              2: 'var(--dreamweaver-elements-bg-depth-2)',
              3: 'var(--dreamweaver-elements-bg-depth-3)',
              4: 'var(--dreamweaver-elements-bg-depth-4)',
            },
          },
          textPrimary: 'var(--dreamweaver-elements-textPrimary)',
          textSecondary: 'var(--dreamweaver-elements-textSecondary)',
          textTertiary: 'var(--dreamweaver-elements-textTertiary)',
          button: {
            primary: {
              background: 'var(--dreamweaver-elements-button-primary-background)',
              backgroundHover: 'var(--dreamweaver-elements-button-primary-backgroundHover)',
              text: 'var(--dreamweaver-elements-button-primary-text)',
            },
            secondary: {
              background: 'var(--dreamweaver-elements-button-secondary-background)',
              backgroundHover: 'var(--dreamweaver-elements-button-secondary-backgroundHover)',
              text: 'var(--dreamweaver-elements-button-secondary-text)',
            },
          },
          workbench: {
            background: 'var(--dreamweaver-elements-workbench-background)',
          },
          preview: {
            background: 'var(--dreamweaver-elements-preview-background)',
          },
        },
      },
    },
  },
  transformers: [transformerDirectives()],
  presets: [
    presetUno({
      dark: {
        light: '[data-theme="light"]',
        dark: '[data-theme="dark"]',
      },
    }),
    presetIcons({
      warn: true,
      unit: 'em',
    }),
  ],
});
