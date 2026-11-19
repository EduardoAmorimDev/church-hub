// invariant: one entry per Figma text style (Tipografia 14069:223). Display is
// Oswald 700 in caps, Number is Oswald 500; every other family is Inter.
// display-small (d3) sets a 30px line, unlike headline-large's 28.
export const TYPOGRAPHY_VARIANTS = {
  d1: 'font-oswald font-bold uppercase text-size-500',
  d2: 'font-oswald font-bold uppercase text-size-400',
  d3: 'font-oswald font-bold uppercase text-size-300 leading-7.5',

  h1: 'font-sans font-semibold text-size-400',
  h2: 'font-sans font-semibold text-size-300',
  h3: 'font-sans font-semibold text-size-200',
  h4: 'font-sans font-semibold text-size-75',
  h5: 'font-sans font-semibold text-size-50',

  f1: 'font-sans font-medium text-size-100',
  f2: 'font-sans font-medium text-size-75',
  f3: 'font-sans font-medium text-size-50',
  f3l: 'font-sans font-medium text-size-50 leading-5',
  f4: 'font-sans font-medium text-size-25',

  p0: 'font-sans font-normal text-size-100',
  p1: 'font-sans font-normal text-size-75',
  p2: 'font-sans font-normal text-size-50',
  p2l: 'font-sans font-normal text-size-50 leading-5',
  p3: 'font-sans font-normal text-size-25',

  n1: 'font-oswald font-medium text-number-large',
  n2: 'font-oswald font-medium text-number-medium'
} as const

export type TypographyVariant = keyof typeof TYPOGRAPHY_VARIANTS
