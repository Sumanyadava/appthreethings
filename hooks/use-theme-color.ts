/**
 * V1.1: App is always dark. This hook returns the dark palette value or prop override.
 */

import { Colors } from '@/constants/theme';

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: keyof typeof Colors
) {
  const colorFromProps = props['dark'];
  if (colorFromProps) {
    return colorFromProps;
  }
  return Colors[colorName] as string;
}
