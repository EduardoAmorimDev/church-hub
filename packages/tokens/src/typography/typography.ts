// invariant: Figma `Typography` variables (font-size/25…500, line-height/
// 25…500); nothing below 12px. `number` holds the unbound Number styles.
export const typography = {
  size: {
    25: 12,
    50: 14,
    75: 16,
    100: 18,
    200: 20,
    300: 24,
    400: 30,
    500: 36
  },
  line_height: {
    25: 16,
    50: 16,
    75: 24,
    100: 28,
    200: 28,
    300: 28,
    400: 36,
    500: 40
  },
  number: {
    large: { size: 32, line_height: 40 },
    medium: { size: 24, line_height: 32 }
  }
} as const
