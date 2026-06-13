import { Platform } from 'react-native';

const primaryColor = '#FF4B5A'; // Crimson Coral
const secondaryColor = '#FFA21A'; // Sunset Amber

const lightThemeConfig = {
  text: '#1E293B', // Slate Ink
  textSecondary: '#64748B', // Cool Slate
  background: '#F8FAFC', // Milk Soft
  card: '#FFFFFF', // Pure White
  border: '#E2E8F0',
  primary: primaryColor,
  secondary: secondaryColor,
  success: '#10B981',
  warning: '#F59E0B',
  tint: primaryColor,
  icon: '#64748B',
  tabIconDefault: '#94A3B8',
  tabIconSelected: primaryColor,
};

export const Colors = {
  // Both modes share the same Light Theme colors to enforce app-wide light mode
  light: lightThemeConfig,
  dark: lightThemeConfig,
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
