import { Platform } from 'react-native';

export const colors = {
  obsidian: '#090A0D',
  surface: '#111216',
  surfaceRaised: '#18191E',
  champagne: '#D7C3A0',
  champagneSoft: '#A89472',
  silver: '#B3B5BC',
  text: '#F7F3EA',
  textMuted: '#8F929A',
  line: '#27282D',
  lineSoft: '#D7C3A01C',
  white: '#FFFFFF',
  success: '#AFC2A6',
};

export const premiumShadow = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 14 },
  shadowOpacity: 0.28,
  shadowRadius: 24,
  elevation: 7,
};

export const fonts = {
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
  sans: Platform.select({ ios: 'Avenir Next', android: 'sans-serif', default: 'sans-serif' }),
  sansMedium: Platform.select({
    ios: 'Avenir Next Medium',
    android: 'sans-serif-medium',
    default: 'sans-serif',
  }),
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};
