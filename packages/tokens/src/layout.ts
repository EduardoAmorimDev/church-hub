// invariant: Figma `layout` collection, one object per mode; Painel Tablet
// and Mobile are wired to media queries by the Page template (etapa 5).
export const layout = {
  panelDesktop: {
    paddingLarge: 32,
    paddingDefault: 24,
    paddingSmall: 16,
    gapLarge: 32,
    gapDefault: 24,
    gapSmall: 16,
    contentGapLarge: 16,
    contentGapDefault: 12,
    contentGapSmall: 8,
    textGapLarge: 8,
    textGapDefault: 4,
    textGapSmall: 0
  },
  panelTablet: {
    paddingLarge: 32,
    paddingDefault: 24,
    paddingSmall: 16,
    gapLarge: 32,
    gapDefault: 24,
    gapSmall: 16,
    contentGapLarge: 16,
    contentGapDefault: 12,
    contentGapSmall: 8,
    textGapLarge: 8,
    textGapDefault: 4,
    textGapSmall: 0
  },
  panelMobile: {
    paddingLarge: 24,
    paddingDefault: 16,
    paddingSmall: 16,
    gapLarge: 24,
    gapDefault: 16,
    gapSmall: 16,
    contentGapLarge: 16,
    contentGapDefault: 12,
    contentGapSmall: 8,
    textGapLarge: 8,
    textGapDefault: 4,
    textGapSmall: 0
  },
  app: {
    paddingLarge: 24,
    paddingDefault: 16,
    paddingSmall: 16,
    gapLarge: 24,
    gapDefault: 24,
    gapSmall: 16,
    contentGapLarge: 16,
    contentGapDefault: 12,
    contentGapSmall: 8,
    textGapLarge: 8,
    textGapDefault: 8,
    textGapSmall: 0
  }
} as const
