import { colors } from '../colors'

// why: Lamb's subtle/hover layers are the primitive `*_alpha` hue at a fixed
// opacity; the 8-digit hex keeps them a plain colour in both themes.
const alpha10 = '1A'
const alpha12 = '1F'
const alpha20 = '33'
const alpha24 = '3D'
const alpha36 = '5C'
const alpha40 = '66'
const alpha60 = '99'
const alpha92 = 'EB'

// invariant: Figma `surface/001` (light, dark); `bg/page` and `bg/surface`
// both point to it since the 13/11/2026 decision of a single white background.
const surface001 = { light: '#FEFEFE', dark: colors.grey999 } as const

// invariant: Figma generic `surface/002` (light, dark); no semantic points to
// it, only the Scrollbar track reads it (atom_core_scrollbar, 154:2022).
const surface002 = { light: '#F0F0F2', dark: '#101015' } as const

const white = colors.grey00

const light = {
  text: {
    primary: colors.grey999,
    secondary: colors.grey83,
    disabled: colors.grey50,
    placeholder: colors.grey67,
    inverse: colors.grey00,
    link: colors.blue83,
    danger: colors.red83,
    positive: colors.green83,
    attention: colors.yellow100,
    accent: colors.blue67,
    onAccent: colors.grey00,
    onPositive: colors.grey00,
    onDanger: colors.grey00,
    onAttention: colors.grey999,
    onSolid: colors.grey00,
    onBrand: white,
    onBrandSecondary: `${white}${alpha92}`
  },
  background: {
    page: surface001.light,
    surface: surface001.light,
    surface002: surface002.light,
    subtle: `${colors.grey_alpha}${alpha10}`,
    subtleHover: `${colors.grey_alpha}${alpha20}`,
    hover: `${colors.grey_alpha}${alpha10}`,
    selected: `${colors.grey_alpha}${alpha20}`,
    disabled: colors.grey17,
    highlight: `${colors.yellow_alpha}${alpha40}`,
    highlightSubtle: `${colors.yellow_alpha}${alpha20}`,
    accentSolid: colors.blue67,
    accentSolidHover: colors.blue83,
    accentSolidPressed: colors.blue100,
    positiveSolid: colors.green83,
    positiveSolidHover: colors.green100,
    positiveSolidPressed: colors.green100,
    dangerSolid: colors.red67,
    dangerSolidHover: colors.red83,
    dangerSolidPressed: colors.red100,
    attentionSolid: colors.yellow33,
    accentSubtle: `${colors.blue_alpha}${alpha10}`,
    positiveSubtle: `${colors.green_alpha}${alpha10}`,
    dangerSubtle: `${colors.red_alpha}${alpha10}`,
    attentionSubtle: `${colors.yellow_alpha}${alpha10}`,
    scrim: `${colors.grey999}${alpha60}`,
    glass: `${white}${alpha12}`,
    glassPressed: `${white}${alpha20}`
  },
  border: {
    default: colors.grey17,
    emphasis: colors.grey33,
    strong: colors.grey50,
    control: colors.grey67,
    glass: `${white}${alpha36}`,
    glassDivider: `${white}${alpha24}`
  },
  chart: {
    series1: colors.blue67,
    series2: colors.purple67,
    series3: colors.cyan67,
    series4: colors.pink67,
    series5: colors.orange50,
    series6: colors.green67,
    grid: colors.grey17,
    axis: colors.grey50,
    label: colors.grey83
  }
}

// invariant: dark must define every semantic name light defines.
type ThemeShape<T> = {
  [K in keyof T]: T[K] extends string ? string : ThemeShape<T[K]>
}

// why: Figma's `colors-generic` dark modes swap each ramp step (17↔100,
// 33↔83, 50↔67, 00↔999); alphas, brand, glass and scrim stay the same.
const dark: ThemeShape<typeof light> = {
  text: {
    ...light.text,
    primary: colors.grey00,
    secondary: colors.grey33,
    disabled: colors.grey67,
    placeholder: colors.grey50,
    inverse: colors.grey999,
    link: colors.blue33,
    danger: colors.red33,
    positive: colors.green33,
    attention: colors.yellow17,
    accent: colors.blue50,
    onAccent: colors.grey999,
    onPositive: colors.grey999,
    onDanger: colors.grey999,
    onAttention: colors.grey00,
    onSolid: colors.grey999
  },
  background: {
    ...light.background,
    page: surface001.dark,
    surface: surface001.dark,
    surface002: surface002.dark,
    disabled: colors.grey100,
    accentSolid: colors.blue50,
    accentSolidHover: colors.blue33,
    accentSolidPressed: colors.blue17,
    positiveSolid: colors.green33,
    positiveSolidHover: colors.green17,
    positiveSolidPressed: colors.green17,
    dangerSolid: colors.red50,
    dangerSolidHover: colors.red33,
    dangerSolidPressed: colors.red17,
    attentionSolid: colors.yellow83
  },
  border: {
    ...light.border,
    default: colors.grey100,
    emphasis: colors.grey83,
    strong: colors.grey67,
    control: colors.grey50
  },
  chart: {
    series1: colors.blue50,
    series2: colors.purple50,
    series3: colors.cyan50,
    series4: colors.pink50,
    series5: colors.orange67,
    series6: colors.green50,
    grid: colors.grey100,
    axis: colors.grey67,
    label: colors.grey33
  }
}

export const semantic = { light, dark } as const

// invariant: Figma `platform/*` (colors-generic), the only tokens that differ
// between Painel and App; they alias primitives, so App Dark is explicit.
const panelLight = {
  primary: colors.grey999,
  primaryHover: colors.grey100,
  primaryPressed: colors.grey83,
  onPrimary: colors.grey00,
  text: colors.grey83,
  textHover: colors.grey999,
  subtle: `${colors.grey_alpha}${alpha10}`
}

type PlatformShape = ThemeShape<typeof panelLight>

const panelDark: PlatformShape = {
  primary: colors.grey00,
  primaryHover: colors.grey17,
  primaryPressed: colors.grey33,
  onPrimary: colors.grey999,
  text: colors.grey33,
  textHover: colors.grey00,
  subtle: `${colors.grey_alpha}${alpha10}`
}

const appLight: PlatformShape = {
  primary: colors.blue67,
  primaryHover: colors.blue83,
  primaryPressed: colors.blue100,
  onPrimary: colors.grey00,
  text: colors.blue67,
  textHover: colors.blue83,
  subtle: `${colors.blue_alpha}${alpha10}`
}

const appDark: PlatformShape = {
  primary: colors.blue50,
  primaryHover: colors.blue33,
  primaryPressed: colors.blue17,
  onPrimary: colors.grey00,
  text: colors.blue50,
  textHover: colors.blue33,
  subtle: `${colors.blue_alpha}${alpha10}`
}

export const platform = {
  panel: { light: panelLight, dark: panelDark },
  app: { light: appLight, dark: appDark }
} as const

export const brand = {
  red: '#EF2F29',
  blue: '#3255AE',
  teal: '#46C0A3',
  gradientStart: '#0158E5',
  gradientEnd: '#007EEC'
} as const
