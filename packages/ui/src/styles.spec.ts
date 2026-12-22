import fs from 'node:fs'
import path from 'node:path'
import {
  breakpoint,
  colors,
  icon,
  layer,
  layout,
  motion,
  size,
  typography
} from '@church/tokens'
import postcss, { AtRule, Root, Rule } from 'postcss'
import { compile } from 'tailwindcss'
import {
  RADIO_TOUCH_ROW,
  RADIO_TOUCH_ROW_LARGE
} from './components/atoms/Radio/data'
import { AUTO_GAP } from './components/atoms/Stack/data'
import { TYPOGRAPHY_VARIANTS } from './components/atoms/Typography/data'
import { DAY_SIZE } from './components/organisms/DatePicker/data'
import { OPTIONS_GAP } from './components/molecules/RadioGroup/data'
import {
  SHEET_FADE,
  SHEET_SLIDE
} from './components/organisms/BottomSheet/data'
import {
  DIALOG_BODY_DENSITY,
  DIALOG_FOOTER_DENSITY,
  DIALOG_HEADER_DENSITY
} from './components/organisms/Dialog/data'
import { DRAWER_EXIT, DRAWER_SLIDE } from './components/organisms/Drawer/data'
import {
  CHIP_LIST_DENSITY,
  CHIPS_ROW_DENSITY,
  COUNT_DENSITY,
  SEARCH_DENSITY
} from './components/organisms/FilterBar/data'
import { SKELETON_PULSE } from './components/organisms/List/data'
import { LAYER } from './components/utils/layers'

// why: jsdom has no cascade and no var() resolution, so these specs compile
// the real `styles.css` with Tailwind and resolve each utility's var() chain
// per theme, the way a browser would at the root element.
const uiRoot = path.resolve(__dirname, '..')

const findPackageDir = (name: string) => {
  for (let dir = uiRoot; dir !== path.dirname(dir); dir = path.dirname(dir)) {
    const candidate = path.join(dir, 'node_modules', name)
    if (fs.existsSync(path.join(candidate, 'package.json'))) return candidate
  }
  throw new Error(`${name} is not installed`)
}

const exportTarget = (exportsField: unknown, subpath: string) => {
  if (typeof exportsField !== 'object' || exportsField === null) return
  const entry: unknown = Object.entries(exportsField).find(
    ([key]) => key === subpath
  )?.[1]
  if (typeof entry === 'string') return entry
  if (typeof entry !== 'object' || entry === null) return
  const style = Object.entries(entry).find(([key]) => key === 'style')?.[1]
  return typeof style === 'string' ? style : undefined
}

// hazard: Jest's resolver (even through createRequire) applies the `\.css$`
// moduleNameMapper stub, so package stylesheets are resolved by hand here.
const resolveStylesheet = (id: string, base: string) => {
  if (id.startsWith('.')) return path.resolve(base, id)
  const parts = id.split('/')
  const nameLength = id.startsWith('@') ? 2 : 1
  const dir = findPackageDir(parts.slice(0, nameLength).join('/'))
  const subpath = ['.', ...parts.slice(nameLength)].join('/')
  const manifest: unknown = JSON.parse(
    fs.readFileSync(path.join(dir, 'package.json'), 'utf8')
  )
  const exportsField =
    typeof manifest === 'object' && manifest !== null && 'exports' in manifest
      ? manifest.exports
      : undefined
  const target = exportTarget(exportsField, subpath)
  if (!target) throw new Error(`${id} is not an exported stylesheet`)
  return path.join(dir, target)
}

const buildCss = async (candidates: string[]) => {
  const compiler = await compile(
    "@import 'tailwindcss';\n@import './src/styles.css';",
    {
      base: uiRoot,
      loadStylesheet: async (id, base) => {
        const file = resolveStylesheet(id, base)
        return {
          path: file,
          base: path.dirname(file),
          content: fs.readFileSync(file, 'utf8')
        }
      }
    }
  )
  return postcss.parse(compiler.build(candidates))
}

type Scope = Map<string, string>

const DARK = "[data-theme='dark']"
const APP = "[data-platform='app']"
const APP_DARK = "[data-platform='app'][data-theme='dark']"

// why: the four Figma modes (Temas) as cascades: root, root + dark, root +
// app, and root + dark + app + the app-dark rule that beats both.
const collectScopes = (root: Root) => {
  const light: Scope = new Map()
  const darkOverrides: Scope = new Map()
  const appOverrides: Scope = new Map()
  const appDarkOverrides: Scope = new Map()
  root.walkRules(rule => {
    const isRoot = rule.selectors.some(s => s === ':root' || s === ':host')
    const target = isRoot
      ? light
      : rule.selectors.includes(DARK)
        ? darkOverrides
        : rule.selectors.includes(APP)
          ? appOverrides
          : rule.selectors.includes(APP_DARK)
            ? appDarkOverrides
            : undefined
    // invariant: the cascade at the root of a wide screen; media-scoped
    // overrides (layout below `panel`) are asserted on their own rules.
    if (!target || enclosingMedia(rule)) return
    rule.each(node => {
      if (node.type === 'decl' && node.prop.startsWith('--'))
        target.set(node.prop, node.value)
    })
  })
  return {
    light,
    dark: new Map([...light, ...darkOverrides]),
    appLight: new Map([...light, ...appOverrides]),
    appDark: new Map([
      ...light,
      ...darkOverrides,
      ...appOverrides,
      ...appDarkOverrides
    ])
  }
}

const VAR = /var\(\s*(--[\w-]+)\s*(?:,\s*([^()]*))?\)/

const resolveValue = (value: string, scope: Scope): string => {
  let current = value
  for (let depth = 0; depth < 25 && VAR.test(current); depth++) {
    current = current.replace(VAR, (_, name: string, fallback?: string) => {
      const next = scope.get(name) ?? fallback
      if (next === undefined) throw new Error(`${name} is not defined`)
      return next.trim()
    })
  }
  return current
}

const declOf = (root: Root, selector: string, prop: string) => {
  let found: string | undefined
  root.walkRules(rule => {
    if (rule.selector !== selector) return
    rule.walkDecls(prop, decl => {
      found = decl.value
    })
  })
  if (found === undefined) throw new Error(`${selector} has no ${prop}`)
  return found
}

type Themed = [string, string, string, string, string, string]

// why: a token that does not depend on the platform repeats the Painel value
// of the same appearance in App (criterion 21).
const same = (
  utility: string,
  prop: string,
  light: string,
  dark: string = light
): Themed => [utility, prop, light, dark, light, dark]

// invariant: criteria 1-4 and 15-21 of `.tasks/figma-audit-foundations.md`
// as [utility, property, Painel Light, Painel Dark, App Light, App Dark],
// transcribed from the Figma variables, apart from @church/tokens.
const THEMED: ReadonlyArray<Themed> = [
  same('text-primary', 'color', '#27272F', '#FFFFFF'),
  same('text-secondary', 'color', '#686F7A', '#C1C8D3'),
  same('text-disabled', 'color', '#A3ACBD', '#868F9D'),
  same('text-placeholder', 'color', '#868F9D', '#A3ACBD'),
  same('text-inverse', 'color', '#FFFFFF', '#27272F'),
  same('text-link', 'color', '#2558A1', '#84B7FF'),
  same('text-danger', 'color', '#AA2511', '#F99D8F'),
  same('text-positive', 'color', '#1F7534', '#5BD279'),
  same('text-attention', 'color', '#5B4801', '#FFDF6D'),
  same('text-accent', 'color', '#3175D4', '#4994FF'),
  same('text-on-accent', 'color', '#FFFFFF', '#27272F'),
  same('text-on-positive', 'color', '#FFFFFF', '#27272F'),
  same('text-on-danger', 'color', '#FFFFFF', '#27272F'),
  same('text-on-attention', 'color', '#27272F', '#FFFFFF'),
  same('text-on-solid', 'color', '#FFFFFF', '#27272F'),
  same('text-on-brand', 'color', '#FFFFFF'),
  same('text-on-brand-secondary', 'color', '#FFFFFFEB'),
  same('bg-page', 'background-color', '#FEFEFE', '#27272F'),
  same('bg-surface', 'background-color', '#FEFEFE', '#27272F'),
  same('bg-subtle', 'background-color', '#A3ACBD1A'),
  same('bg-subtle-hover', 'background-color', '#A3ACBD33'),
  same('bg-hover', 'background-color', '#A3ACBD1A'),
  same('bg-selected', 'background-color', '#A3ACBD33'),
  same('bg-disabled', 'background-color', '#DEE1E8', '#474B53'),
  same('bg-highlight', 'background-color', '#F4BF0166'),
  same('bg-highlight-subtle', 'background-color', '#F4BF0133'),
  same('bg-accent-solid', 'background-color', '#3175D4', '#4994FF'),
  same('bg-accent-solid-hover', 'background-color', '#2558A1', '#84B7FF'),
  same('bg-accent-solid-pressed', 'background-color', '#193C6E', '#BDD8FF'),
  same('bg-positive-solid', 'background-color', '#1F7534', '#5BD279'),
  same('bg-positive-solid-hover', 'background-color', '#165527', '#AFE9BE'),
  same('bg-positive-solid-pressed', 'background-color', '#165527', '#AFE9BE'),
  same('bg-danger-solid', 'background-color', '#E03116', '#F56752'),
  same('bg-danger-solid-hover', 'background-color', '#AA2511', '#F99D8F'),
  same('bg-danger-solid-pressed', 'background-color', '#761A0C', '#FCCBC4'),
  same('bg-attention-solid', 'background-color', '#F4BF01', '#886A01'),
  same('bg-accent-subtle', 'background-color', '#4994FF1A'),
  same('bg-positive-subtle', 'background-color', '#30BA531A'),
  same('bg-danger-subtle', 'background-color', '#E031161A'),
  same('bg-attention-subtle', 'background-color', '#F4BF011A'),
  same('bg-scrim', 'background-color', '#27272F99'),
  same('bg-glass', 'background-color', '#FFFFFF1F'),
  same('bg-glass-pressed', 'background-color', '#FFFFFF33'),
  same('border-default', 'border-color', '#DEE1E8', '#474B53'),
  same('border-emphasis', 'border-color', '#C1C8D3', '#686F7A'),
  same('border-strong', 'border-color', '#A3ACBD', '#868F9D'),
  same('border-control', 'border-color', '#868F9D', '#A3ACBD'),
  same('border-glass', 'border-color', '#FFFFFF5C'),
  same('border-glass-divider', 'border-color', '#FFFFFF3D'),
  same('text-brand-red', 'color', '#EF2F29'),
  same('text-brand-blue', 'color', '#3255AE'),
  same('text-brand-teal', 'color', '#46C0A3'),
  same('fill-brand-red', 'fill', '#EF2F29'),
  same('fill-brand-blue', 'fill', '#3255AE'),
  same('fill-brand-teal', 'fill', '#46C0A3'),
  same('bg-brand-gradient-start', 'background-color', '#0158E5'),
  same('bg-brand-gradient-end', 'background-color', '#007EEC'),
  same('bg-chart-series-1', 'background-color', '#3175D4', '#4994FF'),
  same('bg-chart-series-2', 'background-color', '#A54ED2', '#C076E5'),
  same('bg-chart-series-3', 'background-color', '#008578', '#00A696'),
  same('bg-chart-series-4', 'background-color', '#DA3655', '#F7617D'),
  same('bg-chart-series-5', 'background-color', '#EE6F2F', '#BE5826'),
  same('bg-chart-series-6', 'background-color', '#279644', '#30BA53'),
  same('bg-chart-grid', 'background-color', '#DEE1E8', '#474B53'),
  same('bg-chart-axis', 'background-color', '#A3ACBD', '#868F9D'),
  same('text-chart-label', 'color', '#686F7A', '#C1C8D3'),
  // invariant: the eight Figma `platform/*` semantics (criterion 20).
  [
    'bg-action-primary',
    'background-color',
    '#27272F',
    '#FFFFFF',
    '#3175D4',
    '#4994FF'
  ],
  [
    'bg-action-primary-hover',
    'background-color',
    '#474B53',
    '#DEE1E8',
    '#2558A1',
    '#84B7FF'
  ],
  [
    'bg-action-primary-pressed',
    'background-color',
    '#686F7A',
    '#C1C8D3',
    '#193C6E',
    '#BDD8FF'
  ],
  ['text-on-primary', 'color', '#FFFFFF', '#27272F', '#FFFFFF', '#FFFFFF'],
  [
    'outline-focus-ring',
    'outline-color',
    '#27272F',
    '#FFFFFF',
    '#3175D4',
    '#4994FF'
  ],
  ['text-action', 'color', '#686F7A', '#C1C8D3', '#3175D4', '#4994FF'],
  ['text-action-hover', 'color', '#27272F', '#FFFFFF', '#2558A1', '#84B7FF'],
  [
    'bg-action-subtle',
    'background-color',
    '#A3ACBD1A',
    '#A3ACBD1A',
    '#4994FF1A',
    '#4994FF1A'
  ]
]

const ACTION_PRIMARY_COLOR: ReadonlyArray<Themed> = [
  [
    'border-action-primary',
    'border-color',
    '#27272F',
    '#FFFFFF',
    '#3175D4',
    '#4994FF'
  ],
  ['text-action-primary', 'color', '#27272F', '#FFFFFF', '#3175D4', '#4994FF']
]

const PLATFORM_VARS = [
  '--background-color-action-primary',
  '--background-color-action-primary-hover',
  '--background-color-action-primary-pressed',
  '--background-color-action-subtle',
  '--text-color-on-primary',
  '--text-color-action',
  '--text-color-action-hover',
  '--color-focus-ring',
  // invariant: the same `action/primary` as a generic colour (criterion 47).
  '--color-action-primary'
]

// invariant: criterion 2, Figma `<hue>/a10` base of each ramp.
const ALPHA_BASES: ReadonlyArray<[string, string]> = [
  ['neutral', '#A3ACBD'],
  ['red', '#E03116'],
  ['orange', '#EE6F2F'],
  ['yellow', '#F4BF01'],
  ['lime', '#A8C02E'],
  ['green', '#30BA53'],
  ['cyan', '#33C9B9'],
  ['blue', '#4994FF'],
  ['indigo', '#4441D8'],
  ['purple', '#A54ED2'],
  ['pink', '#DA3655']
]

// invariant: criterion 24/25, the 20 Figma text styles as [variant, family,
// weight, size px, line px, uppercase], apart from TYPOGRAPHY_VARIANTS.
const TEXT_STYLES: ReadonlyArray<
  [string, 'oswald' | 'sans', string, number, number, boolean]
> = [
  ['d1', 'oswald', '700', 36, 40, true],
  ['d2', 'oswald', '700', 30, 36, true],
  ['d3', 'oswald', '700', 24, 30, true],
  ['h1', 'sans', '600', 30, 36, false],
  ['h2', 'sans', '600', 24, 28, false],
  ['h3', 'sans', '600', 20, 28, false],
  ['h4', 'sans', '600', 16, 24, false],
  ['h5', 'sans', '600', 14, 16, false],
  ['f1', 'sans', '500', 18, 28, false],
  ['f2', 'sans', '500', 16, 24, false],
  ['f3', 'sans', '500', 14, 16, false],
  ['f3l', 'sans', '500', 14, 20, false],
  ['f4', 'sans', '500', 12, 16, false],
  ['p0', 'sans', '400', 18, 28, false],
  ['p1', 'sans', '400', 16, 24, false],
  ['p2', 'sans', '400', 14, 16, false],
  ['p2l', 'sans', '400', 14, 20, false],
  ['p3', 'sans', '400', 12, 16, false],
  ['n1', 'oswald', '500', 32, 40, false],
  ['n2', 'oswald', '500', 24, 32, false]
]

// invariant: criterion 28 as [variable, Painel Desktop px, App px].
const LAYOUT_VARS: ReadonlyArray<[string, number, number]> = [
  ['layout-padding-large', 32, 24],
  ['layout-padding-default', 24, 16],
  ['layout-padding-small', 16, 16],
  ['layout-gap-large', 32, 24],
  ['layout-gap-default', 24, 24],
  ['layout-gap-small', 16, 16],
  ['content-gap-large', 16, 16],
  ['content-gap-default', 12, 12],
  ['content-gap-small', 8, 8],
  ['text-gap-large', 8, 8],
  ['text-gap-default', 4, 8],
  ['text-gap-small', 0, 0]
]

// invariant: criterion 8, the 16 Figma effect styles (two layers, #101828).
const ELEVATION: ReadonlyArray<[string, string]> = [
  ['low-bottom-12', '0px 1px 2px 0 #1018280D, 0px 2px 4px 0 #1018280A'],
  ['low-low-above', '0px -1px 2px 0 #1018280D, 0px -2px 4px 0 #1018280A'],
  ['low-low-left', '-1px 0px 2px 0 #1018280D, -2px 0px 4px 0 #1018280A'],
  ['low-low-right', '1px 0px 2px 0 #1018280D, 2px 0px 4px 0 #1018280A'],
  ['low-bottom-24', '0px 1px 2px 0 #1018280A, 0px 4px 12px 0 #1018280F'],
  ['low-above', '0px -1px 2px 0 #1018280A, 0px -4px 12px 0 #1018280F'],
  ['low-left', '-1px 0px 2px 0 #1018280A, -4px 0px 12px 0 #1018280F'],
  ['low-right', '1px 0px 2px 0 #1018280A, 4px 0px 12px 0 #1018280F'],
  ['high-bottom', '0px 2px 4px 0 #1018280A, 0px 10px 28px 0 #10182814'],
  ['high-above', '0px -2px 4px 0 #1018280A, 0px -10px 28px 0 #10182814'],
  ['high-left', '-2px 0px 4px 0 #1018280A, -10px 0px 28px 0 #10182814'],
  ['high-right', '2px 0px 4px 0 #1018280A, 10px 0px 28px 0 #10182814'],
  ['deep-high-bottom', '0px 4px 8px 0 #1018280D, 0px 20px 48px 0 #1018281F'],
  ['deep-high-above', '0px -4px 8px 0 #1018280D, 0px -20px 48px 0 #1018281F'],
  ['deep-high-left', '-4px 0px 8px 0 #1018280D, -20px 0px 48px 0 #1018281F'],
  ['deep-high-right', '4px 0px 8px 0 #1018280D, 20px 0px 48px 0 #1018281F']
]

// invariant: criteria 7, 18, 26, 27 and 31 of `.tasks/lamb-overlays.md` (the
// drawer cap per criterion 17 of `.tasks/figma-audit-organisms.md`) as
// resolved CSS, written apart from the `@theme` values they check.
const OVERLAY_GEOMETRY: ReadonlyArray<[string, string, string]> = [
  ['max-h-dialog', 'max-height', 'calc(100% - 16px)'],
  ['w-drawer', 'width', '1000px'],
  ['max-w-drawer-modal', 'max-width', 'calc(100vw - 320px)'],
  ['max-h-sheet', 'max-height', 'calc(100% - 24px)'],
  ['h-sheet', 'height', 'calc(100% - 24px)'],
  ['h-safe-area', 'height', 'env(safe-area-inset-bottom, 0px)']
]

// invariant: criterion 1 of `.tasks/lamb-page-shell.md` as resolved CSS,
// written apart from the `@theme` values and the tokens they check.
const LAYOUT_SIZES: ReadonlyArray<[string, string, string]> = [
  ['w-sidebar', 'width', '240px'],
  ['w-sidebar-collapsed', 'width', '64px'],
  ['max-w-content-max', 'max-width', '1440px'],
  ['w-drawer', 'width', '1000px'],
  ['w-drawer-tablet', 'width', '620px'],
  ['h-task-card-hero', 'height', '138px'],
  ['h-task-card-support', 'height', '186px']
]

// invariant: the literal classes that List.spec (C47) and Select.spec (C7)
// assert on the components; compiled here to prove their selectors.
const LIST_SECTION_GAP = '[[data-list-section]+&]:mt-2'
const SELECT_FOCUS_VARIANT = 'has-[[role=combobox]:focus-visible]:'
const SELECT_OPEN_RING = ['border-focus-ring', 'ring-1', 'ring-focus-ring']

let css: Root
let scopes: ReturnType<typeof collectScopes>

beforeAll(async () => {
  css = await buildCss([
    ...THEMED.map(([utility]) => utility),
    ...ACTION_PRIMARY_COLOR.map(([utility]) => utility),
    'inset-ring-action-primary',
    'focus-visible:ring-focus-ring',
    'bg-pink-33',
    'text-size-10',
    ...ALPHA_BASES.map(([hue]) => `bg-${hue}-alpha/10`),
    ...Object.values(TYPOGRAPHY_VARIANTS).flatMap(classes =>
      classes.split(' ')
    ),
    ...LAYOUT_VARS.map(([name]) => `p-${name}`),
    'ease-panel',
    'from-brand-gradient-start',
    'to-brand-gradient-end',
    ...Object.values(LAYER),
    ...ELEVATION.map(([name]) => `shadow-elevation-${name}`),
    'font-sans',
    'animate-spinner',
    'animate-pulse-ring',
    'scrollbar',
    ...Object.values(AUTO_GAP).flatMap(classes => classes.split(' ')),
    ...[
      RADIO_TOUCH_ROW,
      RADIO_TOUCH_ROW_LARGE,
      ...Object.values(OPTIONS_GAP)
    ].flatMap(classes => classes.split(' ')),
    'after:h-11',
    'after:w-11',
    'after:w-13',
    ...DAY_SIZE.split(' '),
    'text-icon-32',
    'text-icon-48',
    ...[
      DIALOG_HEADER_DENSITY,
      DIALOG_BODY_DENSITY,
      DIALOG_FOOTER_DENSITY,
      SHEET_FADE,
      SHEET_SLIDE,
      DRAWER_SLIDE
    ].flatMap(classes => classes.split(' ')),
    'pb-2',
    'pt-2',
    ...OVERLAY_GEOMETRY.map(([utility]) => utility),
    ...LAYOUT_SIZES.map(([utility]) => utility),
    'transition-width',
    'grid-cols-fill-55',
    ...[
      SEARCH_DENSITY,
      COUNT_DENSITY,
      CHIPS_ROW_DENSITY,
      CHIP_LIST_DENSITY,
      SKELETON_PULSE
    ].flatMap(classes => classes.split(' ')),
    LIST_SECTION_GAP,
    ...['outline-2', 'outline-offset-2', 'outline-focus-ring'].map(
      utility => `${SELECT_FOCUS_VARIANT}${utility}`
    ),
    ...SELECT_OPEN_RING
  ])
  scopes = collectScopes(css)
})

// invariant: criteria 48/49 of `.tasks/lamb-atoms.md` as [App px, Painel px],
// written apart from `AUTO_GAP` so a typo in the class table fails here.
const AUTO_MATRIX_PX: Record<string, [number, number]> = {
  'primitive-strong': [8, 8],
  'primitive-strong-interactive': [12, 8],
  'primitive-weak': [16, 16],
  'primitive-none': [32, 24],
  'composite-strong': [16, 12],
  'composite-weak': [24, 16],
  'composite-none': [32, 24],
  'block-strong': [24, 16],
  'block-weak': [32, 16],
  'block-weak-bare': [32, 24],
  'block-none': [32, 24]
}

const escapeClass = (name: string) => name.replace(/[:[\]=.*/]/g, m => `\\${m}`)

const ruleFor = (root: Root, className: string) => {
  const selector = `.${escapeClass(className)}`
  let found: Rule | undefined
  root.walkRules(rule => {
    if (rule.selectors.some(s => s.includes(selector))) found = rule
  })
  if (!found) throw new Error(`no rule for ${className}`)
  return found
}

// why: `ruleFor` does not escape `+`, `&` or `(`, so arbitrary variants are
// found by the unescaped selector instead.
const ruleForArbitrary = (root: Root, className: string) => {
  let found: Rule | undefined
  root.walkRules(rule => {
    if (rule.selector.replace(/\\(.)/g, '$1').includes(`.${className}`))
      found = rule
  })
  if (!found) throw new Error(`no rule for ${className}`)
  return found
}

const gapOf = (rule: Rule) => {
  let gap: string | undefined
  rule.walkDecls('gap', decl => {
    gap = decl.value
  })
  return gap
}

const enclosingMedia = (rule: Rule) =>
  rule.parent instanceof AtRule && rule.parent.name === 'media'
    ? rule.parent.params
    : undefined

const sourceIndex = (root: Root, target: Rule) => {
  let index = -1
  let i = 0
  root.walkRules(rule => {
    if (rule === target) index = i
    i++
  })
  return index
}

const PANEL_PREFIX = 'panel:not-in-data-[viewport=mobile]:'
const DESKTOP_PREFIX = 'in-data-[viewport=desktop]:'

const declIn = (rule: Rule, prop: string) => {
  let value: string | undefined
  rule.walkDecls(prop, decl => {
    value = decl.value
  })
  return value
}

const spacingPx = (value: string | undefined) => {
  const match = value?.match(/^calc\(var\(--spacing\) \* ([\d.]+)\)$/)
  if (match) return Number(match[1]) * 4
  if (value === '0' || value === '0px') return 0
  throw new Error(`${value} is not a spacing value`)
}

// why: resolves one property of a density class list (base = App, `panel:`
// and `[data-viewport]` = Painel) to px, keeping the selectors to assert.
const densityOf = (classes: string, prop: string) => {
  const tokens = classes.split(' ')
  const pick = (matches: (token: string) => boolean) =>
    tokens
      .filter(matches)
      .map(token => ruleFor(css, token))
      .find(rule => declIn(rule, prop) !== undefined)
  const app = pick(token => !token.includes(':'))
  const panel = pick(token => token.startsWith(PANEL_PREFIX))
  const desktop = pick(token => token.startsWith(DESKTOP_PREFIX))
  if (!app) throw new Error(`${classes} sets no App ${prop}`)
  return {
    app,
    appPx: spacingPx(declIn(app, prop)),
    desktop,
    desktopPx: desktop ? spacingPx(declIn(desktop, prop)) : undefined,
    panel,
    panelPx: panel ? spacingPx(declIn(panel, prop)) : undefined
  }
}

const expectAutoDensity = (
  density: ReturnType<typeof densityOf>,
  [appPx, panelPx]: [number, number]
) => {
  const { app, desktop, panel } = density

  expect(density.appPx).toBe(appPx)
  expect(enclosingMedia(app)).toBeUndefined()
  if (!panel || !desktop) throw new Error('missing a Painel class')
  expect(density.panelPx).toBe(panelPx)
  expect(enclosingMedia(panel)).toBe('(width >= 48rem)')
  expect(panel.selector).toContain(':not(:where([data-viewport="mobile"]) *)')
  expect(density.desktopPx).toBe(panelPx)
  expect(enclosingMedia(desktop)).toBeUndefined()
  expect(desktop.selector).toContain(':where([data-viewport="desktop"])')
  expect(sourceIndex(css, desktop)).toBeGreaterThan(sourceIndex(css, app))
}

const STAGE_2_SOURCES = [
  'components/atoms/Avatar/Avatar.tsx',
  'components/atoms/Badge/Badge.tsx',
  'components/atoms/Button/Button.tsx',
  'components/atoms/Checkbox/Checkbox.tsx',
  'components/atoms/Chip/Chip.tsx',
  'components/atoms/CircularButton/CircularButton.tsx',
  'components/atoms/CountBadge/CountBadge.tsx',
  'components/atoms/Filter/Filter.tsx',
  'components/atoms/FilterChip/FilterChip.tsx',
  'components/atoms/FloatingButton/FloatingButton.tsx',
  'components/atoms/IconButton/IconButton.tsx',
  'components/atoms/IconItem/IconItem.tsx',
  'components/atoms/PageIndicator/PageIndicator.tsx',
  'components/atoms/Progress/Progress.tsx',
  'components/atoms/PulseDot/PulseDot.tsx',
  'components/atoms/Radio/Radio.tsx',
  'components/atoms/Radio/data/index.ts',
  'components/atoms/Spinner/Spinner.tsx',
  'components/atoms/Tag/Tag.tsx',
  'components/atoms/Toggle/Toggle.tsx',
  'components/atoms/Tooltip/Tooltip.tsx'
] as const

// why: utility-looking tokens inside string literals; prose, ids and props do
// not start with these families, so the list stays the classes themselves.
const UTILITY =
  /^(?:[\w-]+(?:\/[\w-]+)?:)*!?-?(?:bg|text|border|inset-ring|ring|shadow|size|h|w|min-h|min-w|max-w|gap|p[xytrbl]?|m[xytrbl]?|rounded|animate|stroke|fill|opacity|translate|top|left|right|bottom|inset|z|font|leading|scale|outline|items|justify|self|shrink|grow|flex|inline|grid|duration|ease|transition|whitespace|cursor|pointer-events|appearance|overflow|place|absolute|relative|fixed|hidden|block|uppercase|align|sr-only|w|-rotate|rotate)(?:-[\w./-]+)?!?$/

const STANDALONE = new Set([
  'absolute',
  'relative',
  'fixed',
  'hidden',
  'block',
  'uppercase',
  'border',
  'rounded',
  'grow',
  'shrink',
  'inset-ring'
])

const classLiteralsOf = (source: string) => {
  const literals = source.match(/'[^'\n]*'|`[^`\n]*`|"[^"\n]*"/g) ?? []
  const tokens = literals
    .filter(literal => !literal.includes('${') && !/^['"`]@/.test(literal))
    .flatMap(literal => literal.slice(1, -1).split(/\s+/))
    .filter(
      token =>
        UTILITY.test(token) && (/[-:]/.test(token) || STANDALONE.has(token))
    )
  return [...new Set(tokens)]
}

describe('styles.css', () => {
  const MODES = [
    ['Painel Light', 2, 'light'],
    ['Painel Dark', 3, 'dark'],
    ['App Light', 4, 'appLight'],
    ['App Dark', 5, 'appDark']
  ] as const

  describe.each(MODES)(
    'themed utility resolves in %s',
    (_mode, column, key) => {
      it.each(THEMED)(`themed utility in ${_mode}: %s`, (...row) => {
        const [utility, prop] = row
        const value = declOf(css, `.${utility}`, prop)

        expect(resolveValue(value, scopes[key]).toUpperCase()).toBe(row[column])
      })
    }
  )

  describe.each(MODES)(
    'action/primary as a generic colour in %s F47',
    (_mode, column, key) => {
      it.each(ACTION_PRIMARY_COLOR)('%s', (...row) => {
        const [utility, prop] = row
        const value = declOf(css, `.${utility}`, prop)

        expect(resolveValue(value, scopes[key]).toUpperCase()).toBe(row[column])
      })
    }
  )

  it('table drag handle ring resolves focus/ring in the four modes F52', () => {
    const value =
      declIn(
        ruleForArbitrary(css, 'focus-visible:ring-focus-ring'),
        '--tw-ring-color'
      ) ?? ''

    expect(
      (['light', 'dark', 'appLight', 'appDark'] as const).map(key =>
        resolveValue(value, scopes[key]).toUpperCase()
      )
    ).toEqual(['#27272F', '#FFFFFF', '#3175D4', '#4994FF'])
  })

  it('inset-ring-action-primary resolves the platform colour F47', () => {
    const value =
      declIn(exactRule('inset-ring-action-primary'), '--tw-inset-ring-color') ??
      ''

    expect(
      (['light', 'dark', 'appLight', 'appDark'] as const).map(key =>
        resolveValue(value, scopes[key]).toUpperCase()
      )
    ).toEqual(['#27272F', '#FFFFFF', '#3175D4', '#4994FF'])
  })

  it('pink 33 is the Figma value F01', () => {
    expect(colors.pink33).toBe('#FC97A9')
    expect(
      resolveValue(declOf(css, '.bg-pink-33', 'background-color'), scopes.light)
    ).toBe('#FC97A9')
  })

  it.each(ALPHA_BASES)('alpha base matches Figma F02: %s', (hue, base) => {
    const rule = ruleFor(css, `bg-${hue}-alpha/10`)
    const value = declIn(rule, 'background-color') ?? ''

    expect(value).toContain(`var(--color-${hue}-alpha) 10%`)
    for (const key of ['light', 'dark', 'appLight', 'appDark'] as const)
      expect(
        resolveValue(`var(--color-${hue}-alpha)`, scopes[key]).toUpperCase()
      ).toBe(base)
  })

  it('platform changes only the platform tokens F21', () => {
    const colorVars = [...scopes.light.keys()].filter(name =>
      /^--(color|text-color|background-color|border-color|ring-color)-/.test(
        name
      )
    )
    const resolve = (name: string, key: keyof typeof scopes) =>
      resolveValue(`var(${name})`, scopes[key]).toUpperCase()

    expect(colorVars.length).toBeGreaterThan(80)
    for (const name of colorVars) {
      const platformBound = PLATFORM_VARS.includes(name)
      const lightSame = resolve(name, 'appLight') === resolve(name, 'light')
      const darkSame = resolve(name, 'appDark') === resolve(name, 'dark')

      if (!platformBound)
        expect([name, lightSame, darkSame]).toEqual([name, true, true])
    }
    // why: `on/primary` is white in Painel Light and App Light alike, so only
    // some platform tokens differ; their exact values are the THEMED rows.
    expect(
      PLATFORM_VARS.filter(
        name => resolve(name, 'appLight') !== resolve(name, 'light')
      )
    ).toContain('--background-color-action-primary')
  })

  it('unknown or absent platform is Painel F22', () => {
    const platformSelectors: string[] = []
    css.walkRules(rule => {
      rule.selectors
        .filter(selector => selector.includes('data-platform'))
        .forEach(selector => platformSelectors.push(selector))
    })
    const layout = fs.readFileSync(
      path.join(uiRoot, '../../apps/backoffice/app/layout.tsx'),
      'utf8'
    )

    expect(platformSelectors.length).toBeGreaterThan(0)
    // invariant: only the value `app` is a platform; the App layout block also
    // covers `[data-viewport]` under it (templates criterion 2).
    expect(
      platformSelectors.every(
        selector =>
          [APP, APP_DARK].includes(selector) ||
          [`${APP}[data-viewport]`, `${APP} [data-viewport]`].includes(selector)
      )
    ).toBe(true)
    expect(layout).not.toMatch(/data-platform|data-theme/)
  })

  it.each(ELEVATION)(
    'elevation shadows match Figma F08: %s',
    (name, literal) => {
      const selector = `.shadow-elevation-${name}`

      expect(declOf(css, selector, 'box-shadow')).toContain('var(--tw-shadow)')
      expect(
        resolveValue(declOf(css, selector, '--tw-shadow'), scopes.light)
      ).toBe(literal)
    }
  )

  describe('font-sans is Inter', () => {
    it('maps the sans family to the Inter variable and applies it to body', () => {
      expect(scopes.light.get('--font-sans')).toBe('var(--font-inter)')
      expect(declOf(css, '.font-sans', 'font-family')).toBe('var(--font-sans)')
      expect(declOf(css, 'body', 'font-family')).toBe('var(--font-sans)')
    })

    it.each([
      ['apps/backoffice', '../../apps/backoffice/app/layout.tsx'],
      ['storybook', '.storybook/decorators.tsx']
    ])('loads Inter as --font-inter in %s', (_assembly, file) => {
      const source = fs.readFileSync(path.join(uiRoot, file), 'utf8')

      expect(source).toMatch(
        /import \{[^}]*\bInter\b[^}]*\} from 'next\/font\/google'/
      )
      expect(source).toContain("variable: '--font-inter'")
      expect(source).not.toMatch(/noto/i)
    })
  })

  it('focus-visible ring draws a 2px focus-ring outline offset by 2px', () => {
    const outline = declOf(css, ':focus-visible', 'outline')

    expect(outline).toBe('2px solid var(--color-focus-ring)')
    expect(declOf(css, ':focus-visible', 'outline-offset')).toBe('2px')
    expect(resolveValue(outline, scopes.light)).toBe('2px solid #27272F')
    expect(resolveValue(outline, scopes.dark)).toBe('2px solid #FFFFFF')
    expect(declOf(css, ':focus:not(:focus-visible)', 'outline')).toBe('none')
  })

  it('reduced motion caps transitions and animations at 0.01ms', () => {
    const durations: Record<string, { value: string; important: boolean }> = {}
    css.walkAtRules('media', media => {
      if (!/prefers-reduced-motion:\s*reduce/.test(media.params)) return
      media.walkRules(rule => {
        if (!rule.selectors.includes('*')) return
        rule.walkDecls(/-duration$/, decl => {
          durations[decl.prop] = {
            value: decl.value,
            important: Boolean(decl.important)
          }
        })
      })
    })

    expect(durations['transition-duration']).toEqual({
      value: '0.01ms',
      important: true
    })
    expect(durations['animation-duration']).toEqual({
      value: '0.01ms',
      important: true
    })
  })

  it('disabled cursor is not-allowed for every disabled control', () => {
    const disabledCursors: string[] = []
    css.walkRules(rule => {
      if (!rule.selector.includes(':disabled')) return
      if (rule.selector.includes(':not(:disabled)')) return
      rule.walkDecls('cursor', decl => {
        disabledCursors.push(decl.value)
      })
    })

    expect(declOf(css, ":disabled, [aria-disabled='true']", 'cursor')).toBe(
      'not-allowed'
    )
    expect(disabledCursors.length).toBeGreaterThan(0)
    expect(disabledCursors.every(value => value === 'not-allowed')).toBe(true)
  })

  it('A40 spinner turns once per second (C5)', () => {
    const animation = declOf(css, '.animate-spinner', 'animation')
    let rotate: string | undefined
    css.walkAtRules('keyframes', keyframes => {
      if (keyframes.params !== 'spinner') return
      keyframes.walkDecls('transform', decl => {
        rotate = decl.value
      })
    })

    expect(resolveValue(animation, scopes.light)).toBe(
      'spinner 1s linear infinite'
    )
    expect(rotate).toBe('rotate(360deg)')
  })

  it('A40 spinner keeps turning, 2s per turn, under reduced motion (C7)', () => {
    const decls: Record<string, { value: string; important: boolean }> = {}
    let globalIndex = -1
    let spinnerIndex = -1
    css.walkAtRules('media', media => {
      if (!/prefers-reduced-motion:\s*reduce/.test(media.params)) return
      media.walkRules(rule => {
        if (rule.selectors.includes('*')) globalIndex = sourceIndex(css, rule)
        if (!rule.selectors.includes('[data-spinner]')) return
        spinnerIndex = sourceIndex(css, rule)
        rule.walkDecls(decl => {
          decls[decl.prop] = {
            value: decl.value,
            important: Boolean(decl.important)
          }
        })
      })
    })

    expect(decls['animation-duration']).toEqual({
      value: '2s',
      important: true
    })
    expect(decls['animation-iteration-count']).toEqual({
      value: 'infinite',
      important: true
    })
    // invariant: same layer and later than the `*` rule, so it wins the tie.
    expect(spinnerIndex).toBeGreaterThan(globalIndex)
  })

  it('panel breakpoint matches the token (C48)', () => {
    const rem = `${breakpoint.panel / 16}rem`
    const rule = ruleFor(css, 'panel:not-in-data-[viewport=mobile]:gap-4')

    expect(breakpoint.panel).toBe(768)
    expect(enclosingMedia(rule)).toBe(`(width >= ${rem})`)
  })

  it.each(Object.entries(AUTO_GAP))(
    'stack auto density resolves in CSS (C52): %s',
    (key, classes) => {
      const [app, panel, desktop] = classes.split(' ')
      const base = ruleFor(css, app)
      const [appPx, panelPx] = AUTO_MATRIX_PX[key] ?? []

      expect(gapOf(base)).toBe(`calc(var(--spacing) * ${(appPx ?? 0) / 4})`)
      expect(gapOf(ruleFor(css, panel ?? app))).toBe(
        `calc(var(--spacing) * ${(panelPx ?? 0) / 4})`
      )
      expect(enclosingMedia(base)).toBeUndefined()
      if (!panel || !desktop) return

      const wide = ruleFor(css, panel)
      const forcedDesktop = ruleFor(css, desktop)
      const panelGap = gapOf(wide)

      expect(enclosingMedia(wide)).toBe('(width >= 48rem)')
      expect(wide.selector).toContain(
        ':not(:where([data-viewport="mobile"]) *)'
      )
      expect(forcedDesktop.selector).toContain(
        ':where([data-viewport="desktop"])'
      )
      expect(enclosingMedia(forcedDesktop)).toBeUndefined()
      expect(gapOf(forcedDesktop)).toBe(panelGap)
      expect(gapOf(base)).not.toBe(panelGap)
      expect(sourceIndex(css, forcedDesktop)).toBeGreaterThan(
        sourceIndex(css, base)
      )
    }
  )

  // invariant: criterion 50 of `.tasks/figma-audit-molecules.md` replaces
  // the Lamb 0/12 App/Painel split: default options sit 12px apart in every
  // density, with no Painel-only class.
  it('M050 default radio options keep 12px in every density', () => {
    const options = densityOf(OPTIONS_GAP.default, 'row-gap')

    expect(options.appPx).toBe(12)
    expect(enclosingMedia(options.app)).toBeUndefined()
    expect(options.panel).toBeUndefined()
    expect(options.desktop).toBeUndefined()
  })

  it('radio density resolves in CSS (C42): card options keep 8px', () => {
    const card = densityOf(OPTIONS_GAP.card, 'gap')

    expect(card.appPx).toBe(8)
    expect(enclosingMedia(card.app)).toBeUndefined()
    expect(card.panel).toBeUndefined()
    expect(card.desktop).toBeUndefined()
  })

  // invariant: criterion 18 of `.tasks/figma-audit-atoms.md`: Figma Radio
  // rows keep 44px (10px padding) and 52px (6px) on both platforms.
  it.each([
    ['row min-height', RADIO_TOUCH_ROW, 'min-height', 44],
    ['row padding', RADIO_TOUCH_ROW, 'padding-block', 10],
    ['large row min-height', RADIO_TOUCH_ROW_LARGE, 'min-height', 52],
    ['large row padding', RADIO_TOUCH_ROW_LARGE, 'padding-block', 6]
  ] as const)(
    'A18 radio %s resolves to one value in every density',
    (_name, classes, prop, px) => {
      const density = densityOf(classes, prop)

      expect(density.appPx).toBe(px)
      expect(enclosingMedia(density.app)).toBeUndefined()
      expect(density.panel).toBeUndefined()
      expect(density.desktop).toBeUndefined()
    }
  )

  it.each([
    ['after:h-11', 'height', 44],
    ['after:w-11', 'width', 44],
    ['after:w-13', 'width', 52]
  ] as const)(
    'toggle row height resolves in CSS (C44): track touch area %s in any density',
    (utility, prop, px) => {
      const rule = ruleFor(css, utility)

      expect(spacingPx(declIn(rule, prop))).toBe(px)
      expect(enclosingMedia(rule)).toBeUndefined()
      expect(rule.selector).not.toContain('data-viewport')
    }
  )

  // invariant: O011 - Figma Date picker "dia 44" in every viewport (stage 4
  // replaced the 40px Painel day of lamb-molecules criterion 86).
  it.each(['width', 'height'])(
    'O011 datepicker day %s is 44px with no viewport variant',
    prop => {
      const rule = ruleFor(css, 'size-11')

      expect(DAY_SIZE).toBe('size-11')
      expect(spacingPx(declIn(rule, prop))).toBe(44)
      expect(enclosingMedia(rule)).toBeUndefined()
    }
  )

  it.each([
    [32, 'text-icon-32'],
    [48, 'text-icon-48']
  ] as const)('icon sizes 32 and 48 (C101): %s', (px, utility) => {
    const fontSize = declIn(ruleFor(css, utility), 'font-size')

    expect(icon.size[px]).toBe(px)
    expect(fontSize).toBeDefined()
    expect(resolveValue(fontSize ?? '', scopes.light)).toBe(`${px}px`)
  })

  // why: a `calc(var(--spacing) * n)` resolves to `0.25rem * n`; this turns
  // it into px so the expected values read as the task writes them.
  const remToPx = (value: string) =>
    value.replace(
      /([\d.]+)rem \* ([\d.]+)/g,
      (_, rem: string, steps: string) => `${Number(rem) * 16 * Number(steps)}px`
    )

  it.each(OVERLAY_GEOMETRY)(
    'overlay geometry resolves in CSS (C7, C18, C26, C27, C31): %s',
    (utility, prop, expected) => {
      const rule = rulesOfClass(css, utility)[0]
      if (!rule) throw new Error(`no rule for ${utility}`)
      const value = declIn(rule, prop)

      expect(value).toBeDefined()
      expect(remToPx(resolveValue(value ?? '', scopes.light))).toBe(expected)
      expect(enclosingMedia(rule)).toBeUndefined()
    }
  )

  it('layout size tokens (C1)', () => {
    expect(size).toEqual({
      drawer: 1000,
      drawerTablet: 620,
      sidebar: 240,
      sidebarCollapsed: 64,
      contentMax: 1440,
      taskCardHero: 138,
      taskCardSupport: 186
    })
    for (const [utility, prop, expected] of LAYOUT_SIZES) {
      // why: `ruleFor` matches by substring, and `.w-sidebar` is a prefix of
      // `.w-sidebar-collapsed`; this needs the exact selector.
      let found: Rule | undefined
      css.walkRules(candidate => {
        if (candidate.selectors.includes(`.${escapeClass(utility)}`))
          found = candidate
      })
      if (!found) throw new Error(`no rule for ${utility}`)
      const rule: Rule = found
      const value = declIn(rule, prop)

      expect(utility).not.toMatch(/[[\]]/)
      expect(value).toBeDefined()
      expect(resolveValue(value ?? '', scopes.light)).toBe(expected)
      expect(enclosingMedia(rule)).toBeUndefined()
    }
  })

  it('side menu width transition compiles (lamb-page-shell C7)', () => {
    const rule = ruleFor(css, 'transition-width')

    const value = declIn(rule, 'transition-property')

    expect(value).toBeDefined()
    expect(resolveValue(value ?? '', scopes.light)).toBe('width')
    expect(enclosingMedia(rule)).toBeUndefined()
  })

  it('stats grid (C34)', () => {
    const value = declIn(
      ruleFor(css, 'grid-cols-fill-55'),
      'grid-template-columns'
    )
    const resolved = resolveValue(value ?? '', scopes.light).replace(
      /\s+/g,
      ' '
    )
    const match = resolved.match(
      /^repeat\( ?auto-fit, minmax\(calc\((\d*\.?\d+)(rem|px) \* (\d+)\), 1fr\) ?\)$/
    )

    expect(match).not.toBeNull()
    const [, unit = '', kind, count = ''] = match ?? []
    const px = Number(unit) * (kind === 'rem' ? 16 : 1) * Number(count)
    // invariant: criterion 34 of `.tasks/lamb-page-shell.md`, Lamb's
    // `.lamb-grid-stats` minimum.
    expect(px).toBe(220)
  })

  // invariant: criterion 17 of `.tasks/lamb-overlays.md` as [App px, Painel
  // px], written apart from the Dialog density class lists.
  const DIALOG_DENSITY_PX: ReadonlyArray<
    [string, () => string, string, [number, number]]
  > = [
    [
      'header padding-top',
      () => DIALOG_HEADER_DENSITY,
      'padding-top',
      [20, 24]
    ],
    [
      'body padding-inline',
      () => DIALOG_BODY_DENSITY,
      'padding-inline',
      [20, 24]
    ],
    [
      'body padding-bottom',
      () => DIALOG_BODY_DENSITY,
      'padding-bottom',
      [20, 24]
    ],
    [
      'footer padding-top',
      () => DIALOG_FOOTER_DENSITY,
      'padding-top',
      [12, 16]
    ],
    [
      'footer padding-inline',
      () => DIALOG_FOOTER_DENSITY,
      'padding-inline',
      [20, 24]
    ],
    [
      'footer padding-bottom',
      () => DIALOG_FOOTER_DENSITY,
      'padding-bottom',
      [20, 24]
    ]
  ]

  it.each(DIALOG_DENSITY_PX)(
    'dialog density resolves in CSS (C17): %s',
    (_name, classes, prop, expected) => {
      expectAutoDensity(densityOf(classes(), prop), expected)
    }
  )

  // invariant: O008 - Figma Dialog header p24/16/8/24 in Painel; App keeps
  // its 20px inline padding (no criterion changes the App density).
  it.each([
    ['padding-right', 16],
    ['padding-left', 24],
    ['padding-top', 24]
  ] as const)('O008 dialog header %s resolves in Painel', (prop, panelPx) => {
    const tokens = DIALOG_HEADER_DENSITY.split(' ')
    const panelRule = tokens
      .filter(token => token.startsWith(PANEL_PREFIX))
      .map(token => ruleFor(css, token))
      .find(rule => declIn(rule, prop) !== undefined)
    const desktopRule = tokens
      .filter(token => token.startsWith(DESKTOP_PREFIX))
      .map(token => ruleFor(css, token))
      .find(rule => declIn(rule, prop) !== undefined)

    if (!panelRule || !desktopRule) throw new Error(`no Painel ${prop}`)
    expect(spacingPx(declIn(panelRule, prop))).toBe(panelPx)
    expect(spacingPx(declIn(desktopRule, prop))).toBe(panelPx)
    expect(enclosingMedia(panelRule)).toBe('(width >= 48rem)')
    expect(spacingPx(declIn(ruleFor(css, 'px-5'), 'padding-inline'))).toBe(20)
    expect(tokens).toContain('px-5')
  })

  it('dialog density resolves in CSS (C17): fixed 8px between header and body', () => {
    expect(spacingPx(declIn(ruleFor(css, 'pb-2'), 'padding-bottom'))).toBe(8)
    expect(spacingPx(declIn(ruleFor(css, 'pt-2'), 'padding-top'))).toBe(8)
  })

  it.each([
    ['flex-direction', 'flex-col', 'flex-row', 'column', 'row'],
    ['align-items', 'items-stretch', 'items-center', 'stretch', 'center'],
    ['width', '*:w-full', '*:w-auto', '100%', 'auto']
  ])(
    'dialog density resolves in CSS (C17): footer %s',
    (prop, appClass, panelClass, appValue, panelValue) => {
      const tokens = DIALOG_FOOTER_DENSITY.split(' ')
      const app = ruleFor(css, appClass)
      const panel = ruleFor(css, `${PANEL_PREFIX}${panelClass}`)
      const desktop = ruleFor(css, `${DESKTOP_PREFIX}${panelClass}`)

      expect(tokens).toEqual(
        expect.arrayContaining([
          appClass,
          `${PANEL_PREFIX}${panelClass}`,
          `${DESKTOP_PREFIX}${panelClass}`
        ])
      )
      expect(declIn(app, prop)).toBe(appValue)
      expect(enclosingMedia(app)).toBeUndefined()
      expect(declIn(panel, prop)).toBe(panelValue)
      expect(enclosingMedia(panel)).toBe('(width >= 48rem)')
      expect(panel.selector).toContain(
        ':not(:where([data-viewport="mobile"]) *)'
      )
      expect(declIn(desktop, prop)).toBe(panelValue)
      expect(enclosingMedia(desktop)).toBeUndefined()
      expect(desktop.selector).toContain(':where([data-viewport="desktop"])')
      expect(sourceIndex(css, desktop)).toBeGreaterThan(sourceIndex(css, app))
    }
  )

  it.each([
    [SHEET_FADE, 'sheet-fade 200ms ease-out', 'opacity', '0'],
    [SHEET_SLIDE, 'sheet-in 250ms ease-out', 'translate', '0 100%'],
    [
      DRAWER_SLIDE,
      'drawer-in 280ms cubic-bezier(0.32, 0.72, 0, 1)',
      'translate',
      '100% 0'
    ]
  ])(
    'overlay motion resolves in CSS (C35, drawer C14a): %s',
    (utility, animation, prop, from) => {
      const name = animation.split(' ')[0]
      const rule = ruleFor(css, utility)
      let start: string | undefined
      css.walkAtRules('keyframes', keyframes => {
        if (keyframes.params !== name) return
        keyframes.walkDecls(prop, decl => {
          start = decl.value
        })
      })

      expect(utility.startsWith('motion-safe:')).toBe(true)
      expect(enclosingMedia(rule)).toBe(
        '(prefers-reduced-motion: no-preference)'
      )
      // why: a long `@theme` value keeps its line break; whitespace is not
      // significant in `animation`.
      expect(
        resolveValue(declIn(rule, 'animation') ?? '', scopes.light).replace(
          /\s+/g,
          ' '
        )
      ).toBe(animation)
      expect(start).toBe(from)
    }
  )

  // invariant: criterion 42 of `.tasks/lamb-fields-lists.md` as [App value,
  // Painel value], written apart from the FilterBar class lists.
  const FILTERBAR_DENSITY: ReadonlyArray<
    [string, () => string, string, string, string, string, string]
  > = [
    [
      'chips row keeps one line',
      () => CHIPS_ROW_DENSITY,
      'flex-wrap',
      'flex-nowrap',
      'flex-wrap',
      'nowrap',
      'wrap'
    ],
    [
      'chip list keeps one line',
      () => CHIP_LIST_DENSITY,
      'flex-wrap',
      'flex-nowrap',
      'flex-wrap',
      'nowrap',
      'wrap'
    ],
    [
      'chip list scrolls sideways',
      () => CHIP_LIST_DENSITY,
      'overflow-x',
      'overflow-x-auto',
      'overflow-x-visible',
      'auto',
      'visible'
    ],
    [
      'search takes the whole row',
      () => SEARCH_DENSITY,
      'flex-basis',
      'basis-full',
      'basis-60',
      '100%',
      '240px'
    ],
    [
      'search drops its max width',
      () => SEARCH_DENSITY,
      'max-width',
      'max-w-none',
      'max-w-90',
      'none',
      '360px'
    ],
    [
      'counter loses its push',
      () => COUNT_DENSITY,
      'margin-left',
      'ml-0',
      'ml-auto',
      '0px',
      'auto'
    ]
  ]

  const pxOrRaw = (value: string | undefined) =>
    value?.startsWith('calc(var(--spacing)') || value === '0'
      ? `${spacingPx(value)}px`
      : value

  it.each(FILTERBAR_DENSITY)(
    'FilterBar app density (C42): %s',
    (_name, classes, prop, appClass, panelClass, appValue, panelValue) => {
      const tokens = classes().split(' ')
      const app = ruleFor(css, appClass)
      const panel = ruleFor(css, `${PANEL_PREFIX}${panelClass}`)
      const desktop = ruleFor(css, `${DESKTOP_PREFIX}${panelClass}`)

      expect(tokens).toEqual(
        expect.arrayContaining([
          appClass,
          `${PANEL_PREFIX}${panelClass}`,
          `${DESKTOP_PREFIX}${panelClass}`
        ])
      )
      expect(pxOrRaw(declIn(app, prop))).toBe(appValue)
      expect(enclosingMedia(app)).toBeUndefined()
      expect(pxOrRaw(declIn(panel, prop))).toBe(panelValue)
      expect(enclosingMedia(panel)).toBe('(width >= 48rem)')
      expect(panel.selector).toContain(
        ':not(:where([data-viewport="mobile"]) *)'
      )
      expect(pxOrRaw(declIn(desktop, prop))).toBe(panelValue)
      expect(enclosingMedia(desktop)).toBeUndefined()
      expect(desktop.selector).toContain(':where([data-viewport="desktop"])')
      expect(sourceIndex(css, desktop)).toBeGreaterThan(sourceIndex(css, app))
    }
  )

  it('FilterBar app density (C42): chips snap with proximity and hide the scrollbar', () => {
    const tokens = CHIP_LIST_DENSITY.split(' ')
    const snap = ruleFor(css, 'snap-x')
    const strictness = ruleFor(css, 'snap-proximity')
    const hidden = ruleFor(css, 'no-scrollbar')
    let webkitHidden: string | undefined
    // why: Tailwind keeps the utility's `&::-webkit-scrollbar` nested.
    hidden.walkRules(rule => {
      if (rule.selector === '&::-webkit-scrollbar')
        webkitHidden = declIn(rule, 'display')
    })

    expect(tokens).toEqual(
      expect.arrayContaining(['snap-x', 'snap-proximity', 'no-scrollbar'])
    )
    expect(
      declIn(snap, 'scroll-snap-type')?.replace(
        'var(--tw-scroll-snap-strictness)',
        declIn(strictness, '--tw-scroll-snap-strictness') ?? ''
      )
    ).toBe('x proximity')
    expect(declIn(hidden, 'scrollbar-width')).toBe('none')
    expect(webkitHidden).toBe('none')
    ;[snap, strictness, hidden].forEach(rule =>
      expect(enclosingMedia(rule)).toBeUndefined()
    )
  })

  it('List section spacing (C47)', () => {
    const rule = ruleForArbitrary(css, LIST_SECTION_GAP)
    document.body.innerHTML = [
      '<section data-list-section id="first"></section>',
      '<section data-list-section id="second"></section>',
      '<div></div><section data-list-section id="after-other"></section>'
    ].join('')
    document
      .querySelectorAll('section')
      .forEach(section => section.classList.add(LIST_SECTION_GAP))
    const matched = Array.from(document.querySelectorAll(rule.selector)).map(
      node => node.id
    )
    document.body.innerHTML = ''

    expect(rule.selector.startsWith('[data-list-section] + .')).toBe(true)
    expect(spacingPx(declIn(rule, 'margin-top'))).toBe(8)
    expect(enclosingMedia(rule)).toBeUndefined()
    expect(matched).toEqual(['second'])
  })

  it('Select focus ring (C7)', () => {
    const focus = (utility: string) =>
      ruleForArbitrary(css, `${SELECT_FOCUS_VARIANT}${utility}`)
    const width = focus('outline-2')
    const offset = focus('outline-offset-2')
    const color = focus('outline-focus-ring')
    const [border, ring, ringColor] = SELECT_OPEN_RING.map(utility =>
      ruleFor(css, utility)
    )

    ;[width, offset, color].forEach(rule => {
      expect(rule.selector).toContain(':has(')
      expect(rule.selector).toContain('[role=combobox]:focus-visible')
      expect(enclosingMedia(rule)).toBeUndefined()
    })
    expect(declIn(width, 'outline-width')).toBe('2px')
    expect(declIn(offset, 'outline-offset')).toBe('2px')
    expect(
      resolveValue(declIn(color, 'outline-color') ?? '', scopes.light)
    ).toBe('#27272F')
    expect(
      resolveValue(declIn(border, 'border-color') ?? '', scopes.light)
    ).toBe('#27272F')
    expect(declIn(ring, '--tw-ring-shadow')).toContain(
      '0 0 0 calc(1px + var(--tw-ring-offset-width))'
    )
    expect(
      resolveValue(declIn(ringColor, '--tw-ring-color') ?? '', scopes.light)
    ).toBe('#27272F')
  })

  it('skeleton pulse (C49)', () => {
    const rule = ruleFor(css, SKELETON_PULSE)
    const frames: Record<string, string> = {}
    css.walkAtRules('keyframes', keyframes => {
      if (keyframes.params !== 'skeleton-pulse') return
      keyframes.walkRules(frame => {
        frame.walkDecls(decl => {
          frames[`${frame.selector} ${decl.prop}`] = decl.value
        })
      })
    })

    expect(SKELETON_PULSE.startsWith('motion-safe:')).toBe(true)
    expect(enclosingMedia(rule)).toBe('(prefers-reduced-motion: no-preference)')
    expect(resolveValue(declIn(rule, 'animation') ?? '', scopes.light)).toBe(
      'skeleton-pulse 1.5s ease-in-out infinite'
    )
    expect(frames).toEqual({ '50% opacity': '0.5' })
  })
})

// why: the line px of a `line-height` that is either a token (`NNpx`) or a
// spacing step (`calc(0.25rem * N)`), the two shapes Typography uses.
const linePx = (value: string) => {
  const step = value.match(/calc\(0\.25rem \* ([\d.]+)\)/)
  if (step) return Number(step[1]) * 4
  const px = value.match(/^([\d.]+)px$/)
  if (px) return Number(px[1])
  throw new Error(`${value} is not a line height`)
}

// why: `ruleFor` matches by substring, so `.text-size-50` would also find
// `.text-size-500`; Typography needs the exact class.
const exactRule = (className: string) => {
  let found: Rule | undefined
  css.walkRules(rule => {
    if (rule.selectors.includes(`.${escapeClass(className)}`)) found = rule
  })
  if (!found) throw new Error(`no rule for ${className}`)
  return found
}

const sourceFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory())
      return entry.name === 'node_modules' ? [] : sourceFiles(full)
    return /\.(ts|tsx)$/.test(entry.name) ? [full] : []
  })

const APP_SOURCES = [
  path.join(uiRoot, 'src'),
  path.join(uiRoot, '.storybook'),
  path.join(uiRoot, '../../apps/backoffice/app')
]

describe('foundations (figma-audit-foundations)', () => {
  it('bg-page is only a screen background F05b', () => {
    const users = APP_SOURCES.flatMap(sourceFiles)
      .filter(file => !/\.(spec|stories)\.tsx?$/.test(file))
      .filter(file => /\bbg-page\b/.test(fs.readFileSync(file, 'utf8')))
      .map(file => path.relative(uiRoot, file))
      .sort()

    // why: the inline EmptyState (47:350, criterion 44 of figma-audit-molecules),
    // the TopBar (criterion 180) and the NavigationBar (criteria 76 and 79 of
    // figma-audit-organisms) are filled with Figma `bg/page`, not a grey block.
    expect(users).toEqual([
      '../../apps/backoffice/app/(access)/AccessPage/AccessPage.tsx',
      '.storybook/decorators.tsx',
      'src/components/molecules/EmptyState/EmptyState.tsx',
      'src/components/molecules/TopBar/TopBar.tsx',
      'src/components/organisms/NavigationBar/NavigationBar.tsx',
      'src/components/templates/Page/Page.tsx'
    ])
  })

  it('no 11px text size F06', () => {
    const users = APP_SOURCES.flatMap(sourceFiles)
      .filter(file => file !== __filename)
      .filter(file => /text-size-10(?!\d)/.test(fs.readFileSync(file, 'utf8')))
    let rule: Rule | undefined
    css.walkRules(candidate => {
      if (candidate.selector === '.text-size-10') rule = candidate
    })

    expect(Object.keys(typography.size)).not.toContain('10')
    expect(Math.min(...Object.values(typography.size))).toBe(12)
    expect(rule).toBeUndefined()
    expect(users).toEqual([])
  })

  it('default transition is 200ms F09', () => {
    expect(
      resolveValue(
        scopes.light.get('--default-transition-duration') ?? '',
        scopes.light
      )
    ).toBe('200ms')
  })

  it.each(TEXT_STYLES)(
    'typography variant matches Figma F24: %s',
    (variant, family, weight, sizePx, lineHeightPx, uppercase) => {
      const classes = Object.entries(TYPOGRAPHY_VARIANTS).find(
        ([name]) => name === variant
      )?.[1]
      if (!classes) throw new Error(`${variant} is not a variant`)
      const tokens = classes.split(' ')
      const decl = (prop: string) =>
        tokens
          .map(token => declIn(exactRule(token), prop))
          .filter((value): value is string => value !== undefined)
      const leading = tokens.find(token => token.startsWith('leading-'))
      const textToken = tokens.find(token => token.startsWith('text-'))
      if (!textToken) throw new Error(`${variant} has no size`)
      const size = declIn(exactRule(textToken), 'font-size') ?? ''
      const line = leading
        ? (declIn(exactRule(leading), 'line-height') ?? '')
        : (declIn(exactRule(textToken), 'line-height') ?? '')

      expect(decl('font-family')).toEqual([`var(--font-${family})`])
      expect(resolveValue(decl('font-weight')[0] ?? '', scopes.light)).toBe(
        weight
      )
      expect(resolveValue(size, scopes.light)).toBe(`${sizePx}px`)
      expect(linePx(resolveValue(line, scopes.light))).toBe(lineHeightPx)
      expect(decl('text-transform')).toEqual(uppercase ? ['uppercase'] : [])
    }
  )

  it.each(LAYOUT_VARS)(
    'layout token %s resolves per mode F28',
    (name, panelPx, appPx) => {
      expect(resolveValue(`var(--${name})`, scopes.light)).toBe(`${panelPx}px`)
      expect(resolveValue(`var(--${name})`, scopes.appLight)).toBe(`${appPx}px`)
    }
  )

  it.each(LAYOUT_VARS)(
    'layout utility p-%s resolves its variable F28',
    (name, panelPx, appPx) => {
      const value = declIn(ruleFor(css, `p-${name}`), 'padding') ?? ''

      expect(value).toBe(`var(--spacing-${name})`)
      expect(resolveValue(value, scopes.light)).toBe(`${panelPx}px`)
      expect(resolveValue(value, scopes.appLight)).toBe(`${appPx}px`)
    }
  )

  it('layout modes F28: Tablet and Mobile values in the tokens', () => {
    expect(layout.panelTablet).toMatchObject({
      paddingLarge: 32,
      paddingDefault: 24,
      gapLarge: 32,
      gapDefault: 24,
      textGapDefault: 4
    })
    expect(layout.panelMobile).toMatchObject({
      paddingLarge: 24,
      paddingDefault: 16,
      gapLarge: 24,
      gapDefault: 16,
      textGapDefault: 4
    })
    expect(Object.keys(layout)).toEqual([
      'panelDesktop',
      'panelTablet',
      'panelMobile',
      'app'
    ])
  })

  it('motion and layer tokens F29', () => {
    expect(motion).toEqual({
      duration: { fast: 150, base: 200, slow: 280 },
      easing: { panel: 'cubic-bezier(0.32, 0.72, 0, 1)' }
    })
    expect(layer).toEqual({
      drawer: 41,
      dialog: 50,
      floating: 52,
      sheet: 55,
      toast: 60
    })
  })

  it('ease-panel and motion durations F29', () => {
    const ease = declIn(
      ruleFor(css, 'ease-panel'),
      'transition-timing-function'
    )

    expect(resolveValue(ease ?? '', scopes.light)).toBe(
      'cubic-bezier(0.32, 0.72, 0, 1)'
    )
    expect(
      ['fast', 'base', 'slow'].map(step =>
        resolveValue(`var(--motion-duration-${step})`, scopes.light)
      )
    ).toEqual(['150ms', '200ms', '280ms'])
  })

  it('layer literals are pinned F30', () => {
    expect(LAYER).toEqual({
      drawer: 'z-41',
      dialog: 'z-50',
      floating: 'z-52',
      sheet: 'z-55',
      toast: 'z-60'
    })
    expect(layer).toEqual({
      drawer: 41,
      dialog: 50,
      floating: 52,
      sheet: 55,
      toast: 60
    })
  })

  it.each([
    ['from-brand-gradient-start', '--tw-gradient-from', '#0158E5'],
    ['to-brand-gradient-end', '--tw-gradient-to', '#007EEC']
  ])(
    'gradient utility %s resolves the brand colour F18',
    (utility, prop, hex) => {
      const value = declIn(exactRule(utility), prop) ?? ''

      for (const key of ['light', 'dark', 'appLight', 'appDark'] as const)
        expect(resolveValue(value, scopes[key]).toUpperCase()).toBe(hex)
    }
  )

  it('layer classes match tokens F30', () => {
    for (const [name, className] of Object.entries(LAYER)) {
      const token = Object.entries(layer).find(([key]) => key === name)?.[1]

      expect(className).toBe(`z-${token}`)
      expect(declIn(ruleFor(css, className), 'z-index')).toBe(`${token}`)
    }
  })

  // invariant: criteria 58, 82 and 83 of `.tasks/figma-audit-atoms.md`
  // (Figma Pulse dot 14287:2328, Scroll bar 154:2022).
  it('A58 the pulse ring grows 0.4 to 1.25 and fades in 2s cycles', () => {
    const animation = declOf(css, '.animate-pulse-ring', 'animation')
    const frames: Record<string, Record<string, string>> = {}
    css.walkAtRules('keyframes', keyframes => {
      if (keyframes.params !== 'pulse-ring') return
      keyframes.walkRules(rule => {
        const decls: Record<string, string> = {}
        rule.walkDecls(decl => {
          decls[decl.prop] = decl.value
        })
        frames[rule.selector.replace(/\s+/g, '')] = decls
      })
    })

    expect(resolveValue(animation, scopes.light)).toBe(
      'pulse-ring 2s ease-out infinite'
    )
    expect(frames['0%']).toEqual({ transform: 'scale(0.4)', opacity: '0.5' })
    expect(frames['80%,100%']).toEqual({
      transform: 'scale(1.25)',
      opacity: '0'
    })
  })

  it('A58 the pulse ring rests at 24% under reduced motion', () => {
    const decls: Record<string, string> = {}
    css.walkAtRules('media', media => {
      if (!/prefers-reduced-motion:\s*reduce/.test(media.params)) return
      media.walkRules(rule => {
        if (!rule.selectors.includes('[data-pulse-ring]')) return
        rule.walkDecls(decl => {
          decls[decl.prop] = decl.value
        })
      })
    })

    expect(decls).toEqual({ animation: 'none', opacity: '0.24' })
  })

  it.each([
    ['light', '#F0F0F2'],
    ['dark', '#101015'],
    ['appLight', '#F0F0F2'],
    ['appDark', '#101015']
  ] as const)('A82 surface-002 resolves in %s to %s', (mode, hex) => {
    expect(
      resolveValue('var(--color-surface-002)', scopes[mode]).toUpperCase()
    ).toBe(hex)
  })

  it('A83 the scrollbar utility styles a 12px track and a hover thumb', () => {
    const rules = new Map<string, Record<string, string>>()
    css.walkRules(rule => {
      if (!rule.selector.includes('.scrollbar')) return
      const decls: Record<string, string> = {}
      rule.each(node => {
        if (node.type === 'decl')
          decls[node.prop] = node.value.replace(/\s+/g, '')
      })
      rules.set(rule.selector.replace(/\s+/g, ' '), decls)
    })
    const exact = (selector: string) => rules.get(selector) ?? {}

    expect(exact('.scrollbar::-webkit-scrollbar')).toEqual({
      width: 'calc(var(--spacing)*3)',
      height: 'calc(var(--spacing)*3)'
    })
    expect(resolveValue('var(--spacing)', scopes.light)).toBe('0.25rem')
    expect(exact('.scrollbar::-webkit-scrollbar-track')).toEqual({
      background: 'var(--color-surface-002)',
      'border-radius': 'calc(infinity*1px)'
    })
    expect(exact('.scrollbar::-webkit-scrollbar-thumb')).toEqual({
      background: 'transparent',
      'border-radius': 'calc(infinity*1px)'
    })
    expect(
      exact(
        '.scrollbar:hover::-webkit-scrollbar-thumb, .scrollbar:focus-within::-webkit-scrollbar-thumb'
      ).background
    ).toBe('var(--color-neutral-33)')
  })

  it('A83 Firefox gets the thin standard scrollbar in the same colours', () => {
    let standard: Record<string, string> = {}
    css.walkAtRules('supports', supports => {
      if (!/not selector\(::-webkit-scrollbar\)/.test(supports.params)) return
      supports.walkDecls(decl => {
        standard = {
          ...standard,
          [decl.prop +
          '@' +
          (decl.parent && 'selector' in decl.parent
            ? String(decl.parent.selector)
            : '')]: decl.value
        }
      })
    })
    const values = Object.entries(standard)

    expect(values.find(([key]) => key.startsWith('scrollbar-width'))?.[1]).toBe(
      'thin'
    )
    expect(
      values
        .filter(([key]) => key.startsWith('scrollbar-color'))
        .map(([, value]) => value)
    ).toEqual(
      expect.arrayContaining([
        'transparent var(--color-surface-002)',
        'var(--color-neutral-33) var(--color-surface-002)'
      ])
    )
  })

  // invariant: criterion 31 of `.tasks/figma-audit-atoms.md` - the off thumb
  // carries Figma `elevation/low/bottom` (Toggle 14291:327, read 19/11/2026:
  // y1 blur2 #1018280A + y4 blur12 #1018280F), which is `low-bottom-24`.
  it('A31 the toggle thumb shadow compiles to the Figma low elevation', async () => {
    const source = fs.readFileSync(
      path.join(__dirname, 'components/atoms/Toggle/Toggle.tsx'),
      'utf8'
    )
    const thumbShadow = classLiteralsOf(source).find(name =>
      name.startsWith('shadow-elevation-')
    )
    const root = await buildCss([thumbShadow ?? ''])
    const selector = `.${thumbShadow ?? ''}`

    expect(thumbShadow).toBe('shadow-elevation-low-bottom-24')
    expect(declOf(root, selector, 'box-shadow')).toContain('var(--tw-shadow)')
    expect(
      resolveValue(declOf(root, selector, '--tw-shadow'), scopes.light)
    ).toBe('0px 1px 2px 0 #1018280A, 0px 4px 12px 0 #1018280F')
  })

  // invariant: criteria 91 and 92 of `.tasks/figma-audit-atoms.md` - the
  // pressed rule has the hover rule's specificity, so it wins on press only
  // when it comes later in the CSS; both classes must exist in the source.
  it.each([
    [
      'A91',
      'components/atoms/Radio/Radio.tsx',
      'not-disabled:not-checked:group-hover:border-neutral-83',
      'not-disabled:not-checked:group-active:border-control',
      'var(--border-color-control)'
    ],
    [
      'A92',
      'components/atoms/Radio/Radio.tsx',
      'hover:border-neutral-33',
      'active:border-default',
      'var(--border-color-default)'
    ],
    [
      'A92',
      'components/atoms/Checkbox/Checkbox.tsx',
      'hover:border-neutral-33',
      'active:border-default',
      'var(--border-color-default)'
    ]
  ] as const)(
    '%s %s: the pressed border compiles after the hover border',
    async (_tag, file, hover, pressed, color) => {
      const source = fs.readFileSync(path.join(__dirname, file), 'utf8')
      const root = await buildCss([hover, pressed])
      const order: Rule[] = []
      root.walkRules(rule => {
        order.push(rule)
      })
      const pressedRule = ruleFor(root, pressed)

      expect(classLiteralsOf(source)).toEqual(
        expect.arrayContaining([hover, pressed])
      )
      expect(declOf(root, pressedRule.selector, 'border-color')).toBe(color)
      expect(order.indexOf(pressedRule)).toBeGreaterThan(
        order.indexOf(ruleFor(root, hover))
      )
    }
  )

  // invariant: criterion 93 - the user kept `elevation/high/bottom` over the
  // loose black two-layer shadow of Figma node 12967:2756 (task, Decided).
  it('A93 the tooltip shadow compiles to the high bottom elevation', async () => {
    const source = fs.readFileSync(
      path.join(__dirname, 'components/atoms/Tooltip/Tooltip.tsx'),
      'utf8'
    )
    const shadow = classLiteralsOf(source).find(name =>
      name.startsWith('shadow-')
    )
    const root = await buildCss([shadow ?? ''])
    const selector = `.${shadow ?? ''}`

    expect(shadow).toBe('shadow-elevation-high-bottom')
    expect(declOf(root, selector, 'box-shadow')).toContain('var(--tw-shadow)')
    expect(
      resolveValue(declOf(root, selector, '--tw-shadow'), scopes.light)
    ).toBe('0px 2px 4px 0 #1018280A, 0px 10px 28px 0 #10182814')
  })

  // invariant: criterion 97 - the FilterChip presses to Figma `neutral/a40`
  // through the `neutral-a40` alias, #A3ACBD at 40% in the four modes.
  it('A97 the FilterChip pressed fill compiles to the neutral/a40 alias', async () => {
    const source = fs.readFileSync(
      path.join(__dirname, 'components/atoms/FilterChip/FilterChip.tsx'),
      'utf8'
    )
    const pressed = [
      'not-disabled:active:bg-neutral-a40',
      'active:bg-neutral-a40'
    ]
    const root = await buildCss(pressed)
    const modes = collectScopes(root)
    const fills = pressed.map(className => {
      let fill: string | undefined
      ruleFor(root, className).walkDecls('background-color', decl => {
        fill = decl.value
      })
      return fill
    })

    expect(classLiteralsOf(source)).toEqual(expect.arrayContaining(pressed))
    expect(source).not.toContain('neutral-alpha/40')
    expect(fills).toEqual([
      'var(--color-neutral-a40)',
      'var(--color-neutral-a40)'
    ])
    // hazard: Tailwind declares a theme colour that uses color-mix twice:
    // an opaque fallback and, under `@supports`, the value browsers apply.
    let mixed = ''
    root.walkDecls('--color-neutral-a40', decl => {
      const parent = decl.parent
      if (parent?.type === 'atrule' && 'params' in parent)
        if (String(parent.params).includes('color-mix')) mixed = decl.value
    })
    expect(mixed).toBe('color-mix(in srgb, var(--grey-alpha) 40%, transparent)')
    expect(
      (['light', 'dark', 'appLight', 'appDark'] as const).map(key =>
        resolveValue(mixed, modes[key])
      )
    ).toEqual(Array(4).fill('color-mix(in srgb, #A3ACBD 40%, transparent)'))
  })

  // invariant: criterion 102 - the large labels of Checkbox, Radio and
  // Toggle take `f1` and drop `leading-8`; f1 compiles to 18px over 28px.
  it('A102 the large label style compiles to 18/28', async () => {
    const sources = [
      'components/atoms/Checkbox/Checkbox.tsx',
      'components/atoms/Radio/Radio.tsx',
      'components/atoms/Toggle/Toggle.tsx'
    ].map(file => fs.readFileSync(path.join(__dirname, file), 'utf8'))
    const f1 = TYPOGRAPHY_VARIANTS.f1.split(' ')
    const root = await buildCss(f1)
    const modes = collectScopes(root)
    const declOfClass = (className: string, prop: string) => {
      let value = ''
      ruleFor(root, className).walkDecls(prop, decl => {
        value = decl.value
      })
      return value
    }

    sources.forEach(source => {
      expect(source).toContain('TYPOGRAPHY_VARIANTS.f1')
      expect(classLiteralsOf(source)).not.toContain('leading-8')
    })
    expect(f1).toEqual(['font-sans', 'font-medium', 'text-size-100'])
    expect(
      resolveValue(declOfClass('text-size-100', 'font-size'), modes.light)
    ).toBe('18px')
    expect(
      resolveValue(declOfClass('text-size-100', 'line-height'), modes.light)
    ).toBe('28px')
  })

  // invariant: criterion 89 of `.tasks/figma-audit-atoms.md` - every utility
  // class the stage-2 atoms write compiles against the real `styles.css`, so
  // a class with no rule (a token name that does not exist) fails here.
  it.each(STAGE_2_SOURCES)(
    'A89 every class literal in %s generates CSS',
    async file => {
      const source = fs.readFileSync(path.join(__dirname, file), 'utf8')
      const classes = classLiteralsOf(source)
      const root = await buildCss(classes)
      const missing = classes.filter(className => {
        // invariant: the escaped class must end where the selector's class
        // ends, so a missing class that prefixes a real one still fails.
        const escaped = `.${escapeClass(className).replace(/!/g, '\\!')}`
        const exact = new RegExp(
          `(^|[\\s,>+~(])${escaped.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')}(?![\\w\\\\-])`
        )
        let found = false
        root.walkRules(rule => {
          if (rule.selectors.some(selector => exact.test(selector)))
            found = true
        })
        return !found
      })

      expect(classes.length).toBeGreaterThan(0)
      expect(missing).toEqual([])
    }
  )
})

// invariant: the escaped class must end where the selector's class ends,
// so a missing class that prefixes a real one still fails (A89 pattern).
const rulesOfClass = (root: Root, className: string) => {
  const escaped = `.${escapeClass(className).replace(/!/g, '\\!')}`
  const exact = new RegExp(
    `(^|[\\s,>+~(])${escaped.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')}(?![\\w\\\\-])`
  )
  const found: Rule[] = []
  root.walkRules(rule => {
    if (rule.selectors.some(selector => exact.test(selector))) found.push(rule)
  })
  return found
}

const declOfClass = (root: Root, className: string, prop: string) =>
  rulesOfClass(root, className)
    .map(rule => declIn(rule, prop))
    .find(value => value !== undefined)

// why: the theme spacing and radius resolve to rem (`calc(0.25rem * n)`);
// the Figma value is that length at the 16px root size.
const toPx = (value: string) => {
  const scaled = value.match(/^calc\(([\d.]+)rem \* ([\d.]+)\)$/)
  if (scaled) return `${Number(scaled[1]) * Number(scaled[2]) * 16}px`
  const rem = value.match(/^([\d.]+)rem$/)
  return rem ? `${Number(rem[1]) * 16}px` : value
}

describe('molecules (figma-audit-molecules)', () => {
  // invariant: the class proofs of criteria 2-28 of
  // `.tasks/figma-audit-molecules.md` as [tag, class, property, Painel Light
  // value]; each class must compile against the real `styles.css` and
  // resolve to the Figma value (stage-1 semantic table, 4px spacing unit).
  const LOT_1_CLASSES: ReadonlyArray<[string, string, string, string]> = [
    ['M002', 'text-secondary', 'color', '#686F7A'],
    ['M002', 'text-danger', 'color', '#AA2511'],
    ['M002', 'text-positive', 'color', '#1F7534'],
    ['M005', 'h-10', 'height', '40px'],
    ['M005', 'rounded-lg', 'border-radius', '8px'],
    ['M005', 'px-3', 'padding-inline', '12px'],
    ['M005', 'py-1.5', 'padding-block', '6px'],
    ['M006', 'border-emphasis', 'border-color', '#C1C8D3'],
    [
      'M007',
      'hover:not-focus-within:border-default',
      'border-color',
      '#DEE1E8'
    ],
    ['M008', 'border-danger-solid', 'border-color', '#E03116'],
    ['M008', 'ring-danger-solid', '--tw-ring-color', '#E03116'],
    ['M008', 'ring-1', '--tw-ring-shadow', '1px'],
    ['M009', 'border-positive-solid', 'border-color', '#1F7534'],
    ['M009', 'ring-positive-solid', '--tw-ring-color', '#1F7534'],
    ['M010', 'border-transparent', 'border-color', 'transparent'],
    ['M010', 'bg-subtle', 'background-color', '#A3ACBD1A'],
    ['M010', 'text-disabled', 'color', '#A3ACBD'],
    ['M010', 'placeholder:text-disabled', 'color', '#A3ACBD'],
    ['M010', 'data-[disabled=true]:text-disabled', 'color', '#A3ACBD'],
    ['M011', 'focus-within:border-focus-ring', 'border-color', '#27272F'],
    ['M011', 'focus-within:ring-focus-ring', '--tw-ring-color', '#27272F'],
    ['M011', 'text-primary', 'color', '#27272F'],
    ['M012', 'placeholder:text-placeholder', 'color', '#868F9D'],
    ['M013', 'text-icon-20!', 'font-size', '20px'],
    ['M013', 'text-icon-24!', 'font-size', '24px'],
    ['M013', 'text-icon-28!', 'font-size', '28px'],
    ['M014', 'font-medium', 'font-weight', '500'],
    ['M015', 'text-size-25', 'font-size', '12px'],
    ['M015', 'text-size-25', 'line-height', '16px'],
    ['M015', 'text-size-75', 'font-size', '16px'],
    ['M015', 'text-size-75', 'line-height', '24px'],
    ['M015', 'font-normal', 'font-weight', '400'],
    ['M015', 'gap-1', 'gap', '4px'],
    ['M016', 'ml-auto', 'margin-left', 'auto'],
    ['M017', 'text-icon-16!', 'font-size', '16px'],
    ['M017', 'text-icon-18!', 'font-size', '18px'],
    ['M018', 'text-size-50', 'font-size', '14px'],
    ['M018', 'text-size-50', 'line-height', '16px'],
    ['M019', 'text-danger', 'color', '#AA2511'],
    ['M019', 'text-positive', 'color', '#1F7534'],
    ['M020', 'border-default', 'border-color', '#DEE1E8'],
    ['M020', 'bg-surface', 'background-color', '#FEFEFE'],
    [
      'M021',
      'hover:not-focus-within:bg-hover',
      'background-color',
      '#A3ACBD1A'
    ],
    ['M022', 'focus-within:bg-subtle', 'background-color', '#A3ACBD1A'],
    ['M022', 'ring-danger-solid', '--tw-ring-color', '#E03116'],
    ['M023', 'text-size-100', 'font-size', '18px'],
    ['M023', 'text-size-100', 'line-height', '28px'],
    ['M024', 'rounded-xl', 'border-radius', '12px'],
    ['M024', 'p-1', 'padding', '4px'],
    ['M025', 'min-h-11', 'min-height', '44px'],
    ['M025', 'py-2', 'padding-block', '8px'],
    ['M025', 'leading-5', 'line-height', '20px']
  ]

  it.each(LOT_1_CLASSES)(
    '%s the class %s generates %s with the Figma value',
    async (_tag, className, prop, expected) => {
      const root = await buildCss([className])
      const value = declOfClass(root, className, prop) ?? ''

      expect(rulesOfClass(root, className).length).toBeGreaterThan(0)
      expect(value).not.toBe('')
      // why: the ring shadow chains Tailwind's own unset variables; its
      // width is the literal `1px` inside the declaration.
      if (prop === '--tw-ring-shadow') expect(value).toContain(expected)
      else
        expect(
          toPx(
            resolveValue(value, collectScopes(root).light).trim()
          ).toUpperCase()
        ).toBe(expected.toUpperCase())
    }
  )

  // invariant: the class proofs of criteria 32-92 (lot 2) as [tag, class,
  // property, Painel Light value]: stage-1 semantic table, @church/tokens
  // ramps where Figma binds a ramp, 4px spacing unit.
  const LOT_2_CLASSES: ReadonlyArray<[string, string, string, string]> = [
    ['M032', 'text-size-75', 'font-size', '16px'],
    ['M032', 'text-size-75', 'line-height', '24px'],
    ['M032', 'font-medium', 'font-weight', '500'],
    ['M032', 'text-positive', 'color', '#1F7534'],
    ['M032', 'text-attention', 'color', '#5B4801'],
    ['M032', 'text-danger', 'color', '#AA2511'],
    ['M032', 'text-primary', 'color', '#27272F'],
    ['M033', 'text-size-50', 'font-size', '14px'],
    ['M033', 'leading-5', 'line-height', '20px'],
    ['M033', 'text-secondary', 'color', '#686F7A'],
    ['M034', 'border-green-17', 'border-color', '#AFE9BE'],
    ['M034', 'border-yellow-17', 'border-color', '#FFDF6D'],
    ['M034', 'border-red-17', 'border-color', '#FCCBC4'],
    ['M034', 'border-default', 'border-color', '#DEE1E8'],
    ['M034', 'bg-surface', 'background-color', '#FEFEFE'],
    ['M035', 'text-green-83', 'color', '#1F7534'],
    ['M035', 'text-yellow-83', 'color', '#886A01'],
    ['M035', 'text-red-67', 'color', '#E03116'],
    ['M035', 'text-icon-20!', 'font-size', '20px'],
    ['M036', 'size-8.5', 'width', '34px'],
    ['M036', 'size-8.5', 'height', '34px'],
    ['M036', 'p-2', 'padding', '8px'],
    ['M036', 'text-icon-18!', 'font-size', '18px'],
    ['M037', 'w-68!', 'width', '272px'],
    ['M037', 'p-3!', 'padding', '12px'],
    ['M037', 'rounded-10!', 'border-radius', '10px'],
    ['M037', 'bg-surface!', 'background-color', '#FEFEFE'],
    ['M037', 'border-default!', 'border-color', '#DEE1E8'],
    ['M037', 'shadow-elevation-low-bottom-24!', '--tw-shadow', '0px 4px 12px'],
    ['M038', 'font-semibold', 'font-weight', '600'],
    ['M038', 'text-size-25', 'font-size', '12px'],
    ['M039', 'text-yellow-33', 'color', '#F4BF01'],
    ['M039', 'gap-3', 'gap', '12px'],
    ['M044', 'border-dashed', 'border-style', 'dashed'],
    ['M044', 'rounded-xl', 'border-radius', '12px'],
    ['M044', 'bg-page', 'background-color', '#FEFEFE'],
    ['M044', 'p-6', 'padding', '24px'],
    ['M044', 'p-4', 'padding', '16px'],
    ['M044', 'size-12', 'width', '48px'],
    ['M044', 'size-10', 'width', '40px'],
    ['M044', 'text-icon-24!', 'font-size', '24px'],
    ['M044', 'gap-4', 'gap', '16px'],
    ['M049', 'text-disabled', 'color', '#A3ACBD'],
    ['M050', 'gap-y-3', 'row-gap', '12px'],
    ['M052', 'border-b', 'border-bottom-width', '1px'],
    ['M052', 'gap-1', 'gap', '4px'],
    ['M053', 'h-10.5', 'height', '42px'],
    ['M053', 'h-9', 'height', '36px'],
    ['M053', 'px-3', 'padding-inline', '12px'],
    ['M053', 'rounded-lg', 'border-radius', '8px'],
    ['M053', 'h-0.5', 'height', '2px'],
    ['M053', 'rounded-sm', 'border-radius', '4px'],
    ['M054', 'bg-action-primary', 'background-color', '#27272F'],
    ['M055', 'group-hover:bg-hover', 'background-color', '#A3ACBD1A'],
    ['M055', 'group-hover:text-primary', 'color', '#27272F'],
    ['M056', 'bg-subtle', 'background-color', '#A3ACBD1A'],
    ['M056', 'rounded-2xl', 'border-radius', '16px'],
    ['M056', 'gap-2', 'gap', '8px'],
    ['M056', 'min-h-28', 'min-height', '112px'],
    ['M057', 'text-number-large', 'font-size', '32px'],
    ['M057', 'text-number-medium', 'font-size', '24px'],
    ['M058', 'pr-6', 'padding-right', '24px'],
    ['M059', 'text-size-50', 'font-size', '14px'],
    ['M059', 'leading-5', 'line-height', '20px'],
    ['M059', 'font-normal', 'font-weight', '400'],
    ['M059', 'text-secondary', 'color', '#686F7A'],
    ['M061', 'min-h-10', 'min-height', '40px'],
    ['M061', 'min-w-10', 'min-width', '40px'],
    ['M061', 'inset-ring-action-primary', '--tw-inset-ring-color', '#27272F'],
    ['M062', 'w-16', 'width', '64px'],
    ['M062', 'w-17', 'width', '68px'],
    ['M066', 'px-2', 'padding-inline', '8px'],
    ['M066', 'py-1', 'padding-block', '4px'],
    ['M066', 'rounded-10', 'border-radius', '10px'],
    ['M067', 'hover:bg-hover', 'background-color', '#A3ACBD1A'],
    ['M069', 'h-25', 'height', '100px'],
    ['M069', 'bg-hover', 'background-color', '#A3ACBD1A'],
    ['M071', 'max-w-180', 'max-width', '720px'],
    ['M072', 'h-8', 'height', '32px'],
    ['M072', 'border-control', 'border-color', '#868F9D'],
    ['M072', 'text-on-primary', 'color', '#FFFFFF'],
    ['M074', 'size-6', 'width', '24px'],
    ['M074', 'w-39', 'width', '156px'],
    ['M074', 'h-3', 'height', '12px'],
    ['M074', 'h-3.5', 'height', '14px'],
    ['M074', 'w-26', 'width', '104px'],
    ['M074', 'h-2.5', 'height', '10px'],
    ['M075', 'w-33.5', 'width', '134px'],
    ['M075', 'h-6', 'height', '24px'],
    ['M075', 'w-36', 'width', '144px'],
    ['M075', 'h-4.75', 'height', '19px'],
    ['M078', 'hover:bg-subtle-hover', 'background-color', '#A3ACBD33'],
    ['M078', 'focus-visible:outline-focus-ring', 'outline-color', '#27272F'],
    ['M079', 'border-strong', 'border-color', '#A3ACBD'],
    ['M079', 'top-4', 'top', '16px'],
    ['M079', 'top-3', 'top', '12px'],
    ['M092', 'gap-3.5', 'gap', '14px']
  ]

  it.each(LOT_2_CLASSES)(
    '%s the class %s generates %s with the Figma value',
    async (_tag, className, prop, expected) => {
      const root = await buildCss([className])
      const value = declOfClass(root, className, prop) ?? ''

      expect(rulesOfClass(root, className).length).toBeGreaterThan(0)
      expect(value).not.toBe('')
      // why: a shadow chains Tailwind's own unset variables; its geometry is
      // the literal inside the resolved declaration.
      if (prop === '--tw-shadow')
        expect(
          resolveValue(value, collectScopes(root).light).replace(/\s+/g, ' ')
        ).toContain(expected)
      else
        expect(
          toPx(
            resolveValue(value, collectScopes(root).light).trim()
          ).toUpperCase()
        ).toBe(expected.toUpperCase())
    }
  )

  // invariant: the class proofs of criteria 99-205 (lot 3, new components)
  // as [tag, class, property, Painel Light value]: stage-1 semantic table,
  // layout collection (Painel Desktop), 4px spacing unit.
  const LOT_3_CLASSES: ReadonlyArray<[string, string, string, string]> = [
    ['M099', 'p-layout-padding-small', 'padding', '16px'],
    ['M099', 'gap-3', 'gap', '12px'],
    ['M099', 'rounded-xl', 'border-radius', '12px'],
    ['M099', 'bg-surface', 'background-color', '#FEFEFE'],
    ['M099', 'border-default', 'border-color', '#DEE1E8'],
    ['M099', 'gap-1', 'gap', '4px'],
    ['M099', 'text-size-75', 'font-size', '16px'],
    ['M099', 'text-size-50', 'font-size', '14px'],
    ['M099', 'text-secondary', 'color', '#686F7A'],
    ['M101', 'border-action-primary', 'border-color', '#27272F'],
    ['M101', 'inset-ring-action-primary', '--tw-inset-ring-color', '#27272F'],
    ['M101', 'hover:bg-hover', 'background-color', '#A3ACBD1A'],
    ['M101', 'bg-disabled', 'background-color', '#DEE1E8'],
    ['M101', 'has-focus-visible:outline-2', 'outline-width', '2px'],
    ['M101', 'has-focus-visible:outline-offset-2', 'outline-offset', '2px'],
    [
      'M101',
      'has-focus-visible:outline-focus-ring',
      'outline-color',
      '#27272F'
    ],
    ['M101', '**:focus-visible:outline-none', 'outline-style', 'none'],
    ['M102', 'gap-3', 'gap', '12px'],
    ['M102', '*:flex-1', 'flex', '1'],
    ['M102', '*:basis-0', 'flex-basis', '0px'],
    ['M104', 'min-h-12', 'min-height', '48px'],
    ['M104', 'py-2', 'padding-block', '8px'],
    ['M104', 'px-3', 'padding-inline', '12px'],
    ['M104', 'gap-1', 'gap', '4px'],
    ['M104', 'border-control', 'border-color', '#868F9D'],
    ['M104', 'border-emphasis', 'border-color', '#C1C8D3'],
    ['M104', 'text-icon-24!', 'font-size', '24px'],
    ['M105', 'h-6', 'height', '24px'],
    ['M105', 'pl-2', 'padding-left', '8px'],
    ['M105', 'pr-1', 'padding-right', '4px'],
    ['M105', 'rounded-md', 'border-radius', '6px'],
    ['M105', 'bg-selected', 'background-color', '#A3ACBD33'],
    ['M105', 'size-5', 'width', '20px'],
    ['M105', 'text-icon-16!', 'font-size', '16px'],
    ['M106', 'placeholder:text-placeholder', 'color', '#868F9D'],
    ['M107', 'p-1', 'padding', '4px'],
    ['M107', 'shadow-elevation-high-bottom', '--tw-shadow', '0px 10px 28px'],
    ['M107', 'z-52', 'z-index', '52'],
    ['M107', 'h-10', 'height', '40px'],
    ['M107', 'gap-2', 'gap', '8px'],
    ['M107', 'rounded-lg', 'border-radius', '8px'],
    ['M107', 'bg-hover', 'background-color', '#A3ACBD1A'],
    ['M107', 'text-icon-20!', 'font-size', '20px'],
    ['M110', 'h-12', 'height', '48px'],
    [
      'M110',
      'motion-safe:animate-skeleton-pulse',
      'animation',
      'skeleton-pulse 1.5s ease-in-out infinite'
    ],
    ['M112', 'w-11', 'width', '44px'],
    ['M112', 'size-11', 'height', '44px'],
    ['M112', 'text-size-25', 'font-size', '12px'],
    ['M112', 'text-size-75', 'font-size', '16px'],
    ['M113', 'border-2', 'border-width', '2px'],
    ['M113', 'border-control', 'border-color', '#868F9D'],
    ['M113', 'bg-action-primary', 'background-color', '#27272F'],
    ['M113', 'text-on-primary', 'color', '#FFFFFF'],
    ['M114', 'gap-2', 'gap', '8px'],
    ['M114', 'gap-3', 'gap', '12px'],
    ['M114', 'size-10', 'width', '40px'],
    ['M116', 'text-size-100', 'font-size', '18px'],
    ['M116', 'gap-4', 'gap', '16px'],
    [
      'M116',
      'grid-cols-1',
      'grid-template-columns',
      'repeat(1, minmax(0, 1fr))'
    ],
    [
      'M116',
      'panel:not-in-data-[viewport=mobile]:not-in-data-[platform=app]:grid-cols-2',
      'grid-template-columns',
      'repeat(2, minmax(0, 1fr))'
    ],
    [
      'M116',
      'in-data-[viewport=desktop]:not-in-data-[platform=app]:grid-cols-2',
      'grid-template-columns',
      'repeat(2, minmax(0, 1fr))'
    ],
    ['M119', 'gap-content-gap-large', 'gap', '16px'],
    ['M119', 'text-size-25', 'font-size', '12px'],
    ['M119', 'leading-5', 'line-height', '20px'],
    ['M119', 'gap-0.5', 'gap', '2px'],
    ['M120', 'py-3', 'padding-block', '12px'],
    ['M120', 'border-b', 'border-bottom-width', '1px'],
    ['M120', 'gap-1', 'gap', '4px'],
    ['M121', 'last:border-b-0', 'border-bottom-width', '0px'],
    ['M122', 'text-icon-20!', 'font-size', '20px'],
    ['M123', 'w-16', 'width', '64px'],
    ['M123', 'h-3.5', 'height', '14px'],
    ['M123', 'h-3', 'height', '12px'],
    ['M124', 'h-10', 'height', '40px'],
    ['M124', 'text-icon-16!', 'font-size', '16px'],
    ['M125', 'bg-subtle', 'background-color', '#A3ACBD1A'],
    ['M125', 'inset-ring-border-strong', '--tw-inset-ring-color', '#A3ACBD'],
    ['M125', 'text-action-hover', 'color', '#27272F'],
    ['M126', 'p-3', 'padding', '12px'],
    ['M126', 'gap-2', 'gap', '8px'],
    ['M126', 'rounded-xl', 'border-radius', '12px'],
    ['M126', 'border-default', 'border-color', '#DEE1E8'],
    ['M126', 'shadow-elevation-high-bottom', '--tw-shadow', '0px 10px 28px'],
    ['M126', 'z-52', 'z-index', '52'],
    ['M126', 'min-h-11', 'min-height', '44px'],
    ['M130', 'bg-subtle', 'background-color', '#A3ACBD1A'],
    ['M130', 'p-1', 'padding', '4px'],
    ['M130', 'gap-1', 'gap', '4px'],
    ['M131', 'h-9', 'height', '36px'],
    ['M131', 'h-11', 'height', '44px'],
    ['M131', 'gap-2', 'gap', '8px'],
    ['M131', 'rounded-10', 'border-radius', '10px'],
    ['M132', 'bg-surface', 'background-color', '#FEFEFE'],
    ['M132', 'shadow-elevation-low-bottom-24', '--tw-shadow', '0px 4px 12px'],
    ['M132', 'text-secondary', 'color', '#686F7A'],
    ['M135', 'size-10', 'width', '40px'],
    ['M135', 'size-8', 'width', '32px'],
    ['M135', 'gap-1.5', 'gap', '6px'],
    ['M135', 'border-t-2', 'border-top-width', '2px'],
    ['M136', 'border-action-primary', 'border-color', '#27272F'],
    ['M136', 'text-icon-18!', 'font-size', '18px'],
    ['M136', 'text-icon-14!', 'font-size', '14px'],
    ['M137', 'border-2', 'border-width', '2px'],
    ['M138', 'border-control', 'border-color', '#868F9D'],
    ['M139', 'bg-danger-subtle', 'background-color', '#E031161A'],
    ['M139', 'border-danger-solid', 'border-color', '#E03116'],
    ['M139', 'text-danger', 'color', '#AA2511'],
    ['M141', 'gap-3', 'gap', '12px'],
    ['M144', 'pl-4', 'padding-left', '16px'],
    ['M144', 'p-3', 'padding', '12px'],
    ['M144', 'gap-4', 'gap', '16px'],
    ['M144', 'rounded-xl', 'border-radius', '12px'],
    ['M144', 'min-h-11', 'min-height', '44px'],
    ['M144', 'gap-1', 'gap', '4px'],
    ['M144', 'gap-2', 'gap', '8px'],
    ['M144', 'text-size-75', 'font-size', '16px'],
    ['M144', 'text-size-50', 'font-size', '14px'],
    ['M144', 'text-primary', 'color', '#27272F'],
    ['M144', 'text-secondary', 'color', '#686F7A'],
    ['M145', 'border-l-2', 'border-left-width', '2px'],
    ['M145', 'border-strong', 'border-color', '#A3ACBD'],
    ['M145', 'size-3', 'width', '12px'],
    ['M145', 'bg-positive-solid', 'background-color', '#1F7534'],
    ['M145', 'border-2', 'border-width', '2px'],
    ['M145', 'bg-surface', 'background-color', '#FEFEFE'],
    ['M146', 'hover:bg-hover', 'background-color', '#A3ACBD1A'],
    ['M146', 'focus-visible:outline-2', 'outline-width', '2px'],
    ['M146', 'focus-visible:outline-focus-ring', 'outline-color', '#27272F'],
    ['M147', 'w-31', 'width', '124px'],
    ['M147', 'h-6', 'height', '24px'],
    ['M147', 'w-11.75', 'width', '47px'],
    ['M147', 'w-30.25', 'width', '121px'],
    ['M147', 'h-2.5', 'height', '10px'],
    ['M147', 'w-16', 'width', '64px'],
    ['M147', 'rounded-lg', 'border-radius', '8px'],
    ['M147', 'bg-hover', 'background-color', '#A3ACBD1A'],
    ['M149', 'ml-4', 'margin-left', '16px'],
    ['M149', 'mt-1', 'margin-top', '4px'],
    ['M151', 'text-size-75', 'font-size', '16px'],
    ['M151', 'p-6', 'padding', '24px'],
    ['M151', 'border-dashed', 'border-style', 'dashed'],
    ['M151', 'border-control', 'border-color', '#868F9D'],
    ['M151', 'text-icon-32!', 'font-size', '32px'],
    ['M151', 'leading-5', 'line-height', '20px'],
    ['M151', 'text-link', 'color', '#2558A1'],
    ['M151', 'text-size-25', 'font-size', '12px'],
    ['M153', 'hover:bg-hover', 'background-color', '#A3ACBD1A'],
    ['M153', 'border-2', 'border-width', '2px'],
    ['M153', 'border-accent-solid', 'border-color', '#3175D4'],
    ['M153', 'bg-accent-subtle', 'background-color', '#4994FF1A'],
    ['M153', 'text-accent', 'color', '#3175D4'],
    ['M154', 'border-danger-solid', 'border-color', '#E03116'],
    ['M154', 'text-danger', 'color', '#AA2511'],
    ['M155', 'bg-disabled', 'background-color', '#DEE1E8'],
    ['M155', 'border-default', 'border-color', '#DEE1E8'],
    ['M155', 'text-disabled', 'color', '#A3ACBD'],
    ['M156', 'size-12', 'width', '48px'],
    ['M156', 'gap-3', 'gap', '12px'],
    ['M156', 'text-icon-24!', 'font-size', '24px'],
    ['M158', 'h-1.5', 'height', '6px'],
    ['M158', 'w-50', 'width', '200px'],
    ['M158', '*:first:hidden', 'display', 'none'],
    ['M160', 'size-16', 'width', '64px'],
    ['M160', 'text-size-200', 'font-size', '20px'],
    ['M160', 'gap-4', 'gap', '16px'],
    ['M161', 'h-10', 'height', '40px'],
    ['M161', 'size-10', 'width', '40px'],
    ['M161', 'text-icon-16!', 'font-size', '16px'],
    ['M161', 'text-action', 'color', '#686F7A'],
    ['M163', 'text-positive', 'color', '#1F7534'],
    ['M164', 'w-25.75', 'width', '103px'],
    ['M164', 'h-2.5', 'height', '10px'],
    ['M165', 'h-10', 'height', '40px'],
    ['M165', 'px-3', 'padding-inline', '12px'],
    ['M165', 'rounded-xl', 'border-radius', '12px'],
    ['M165', 'text-icon-20!', 'font-size', '20px'],
    ['M165', 'text-inverse', 'color', '#FFFFFF'],
    [
      'M165',
      'not-disabled:hover:bg-neutral-100',
      'background-color',
      '#474B53'
    ],
    ['M166', 'text-red-33', 'color', '#F99D8F'],
    ['M166', 'disabled:text-neutral-67', 'color', '#868F9D'],
    ['M168', 'h-14', 'height', '56px'],
    ['M168', 'py-2', 'padding-block', '8px'],
    ['M168', 'pr-2', 'padding-right', '8px'],
    ['M168', 'pl-4', 'padding-left', '16px'],
    ['M168', 'rounded-2xl', 'border-radius', '16px'],
    ['M168', 'bg-neutral-999', 'background-color', '#27272F'],
    ['M168', 'shadow-elevation-high-bottom', '--tw-shadow', '0px 10px 28px'],
    ['M168', 'text-size-50', 'font-size', '14px'],
    ['M168', 'gap-1', 'gap', '4px'],
    ['M170', 'w-full', 'width', '100%'],
    ['M170', 'w-fit', 'width', 'fit-content'],
    ['M171', 'h-1', 'height', '4px'],
    ['M171', 'gap-1', 'gap', '4px'],
    ['M171', 'rounded-lg', 'border-radius', '8px'],
    ['M172', 'bg-border-default', 'background-color', '#DEE1E8'],
    ['M172', 'bg-text-danger', 'background-color', '#AA2511'],
    ['M172', 'bg-text-attention', 'background-color', '#5B4801'],
    ['M172', 'bg-text-positive', 'background-color', '#1F7534'],
    ['M174', 'size-20', 'width', '80px'],
    ['M174', 'size-6', 'width', '24px'],
    ['M174', 'bg-action-primary', 'background-color', '#27272F'],
    ['M174', 'text-on-primary', 'color', '#FFFFFF'],
    ['M175', 'bg-scrim', 'background-color', '#27272F99'],
    ['M175', 'p-4', 'padding', '16px'],
    ['M175', 'rounded-2xl', 'border-radius', '16px'],
    [
      'M175',
      'shadow-elevation-deep-high-bottom',
      '--tw-shadow',
      '0px 20px 48px'
    ],
    ['M175', 'max-w-160', 'max-width', '640px'],
    ['M175', 'max-h-120', 'max-height', '480px'],
    ['M175', 'object-contain', 'object-fit', 'contain'],
    ['M177', 'w-46', 'width', '184px'],
    ['M177', 'text-center', 'text-align', 'center'],
    ['M180', 'h-14', 'height', '56px'],
    ['M180', 'px-0.5', 'padding-inline', '2px'],
    ['M180', 'gap-1', 'gap', '4px'],
    ['M180', 'bg-page', 'background-color', '#FEFEFE'],
    ['M181', 'text-size-75', 'font-size', '16px'],
    ['M181', 'items-center', 'align-items', 'center'],
    ['M181', 'items-start', 'align-items', 'flex-start'],
    ['M182', 'border-b', 'border-bottom-width', '1px'],
    ['M182', 'border-default', 'border-color', '#DEE1E8'],
    ['M202', 'min-w-24', 'min-width', '96px'],
    ['M202', 'flex-1', 'flex', '1'],
    ['M202', 'basis-0', 'flex-basis', '0px'],
    ['M144', 'font-medium', 'font-weight', '500'],
    ['M144', 'font-normal', 'font-weight', '400'],
    [
      'M147',
      'motion-safe:animate-skeleton-pulse',
      'animation',
      'skeleton-pulse 1.5s ease-in-out infinite'
    ],
    ['M149', 'h-10', 'height', '40px'],
    ['M149', 'text-action', 'color', '#686F7A'],
    ['M151', 'gap-2', 'gap', '8px'],
    ['M151', 'rounded-xl', 'border-radius', '12px'],
    ['M151', 'bg-surface', 'background-color', '#FEFEFE'],
    ['M151', 'border', 'border-width', '1px'],
    ['M151', 'text-primary', 'color', '#27272F'],
    ['M151', 'text-secondary', 'color', '#686F7A'],
    ['M151', 'text-size-50', 'font-size', '14px'],
    ['M151', 'font-normal', 'font-weight', '400'],
    ['M153', 'leading-5', 'line-height', '20px'],
    ['M153', 'text-size-50', 'font-size', '14px'],
    ['M154', 'text-size-25', 'font-size', '12px'],
    ['M154', 'font-normal', 'font-weight', '400'],
    ['M156', 'p-3', 'padding', '12px'],
    ['M156', 'gap-2', 'gap', '8px'],
    ['M156', 'rounded-xl', 'border-radius', '12px'],
    ['M156', 'rounded-lg', 'border-radius', '8px'],
    ['M156', 'border', 'border-width', '1px'],
    ['M156', 'border-default', 'border-color', '#DEE1E8'],
    ['M156', 'bg-surface', 'background-color', '#FEFEFE'],
    ['M156', 'bg-hover', 'background-color', '#A3ACBD1A'],
    ['M156', 'text-primary', 'color', '#27272F'],
    ['M156', 'text-size-50', 'font-size', '14px'],
    ['M156', 'text-size-25', 'font-size', '12px'],
    ['M156', 'leading-5', 'line-height', '20px'],
    ['M156', 'font-medium', 'font-weight', '500'],
    ['M156', 'font-normal', 'font-weight', '400'],
    ['M158', 'text-secondary', 'color', '#686F7A'],
    ['M158', 'text-size-25', 'font-size', '12px'],
    ['M160', 'font-semibold', 'font-weight', '600'],
    ['M160', 'gap-2', 'gap', '8px'],
    ['M160', 'h-10', 'height', '40px'],
    ['M160', 'bg-hover', 'background-color', '#A3ACBD1A'],
    ['M160', 'bg-subtle', 'background-color', '#A3ACBD1A'],
    ['M160', 'text-secondary', 'color', '#686F7A'],
    ['M161', 'gap-1', 'gap', '4px'],
    ['M161', 'text-primary', 'color', '#27272F'],
    ['M161', 'text-size-50', 'font-size', '14px'],
    ['M161', 'font-normal', 'font-weight', '400'],
    ['M164', 'h-10', 'height', '40px'],
    ['M164', 'rounded-lg', 'border-radius', '8px'],
    ['M164', 'bg-hover', 'background-color', '#A3ACBD1A'],
    [
      'M164',
      'motion-safe:animate-skeleton-pulse',
      'animation',
      'skeleton-pulse 1.5s ease-in-out infinite'
    ],
    ['M165', 'gap-2', 'gap', '8px'],
    ['M165', 'text-size-50', 'font-size', '14px'],
    ['M165', 'font-medium', 'font-weight', '500'],
    [
      'M166',
      'not-disabled:hover:bg-neutral-100',
      'background-color',
      '#474B53'
    ],
    ['M168', 'gap-2', 'gap', '8px'],
    ['M168', 'text-inverse', 'color', '#FFFFFF'],
    ['M168', 'font-semibold', 'font-weight', '600'],
    ['M171', 'w-full', 'width', '100%'],
    ['M171', 'flex-1', 'flex', '1'],
    ['M171', 'text-secondary', 'color', '#686F7A'],
    ['M171', 'text-size-25', 'font-size', '12px'],
    ['M171', 'font-normal', 'font-weight', '400'],
    ['M174', 'text-icon-16!', 'font-size', '16px'],
    ['M175', 'gap-2', 'gap', '8px'],
    ['M175', 'rounded-xl', 'border-radius', '12px'],
    ['M175', 'bg-surface', 'background-color', '#FEFEFE'],
    ['M175', 'size-10', 'width', '40px'],
    ['M175', 'text-primary', 'color', '#27272F'],
    ['M175', 'text-size-50', 'font-size', '14px'],
    ['M175', 'font-medium', 'font-weight', '500'],
    ['M177', 'gap-2', 'gap', '8px'],
    ['M177', 'size-10', 'width', '40px'],
    ['M177', 'bg-subtle', 'background-color', '#A3ACBD1A'],
    ['M177', 'text-action', 'color', '#686F7A'],
    ['M177', 'text-primary', 'color', '#27272F'],
    ['M177', 'text-size-50', 'font-size', '14px'],
    ['M177', 'font-medium', 'font-weight', '500'],
    ['M180', 'size-12', 'width', '48px'],
    ['M181', 'text-center', 'text-align', 'center'],
    ['M181', 'text-left', 'text-align', 'left'],
    ['M181', 'text-primary', 'color', '#27272F'],
    ['M181', 'text-secondary', 'color', '#686F7A'],
    ['M181', 'text-size-25', 'font-size', '12px'],
    ['M181', 'font-semibold', 'font-weight', '600'],
    ['M181', 'font-normal', 'font-weight', '400']
  ]

  it.each(LOT_3_CLASSES)(
    '%s the class %s generates %s with the Figma value',
    async (_tag, className, prop, expected) => {
      const root = await buildCss([className])
      const value = declOfClass(root, className, prop) ?? ''

      expect(rulesOfClass(root, className).length).toBeGreaterThan(0)
      expect(value).not.toBe('')
      // why: a shadow chains Tailwind's own unset variables; its geometry is
      // the literal inside the resolved declaration. A ring's width sits in
      // the raw declaration, beside the offset variable left unset.
      if (prop === '--tw-ring-shadow') expect(value).toContain(expected)
      else if (prop === '--tw-shadow')
        expect(
          resolveValue(value, collectScopes(root).light).replace(/\s+/g, ' ')
        ).toContain(expected)
      else
        expect(
          toPx(
            resolveValue(value, collectScopes(root).light).trim()
          ).toUpperCase()
        ).toBe(expected.toUpperCase())
    }
  )

  // invariant: criterion 140 - the 1.5px Step stroke is a theme alias; the
  // escaped variable name escapes the var() resolver, so it is read here.
  it('M140 border-1.5 generates a 1.5px border width from the styles.css alias', async () => {
    const root = await buildCss(['border-1.5'])
    let alias = ''
    root.walkDecls('--border-width-1\\.5', decl => {
      alias = decl.value
    })

    expect(declOfClass(root, 'border-1.5', 'border-width')).toBe(
      'var(--border-width-1\\.5)'
    )
    expect(alias).toBe('1.5px')
  })

  // invariant: criterion 183 - the colour utilities the new molecules ask
  // for, as [utility, property, Painel Light, Painel Dark, App Light, App
  // Dark]; the text-* fills are the PasswordStrength aliases (criterion 172).
  const LOT_3_THEMED: ReadonlyArray<Themed> = [
    same('bg-accent-subtle', 'background-color', '#4994FF1A'),
    same('border-accent-solid', 'border-color', '#3175D4', '#4994FF'),
    same('border-danger-solid', 'border-color', '#E03116', '#F56752'),
    same('border-positive-solid', 'border-color', '#1F7534', '#5BD279'),
    [
      'border-action-primary',
      'border-color',
      '#27272F',
      '#FFFFFF',
      '#3175D4',
      '#4994FF'
    ],
    same('bg-danger-subtle', 'background-color', '#E031161A'),
    same('bg-text-danger', 'background-color', '#AA2511', '#F99D8F'),
    same('bg-text-attention', 'background-color', '#5B4801', '#FFDF6D'),
    same('bg-text-positive', 'background-color', '#1F7534', '#5BD279')
  ]

  it.each(LOT_3_THEMED)(
    'M183 %s resolves %s to the Figma semantic in the four modes',
    async (...row) => {
      const [utility, prop] = row
      const root = await buildCss([utility])
      const scopes = collectScopes(root)
      const value = declOfClass(root, utility, prop) ?? ''
      const resolved = (['light', 'dark', 'appLight', 'appDark'] as const).map(
        mode => resolveValue(value, scopes[mode]).toUpperCase()
      )

      expect(value).not.toBe('')
      expect(resolved).toEqual(row.slice(2))
    }
  )

  // invariant: criterion 68 - the skeleton pulse runs 1.5s ease-in-out in a
  // loop and only under `motion-safe`, for every skeleton of the base.
  it('M068 animate-skeleton-pulse is 1.5s ease-in-out infinite under motion-safe only', async () => {
    const className = 'motion-safe:animate-skeleton-pulse'
    const root = await buildCss([className])
    const [rule] = rulesOfClass(root, className)

    expect(SKELETON_PULSE).toBe(className)
    if (!rule) throw new Error('no motion-safe skeleton rule')
    expect(enclosingMedia(rule)).toBe('(prefers-reduced-motion: no-preference)')
    expect(
      resolveValue(declIn(rule, 'animation') ?? '', collectScopes(root).light)
    ).toBe('skeleton-pulse 1.5s ease-in-out infinite')
  })

  // invariant: pending item A (lot 4) - the Avatar skeleton classes compile,
  // and its pulse sits under `prefers-reduced-motion: no-preference` only.
  it('L4A the Avatar skeleton pulse compiles under motion-safe only', async () => {
    const source = fs.readFileSync(
      path.join(__dirname, 'components/atoms/Avatar/Avatar.tsx'),
      'utf8'
    )
    const root = await buildCss([SKELETON_PULSE, 'bg-hover'])
    const [rule] = rulesOfClass(root, SKELETON_PULSE)

    expect(source).toContain("root: [SKELETON_PULSE, 'bg-hover']")
    expect(source).not.toMatch(/(?<!motion-safe:)animate-skeleton-pulse/)
    if (!rule) throw new Error('no motion-safe skeleton rule')
    expect(enclosingMedia(rule)).toBe('(prefers-reduced-motion: no-preference)')
    expect(
      resolveValue(declIn(rule, 'animation') ?? '', collectScopes(root).light)
    ).toBe('skeleton-pulse 1.5s ease-in-out infinite')
    expect(
      resolveValue(
        declOfClass(root, 'bg-hover', 'background-color') ?? '',
        collectScopes(root).light
      ).toUpperCase()
    ).toBe('#A3ACBD1A')
  })

  // invariant: criterion 28 - the Select popover list scrolls with the
  // `scrollbar` utility, which compiles to the stage-2 thin scrollbar.
  it('M028 the scrollbar utility used by the Select list generates CSS', async () => {
    const source = fs.readFileSync(
      path.join(__dirname, 'components/organisms/Select/Select.tsx'),
      'utf8'
    )
    const root = await buildCss(['scrollbar'])

    expect(source).toContain("'scrollbar max-h-72'")
    expect(declOfClass(root, 'scrollbar', 'scrollbar-width')).toBe('thin')
  })

  // invariant: the class proofs of the stage-3 re-audit (lot 5, R001-R012)
  // as [tag, class, property, Painel Light value], from the Figma nodes
  // cited in `.checks/figma-audit-molecules.md`.
  const LOT_5_CLASSES: ReadonlyArray<[string, string, string, string]> = [
    ['R001', 'items-start', 'align-items', 'flex-start'],
    ['R001', 'gap-3', 'gap', '12px'],
    ['R001', 'flex-1', 'flex', '1'],
    ['R003', 'size-1', 'width', '4px'],
    ['R003', 'size-1', 'height', '4px'],
    ['R003', 'rounded-full', 'border-radius', 'calc(infinity * 1px)'],
    ['R003', 'bg-accent-solid', 'background-color', '#3175D4'],
    ['R003', 'gap-1', 'gap', '4px'],
    ['R003', 'size-11', 'width', '44px'],
    ['R003', 'items-start', 'align-items', 'flex-start'],
    ['R004', 'text-disabled', 'color', '#A3ACBD'],
    ['R005', 'size-5', 'width', '20px'],
    ['R005', 'text-size-75', 'font-size', '16px'],
    ['R006', 'text-secondary', 'color', '#686F7A'],
    ['R006', 'text-size-50', 'font-size', '14px'],
    ['R007', 'shadow-elevation-high-bottom', '--tw-shadow', '0px 10px 28px'],
    ['R008', 'after:h-0.5', 'height', '2px'],
    ['R008', 'after:bg-focus-ring', 'background-color', '#27272F'],
    ['R009', 'border-action-primary', 'border-color', '#27272F'],
    ['R009', 'border-control', 'border-color', '#868F9D'],
    ['R010', 'w-3', 'width', '12px'],
    ['R010', 'h-4.5', 'height', '18px'],
    ['R010', 'flex-none', 'flex', 'none'],
    ['R010', 'size-3', 'width', '12px'],
    ['R010', 'border-l-2', 'border-left-width', '2px'],
    ['R010', 'pl-4', 'padding-left', '16px'],
    ['R010', 'p-3', 'padding', '12px'],
    ['R011', 'border-dashed', 'border-style', 'dashed'],
    ['R011', 'border-default', 'border-color', '#DEE1E8'],
    ['R012', 'size-6', 'width', '24px'],
    ['R012', 'border-2', 'border-width', '2px'],
    ['R012', 'border-surface', 'border-color', '#FEFEFE']
  ]

  it.each(LOT_5_CLASSES)(
    '%s the class %s generates %s with the Figma value',
    async (_tag, className, prop, expected) => {
      const root = await buildCss([className])
      const value = declOfClass(root, className, prop) ?? ''

      expect(rulesOfClass(root, className).length).toBeGreaterThan(0)
      expect(value).not.toBe('')
      if (prop === '--tw-shadow')
        expect(
          resolveValue(value, collectScopes(root).light).replace(/\s+/g, ' ')
        ).toContain(expected)
      else
        expect(
          toPx(
            resolveValue(value, collectScopes(root).light).trim()
          ).toUpperCase()
        ).toBe(expected.toUpperCase())
    }
  )

  // invariant: R012 - the inner badge stroke is bg/surface in the four
  // modes, through the `--border-color-surface` alias of `styles.css`.
  it('R012 border-surface resolves to bg/surface in the four modes', async () => {
    const root = await buildCss(['border-surface'])
    const scopes = collectScopes(root)
    const value = declOfClass(root, 'border-surface', 'border-color') ?? ''
    const resolved = (['light', 'dark', 'appLight', 'appDark'] as const).map(
      mode => resolveValue(value, scopes[mode]).toUpperCase()
    )

    expect(value).not.toBe('')
    expect(resolved).toEqual(['#FEFEFE', '#27272F', '#FEFEFE', '#27272F'])
  })

  // invariant: every class literal in the files stage 3 touches compiles
  // against the real `styles.css` (A89 pattern); later lots extend the list.
  const STAGE_3_SOURCES = [
    'components/atoms/Checkbox/Checkbox.tsx',
    'components/atoms/HelperText/HelperText.tsx',
    'components/atoms/Label/Label.tsx',
    'components/atoms/Avatar/Avatar.tsx',
    'components/atoms/BulkAction/BulkAction.tsx',
    'components/atoms/Progress/Progress.tsx',
    'components/atoms/Step/Step.tsx',
    'components/atoms/TimelineItem/TimelineItem.tsx',
    'components/molecules/ActionCard/ActionCard.tsx',
    'components/molecules/Alert/Alert.tsx',
    'components/molecules/Breadcrumb/Breadcrumb.tsx',
    'components/molecules/BulkActionBar/BulkActionBar.tsx',
    'components/molecules/DayPicker/DayPicker.tsx',
    'components/molecules/EmptyState/EmptyState.tsx',
    'components/molecules/Field/Field.tsx',
    'components/molecules/FormGroup/FormGroup.tsx',
    'components/molecules/KeyValue/KeyValue.tsx',
    'components/molecules/ListItem/ListItem.tsx',
    'components/molecules/PasswordStrength/PasswordStrength.tsx',
    'components/molecules/PhotoZoom/PhotoZoom.tsx',
    'components/molecules/Paginator/Paginator.styles.ts',
    'components/molecules/RadioGroup/RadioGroup.tsx',
    'components/molecules/RadioGroup/data/index.ts',
    'components/molecules/SegmentedControl/SegmentedControl.tsx',
    'components/molecules/StatCard/StatCard.tsx',
    'components/molecules/Stepper/Stepper.tsx',
    'components/molecules/Tabs/Tabs.tsx',
    'components/molecules/TextArea/TextArea.tsx',
    'components/molecules/Timeline/Timeline.tsx',
    'components/molecules/Toast/Toast.tsx',
    'components/molecules/Toast/data/index.ts',
    'components/molecules/TopBar/TopBar.tsx',
    'components/molecules/Upload/Upload.tsx',
    'components/molecules/ValueAction/ValueAction.tsx',
    'components/molecules/WeekNavigator/WeekNavigator.tsx',
    'components/organisms/ComboBox/ComboBox.tsx',
    'components/organisms/DateField/DateField.tsx',
    'components/organisms/List/data/index.ts',
    'components/organisms/MultiSelect/MultiSelect.tsx',
    'components/organisms/Select/Select.tsx',
    'components/utils/feedbackButton/feedbackButton.ts',
    'components/utils/fieldControl/fieldControl.ts',
    'components/utils/skeleton/skeleton.ts'
  ] as const

  // invariant: prop values that look like utilities but never reach a
  // className: react-toastify's `position` of the ToastContainer.
  const NOT_CLASSES = new Set(['bottom-right'])

  it.each(STAGE_3_SOURCES)(
    'MSWEEP every class literal in %s generates CSS',
    async file => {
      const source = fs.readFileSync(path.join(__dirname, file), 'utf8')
      const classes = classLiteralsOf(source).filter(
        className => !NOT_CLASSES.has(className)
      )
      const root = await buildCss(classes)
      const missing = classes.filter(
        className => rulesOfClass(root, className).length === 0
      )

      expect(classes.length).toBeGreaterThan(0)
      expect(missing).toEqual([])
    }
  )
})

describe('organisms (figma-audit-organisms)', () => {
  const MODES_4 = ['light', 'dark', 'appLight', 'appDark'] as const

  const keyframeDecl = (
    root: Root,
    name: string,
    step: string,
    prop: string
  ) => {
    let found: string | undefined
    root.walkAtRules('keyframes', rule => {
      if (rule.params !== name) return
      rule.walkRules(frame => {
        if (frame.selector === step) found = declIn(frame, prop)
      })
    })
    return found
  }

  // why: `calc(var(--spacing) * n)` resolves to `0.25rem * n`; written in px
  // so the expected values read as the task writes them.
  const remStepsToPx = (value: string) =>
    value.replace(
      /([\d.]+)rem \* ([\d.]+)/g,
      (_, rem: string, steps: string) => `${Number(rem) * 16 * Number(steps)}px`
    )

  it('O081 bg-text-primary resolves to text/primary in the four modes', async () => {
    const root = await buildCss(['bg-text-primary'])
    const scopes = collectScopes(root)
    const value = declOfClass(root, 'bg-text-primary', 'background-color') ?? ''

    expect(value).not.toBe('')
    expect(
      MODES_4.map(mode => resolveValue(value, scopes[mode]).toUpperCase())
    ).toEqual(['#27272F', '#FFFFFF', '#27272F', '#FFFFFF'])
  })

  it.each([
    ['max-w-drawer-modal', 'max-width', 'calc(100vw - 320px)'],
    ['w-menu-drawer', 'width', 'calc(100vw - 32px)']
  ])('O081 %s resolves to the Figma width', async (className, prop, px) => {
    const root = await buildCss([className])
    const value = declOfClass(root, className, prop) ?? ''

    expect(value).not.toBe('')
    expect(remStepsToPx(resolveValue(value, collectScopes(root).light))).toBe(
      px
    )
  })

  it.each([
    [
      'animate-drawer-out',
      'drawer-out 200ms cubic-bezier(0.32, 0.72, 0, 1) forwards',
      'drawer-out',
      'to',
      '100% 0'
    ],
    [
      'animate-drawer-in-left',
      'drawer-in-left 280ms cubic-bezier(0.32, 0.72, 0, 1)',
      'drawer-in-left',
      'from',
      '-100% 0'
    ],
    [
      'animate-drawer-out-left',
      'drawer-out-left 200ms cubic-bezier(0.32, 0.72, 0, 1) forwards',
      'drawer-out-left',
      'to',
      '-100% 0'
    ]
  ])(
    'O081 %s slides the panel on the Figma motion tokens',
    async (className, animation, keyframes, step, translate) => {
      const root = await buildCss([className])
      const value = declOfClass(root, className, 'animation') ?? ''

      expect(
        resolveValue(value, collectScopes(root).light).replace(/\s+/g, ' ')
      ).toBe(animation)
      expect(keyframeDecl(root, keyframes, step, 'translate')).toBe(translate)
    }
  )

  it('O081 animate-content-fade fades the content in over motion fast', async () => {
    const root = await buildCss(['animate-content-fade'])
    const value = declOfClass(root, 'animate-content-fade', 'animation') ?? ''

    expect(resolveValue(value, collectScopes(root).light)).toBe(
      'content-fade 150ms ease-out'
    )
    expect(keyframeDecl(root, 'content-fade', 'from', 'opacity')).toBe('0')
  })

  // invariant: the class proofs of criteria 1-32 (lot 2) of
  // `.tasks/figma-audit-organisms.md` as [tag, class, property, Painel Light
  // value]: stage-1 semantic table, elevation table, 4px spacing unit.
  const LOT_2_CLASSES: ReadonlyArray<[string, string, string, string]> = [
    ['O001', 'shadow-elevation-high-above', '--tw-shadow', '0px -10px 28px'],
    ['O002', 'size-10', 'width', '40px'],
    ['O002', 'p-2', 'padding', '8px'],
    ['O003', 'before:bg-text-primary', 'background-color', '#27272F'],
    ['O003', 'before:w-33.5', 'width', '134px'],
    ['O003', 'before:h-1.25', 'height', '5px'],
    ['O004', 'max-w-100', 'max-width', '400px'],
    ['O004', 'max-w-140', 'max-width', '560px'],
    ['O004', 'max-w-180', 'max-width', '720px'],
    ['O005', 'size-10', 'height', '40px'],
    ['O005', 'p-2', 'padding', '8px'],
    ['O005', 'rounded-full', 'border-radius', 'calc(infinity * 1px)'],
    ['O005', 'text-icon-24!', 'font-size', '24px'],
    ['O007', 'bg-subtle', 'background-color', '#A3ACBD1A'],
    ['O007', 'text-secondary', 'color', '#686F7A'],
    [
      'O008',
      'panel:not-in-data-[viewport=mobile]:pr-4',
      'padding-right',
      '16px'
    ],
    [
      'O008',
      'panel:not-in-data-[viewport=mobile]:pl-6',
      'padding-left',
      '24px'
    ],
    ['O008', 'in-data-[viewport=desktop]:pr-4', 'padding-right', '16px'],
    ['O008', 'size-10', 'width', '40px'],
    ['O009', 'h-10', 'height', '40px'],
    ['O010', 'bg-accent-subtle', 'background-color', '#4994FF1A'],
    ['O010', 'text-accent', 'color', '#3175D4'],
    ['O011', 'size-11', 'width', '44px'],
    ['O012', 'text-size-50', 'font-size', '14px'],
    ['O012', 'leading-5', 'line-height', '20px'],
    ['O012', 'font-semibold', 'font-weight', '600'],
    ['O012', 'font-normal', 'font-weight', '400'],
    ['O013', 'h-10', 'height', '40px'],
    ['O013', 'font-medium', 'font-weight', '500'],
    ['O013', 'text-action', 'color', '#686F7A'],
    ['O013', 'text-icon-16!', 'font-size', '16px'],
    ['O013', 'pl-3', 'padding-left', '12px'],
    ['O013', 'pr-8', 'padding-right', '32px'],
    ['O013', 'right-3', 'right', '12px'],
    ['O014', 'shadow-elevation-high-bottom', '--tw-shadow', '0px 10px 28px'],
    ['O015', 'text-size-25', 'font-size', '12px'],
    ['O015', 'text-secondary', 'color', '#686F7A'],
    ['O015', 'gap-2', 'gap', '8px'],
    ['O015', 'border-t', 'border-top-width', '1px'],
    ['O015', 'border-default', 'border-color', '#DEE1E8'],
    ['O016', 'ml-auto', 'margin-left', 'auto'],
    ['O016', 'h-10', 'height', '40px'],
    ['O017', 'top-3', 'top', '12px'],
    ['O017', 'right-3', 'right', '12px'],
    ['O017', 'bottom-3', 'bottom', '12px'],
    ['O017', 'rounded-xl', 'border-radius', '12px'],
    ['O017', 'w-drawer', 'width', '1000px'],
    ['O018', 'h-16', 'height', '64px'],
    ['O018', 'min-h-16', 'min-height', '64px'],
    ['O018', 'px-6', 'padding-inline', '24px'],
    ['O018', 'font-medium', 'font-weight', '500'],
    ['O018', 'text-size-75', 'font-size', '16px'],
    ['O018', 'border-b', 'border-bottom-width', '1px'],
    ['O019', 'py-8', 'padding-block', '32px'],
    ['O019', 'gap-4', 'gap', '16px'],
    ['O020', 'py-4', 'padding-block', '16px'],
    ['O020', 'gap-4', 'gap', '16px'],
    ['O020', 'border-t', 'border-top-width', '1px'],
    ['O021', 'h-5', 'height', '20px'],
    ['O021', 'w-px', 'width', '1px'],
    ['O021', 'bg-border-default', 'background-color', '#DEE1E8'],
    ['O022', 'gap-1', 'gap', '4px'],
    ['O022', 'gap-3', 'gap', '12px'],
    ['O022', 'text-size-25', 'font-size', '12px'],
    [
      'O024',
      'motion-safe:animate-content-fade',
      'animation',
      'content-fade 150ms ease-out'
    ],
    [
      'O025',
      'animate-drawer-out',
      'animation',
      'drawer-out 200ms cubic-bezier(0.32, 0.72, 0, 1) forwards'
    ],
    ['O027', 'shadow-elevation-low-bottom-24', '--tw-shadow', '0px 4px 12px'],
    ['O028', 'min-h-10', 'min-height', '40px'],
    ['O029', 'py-1.5', 'padding-block', '6px'],
    ['O029', 'border-t', 'border-top-width', '1px'],
    ['O029', 'border-default', 'border-color', '#DEE1E8']
  ]

  it.each(LOT_2_CLASSES)(
    '%s the class %s generates %s with the Figma value',
    async (_tag, className, prop, expected) => {
      const root = await buildCss([className])
      const value = declOfClass(root, className, prop) ?? ''
      const resolved = resolveValue(value, collectScopes(root).light)
        .replace(/\s+/g, ' ')
        .trim()

      expect(rulesOfClass(root, className).length).toBeGreaterThan(0)
      expect(value).not.toBe('')
      if (prop === '--tw-shadow') expect(resolved).toContain(expected)
      else expect(toPx(resolved).toUpperCase()).toBe(expected.toUpperCase())
    }
  )

  // invariant: O025 - the closing panel drops the entrance, so the exit
  // keyframes are not overridden by the later `motion-safe:` rule.
  it('O025 the exit and entrance classes are distinct rules', async () => {
    const root = await buildCss([DRAWER_SLIDE, DRAWER_EXIT])

    expect(rulesOfClass(root, DRAWER_EXIT).length).toBeGreaterThan(0)
    expect(rulesOfClass(root, DRAWER_SLIDE).length).toBeGreaterThan(0)
    expect(DRAWER_EXIT).toBe('animate-drawer-out')
  })

  // invariant: the class proofs of criteria 26 and 33-56 (lot 3) of
  // `.tasks/figma-audit-organisms.md`, same shape and resolution as lot 2.
  const ORGANISMS_LOT_3_CLASSES: ReadonlyArray<
    [string, string, string, string]
  > = [
    ['O026', 'py-2', 'padding-block', '8px'],
    ['O026', 'rounded-xl', 'border-radius', '12px'],
    ['O026', 'border-default', 'border-color', '#DEE1E8'],
    ['O026', 'bg-surface', 'background-color', '#FEFEFE'],
    ['O026', 'px-4', 'padding-inline', '16px'],
    ['O026', 'pt-3', 'padding-top', '12px'],
    ['O026', 'pb-1', 'padding-bottom', '4px'],
    ['O026', 'text-size-25', 'font-size', '12px'],
    ['O026', 'text-secondary', 'color', '#686F7A'],
    ['O033', 'px-4', 'padding-inline', '16px'],
    ['O033', 'pb-4', 'padding-bottom', '16px'],
    ['O033', 'gap-4', 'gap', '16px'],
    ['O034', 'border-default', 'border-color', '#DEE1E8'],
    ['O034', 'shadow-elevation-low-bottom-24', '--tw-shadow', '0px 4px 12px'],
    ['O035', 'gap-3', 'gap', '12px'],
    ['O035', 'rounded-full', 'border-radius', 'calc(infinity * 1px)'],
    ['O035', 'text-secondary', 'color', '#686F7A'],
    ['O036', 'shadow-elevation-high-left', '--tw-shadow', '-10px 0px 28px'],
    ['O036', 'shadow-elevation-high-right', '--tw-shadow', '10px 0px 28px'],
    ['O037', 'w-menu-drawer', 'width', 'calc(100vw - 32px)'],
    ['O038', 'px-4', 'padding-inline', '16px'],
    ['O038', 'h-8', 'height', '32px'],
    ['O038', 'p-4', 'padding', '16px'],
    ['O038', 'gap-5', 'gap', '20px'],
    ['O038', 'pt-3', 'padding-top', '12px'],
    ['O038', 'pb-4', 'padding-bottom', '16px'],
    ['O038', 'gap-2', 'gap', '8px'],
    [
      'O039',
      'motion-safe:animate-drawer-in',
      'animation',
      'drawer-in 280ms cubic-bezier(0.32, 0.72, 0, 1)'
    ],
    [
      'O039',
      'motion-safe:animate-drawer-in-left',
      'animation',
      'drawer-in-left 280ms cubic-bezier(0.32, 0.72, 0, 1)'
    ],
    [
      'O039',
      'animate-drawer-out',
      'animation',
      'drawer-out 200ms cubic-bezier(0.32, 0.72, 0, 1) forwards'
    ],
    [
      'O039',
      'animate-drawer-out-left',
      'animation',
      'drawer-out-left 200ms cubic-bezier(0.32, 0.72, 0, 1) forwards'
    ],
    ['O040', 'border-default', 'border-color', '#DEE1E8'],
    ['O040', 'shadow-elevation-low-bottom-24', '--tw-shadow', '0px 4px 12px'],
    ['O041', 'p-6', 'padding', '24px'],
    ['O041', 'gap-4', 'gap', '16px'],
    ['O041', 'rounded-2xl', 'border-radius', '16px'],
    ['O041', 'border', 'border-width', '1px'],
    ['O041', 'border-default', 'border-color', '#DEE1E8'],
    ['O041', 'bg-surface', 'background-color', '#FEFEFE'],
    ['O043', 'text-size-100', 'font-size', '18px'],
    ['O043', 'text-size-100', 'line-height', '28px'],
    ['O043', 'font-medium', 'font-weight', '500'],
    ['O043', 'text-primary', 'color', '#27272F'],
    ['O043', 'text-size-50', 'font-size', '14px'],
    ['O043', 'leading-5', 'line-height', '20px'],
    ['O043', 'gap-1', 'gap', '4px'],
    ['O044', 'gap-2', 'gap', '8px'],
    ['O044', 'gap-4', 'gap', '16px'],
    ['O045', 'gap-3', 'gap', '12px'],
    ['O045', 'basis-80', 'flex-basis', '320px'],
    ['O045', 'min-w-70', 'min-width', '280px'],
    ['O045', 'max-w-90', 'max-width', '360px'],
    ['O045', 'ml-auto', 'margin-left', 'auto'],
    ['O046', 'flex-1', 'flex', '1'],
    ['O046', 'size-5', 'width', '20px'],
    ['O046', 'text-primary', 'color', '#27272F'],
    ['O047', 'min-h-90', 'min-height', '360px'],
    ['O047', 'bg-hover', 'background-color', '#A3ACBD1A'],
    ['O047', 'bg-danger-subtle', 'background-color', '#E031161A'],
    ['O048', 'h-10', 'height', '40px'],
    ['O048', 'bg-subtle', 'background-color', '#A3ACBD1A'],
    ['O048', 'gap-2', 'gap', '8px'],
    ['O048', 'px-3', 'padding-inline', '12px'],
    ['O048', 'bg-selected', 'background-color', '#A3ACBD33'],
    ['O049', 'rounded-2xl', 'border-radius', '16px'],
    ['O049', 'border-default', 'border-color', '#DEE1E8'],
    ['O049', 'bg-surface', 'background-color', '#FEFEFE'],
    ['O050', 'bg-subtle', 'background-color', '#A3ACBD1A'],
    ['O050', 'text-size-50', 'font-size', '14px'],
    ['O050', 'text-secondary', 'color', '#686F7A'],
    ['O050', 'h-10', 'height', '40px'],
    ['O051', 'h-14', 'height', '56px'],
    ['O051', 'h-16', 'height', '64px'],
    ['O051', 'h-12', 'height', '48px'],
    ['O051', 'px-2', 'padding-inline', '8px'],
    ['O051', 'py-1', 'padding-block', '4px'],
    ['O051', 'py-0', 'padding-block', '0px'],
    ['O052', 'pl-4', 'padding-left', '16px'],
    ['O052', 'pr-4', 'padding-right', '16px'],
    ['O053', 'border-b', 'border-bottom-width', '1px'],
    ['O053', 'border-default', 'border-color', '#DEE1E8'],
    ['O053', 'last:border-b-0', 'border-bottom-width', '0px'],
    ['O053', 'bg-surface', 'background-color', '#FEFEFE'],
    ['O054', 'w-14', 'width', '56px'],
    ['O055', 'bg-surface', 'background-color', '#FEFEFE'],
    ['O055', 'shadow-elevation-low-bottom-24', '--tw-shadow', '0px 4px 12px'],
    [
      'O056',
      'motion-safe:animate-skeleton-pulse',
      'animation',
      'skeleton-pulse 1.5s ease-in-out infinite'
    ],
    ['O056', 'size-8', 'width', '32px'],
    ['O056', 'h-3', 'height', '12px']
  ]

  it.each(ORGANISMS_LOT_3_CLASSES)(
    '%s the class %s generates %s with the Figma value',
    async (_tag, className, prop, expected) => {
      const root = await buildCss([className])
      const value = declOfClass(root, className, prop) ?? ''
      const resolved = resolveValue(value, collectScopes(root).light)
        .replace(/\s+/g, ' ')
        .trim()

      expect(rulesOfClass(root, className).length).toBeGreaterThan(0)
      expect(value).not.toBe('')
      if (prop === '--tw-shadow') expect(resolved).toContain(expected)
      else if (expected.startsWith('calc(100vw'))
        expect(remStepsToPx(resolved)).toBe(expected)
      else expect(toPx(resolved).toUpperCase()).toBe(expected.toUpperCase())
    }
  )

  // invariant: the class proofs of criteria 57-80 (lot 4) of
  // `.tasks/figma-audit-organisms.md`, same shape and resolution as lot 3.
  const ORGANISMS_LOT_4_CLASSES: ReadonlyArray<
    [string, string, string, string]
  > = [
    ['O057', 'flex-col', 'flex-direction', 'column'],
    ['O057', 'items-stretch', 'align-items', 'stretch'],
    ['O057', 'gap-4', 'gap', '16px'],
    ['O057', 'rounded-2xl', 'border-radius', '16px'],
    ['O057', 'border', 'border-width', '1px'],
    ['O057', 'border-default', 'border-color', '#DEE1E8'],
    ['O057', 'bg-surface', 'background-color', '#FEFEFE'],
    ['O057', 'bg-subtle', 'background-color', '#A3ACBD1A'],
    ['O058', 'p-3', 'padding', '12px'],
    ['O058', 'p-4', 'padding', '16px'],
    ['O058', 'p-6', 'padding', '24px'],
    ['O059', 'p-6', 'padding', '24px'],
    ['O059', 'bg-scrim', 'background-color', '#27272F99'],
    ['O059', 'rounded-2xl', 'border-radius', '16px'],
    ['O059', 'bg-surface', 'background-color', '#FEFEFE'],
    [
      'O059',
      'shadow-elevation-deep-high-bottom',
      '--tw-shadow',
      '0px 20px 48px'
    ],
    ['O059', 'max-w-140', 'max-width', '560px'],
    ['O059', 'max-w-180', 'max-width', '720px'],
    ['O059', 'max-w-240', 'max-width', '960px'],
    ['O060', 'pt-6', 'padding-top', '24px'],
    ['O060', 'pr-4', 'padding-right', '16px'],
    ['O060', 'pb-4', 'padding-bottom', '16px'],
    ['O060', 'pl-6', 'padding-left', '24px'],
    ['O060', 'gap-3', 'gap', '12px'],
    ['O060', 'text-size-200', 'font-size', '20px'],
    ['O060', 'font-semibold', 'font-weight', '600'],
    ['O060', 'text-primary', 'color', '#27272F'],
    ['O060', 'text-size-50', 'font-size', '14px'],
    ['O060', 'leading-5', 'line-height', '20px'],
    ['O060', 'text-secondary', 'color', '#686F7A'],
    ['O060', 'gap-1', 'gap', '4px'],
    ['O061', 'h-10', 'height', '40px'],
    ['O061', 'px-6', 'padding-inline', '24px'],
    ['O062', 'border-b', 'border-bottom-width', '1px'],
    ['O062', 'border-t', 'border-top-width', '1px'],
    ['O062', 'border-default', 'border-color', '#DEE1E8'],
    ['O063', 'pt-4', 'padding-top', '16px'],
    ['O063', 'px-6', 'padding-inline', '24px'],
    ['O063', 'pb-6', 'padding-bottom', '24px'],
    ['O063', 'gap-4', 'gap', '16px'],
    ['O063', 'overflow-y-auto', 'overflow-y', 'auto'],
    ['O064', 'pt-4', 'padding-top', '16px'],
    ['O064', 'px-6', 'padding-inline', '24px'],
    ['O064', 'pb-6', 'padding-bottom', '24px'],
    ['O064', 'gap-2', 'gap', '8px'],
    ['O064', 'flex-1', 'flex', '1'],
    ['O065', 'px-4', 'padding-inline', '16px'],
    ['O065', 'py-2', 'padding-block', '8px'],
    ['O065', 'gap-2', 'gap', '8px'],
    ['O065', 'text-size-100', 'font-size', '18px'],
    ['O065', 'text-size-100', 'line-height', '28px'],
    ['O065', 'font-medium', 'font-weight', '500'],
    ['O065', 'p-4', 'padding', '16px'],
    ['O065', 'pt-3', 'padding-top', '12px'],
    ['O065', 'pb-6', 'padding-bottom', '24px'],
    ['O065', 'h-12', 'height', '48px'],
    ['O065', 'rounded-none', 'border-radius', '0'],
    ['O065', 'shadow-none', '--tw-shadow', '0 0 #0000'],
    ['O067', 'pt-3', 'padding-top', '12px'],
    ['O067', 'pr-12', 'padding-right', '48px'],
    ['O067', 'pb-3', 'padding-bottom', '12px'],
    ['O067', 'pl-4', 'padding-left', '16px'],
    ['O067', 'gap-3', 'gap', '12px'],
    ['O067', 'bg-surface', 'background-color', '#FEFEFE'],
    ['O067', 'size-12', 'width', '48px'],
    ['O067', 'gap-4', 'gap', '16px'],
    ['O067', 'gap-0.5', 'gap', '2px'],
    ['O067', 'gap-2', 'gap', '8px'],
    ['O067', 'text-size-75', 'font-size', '16px'],
    ['O067', 'font-medium', 'font-weight', '500'],
    ['O067', 'text-primary', 'color', '#27272F'],
    ['O067', 'h-5', 'height', '20px'],
    ['O067', 'text-size-50', 'font-size', '14px'],
    ['O067', 'leading-5', 'line-height', '20px'],
    ['O067', 'text-secondary', 'color', '#686F7A'],
    ['O069', 'gap-1', 'gap', '4px'],
    ['O069', 'text-size-25', 'font-size', '12px'],
    ['O071', 'top-1', 'top', '4px'],
    ['O071', 'right-0', 'right', '0px'],
    ['O071', 'size-10', 'width', '40px'],
    ['O072', 'active:bg-hover', 'background-color', '#A3ACBD1A'],
    ['O072', 'focus-visible:outline-2', 'outline-width', '2px'],
    ['O073', 'size-8', 'width', '32px'],
    ['O073', 'pr-4', 'padding-right', '16px'],
    [
      'O074',
      'motion-safe:animate-skeleton-pulse',
      'animation',
      'skeleton-pulse 1.5s ease-in-out infinite'
    ],
    ['O074', 'bg-hover', 'background-color', '#A3ACBD1A'],
    ['O074', 'h-10', 'height', '40px'],
    ['O074', 'w-24', 'width', '96px'],
    ['O075', 'rounded-2xl', 'border-radius', '16px'],
    ['O075', 'border', 'border-width', '1px'],
    ['O075', 'border-default', 'border-color', '#DEE1E8'],
    ['O075', 'overflow-hidden', 'overflow', 'hidden'],
    ['O075', 'border-b', 'border-bottom-width', '1px'],
    ['O075', 'last:border-b-0', 'border-bottom-width', '0px'],
    ['O076', 'bg-page', 'background-color', '#FEFEFE'],
    ['O076', 'shadow-elevation-low-above', '--tw-shadow', '0px -4px 12px'],
    ['O076', 'h-19', 'height', '76px'],
    ['O076', 'flex-1', 'flex', '1'],
    ['O077', 'py-1.5', 'padding-block', '6px'],
    ['O077', 'gap-1', 'gap', '4px'],
    ['O077', 'w-16', 'width', '64px'],
    ['O077', 'h-8', 'height', '32px'],
    ['O077', 'px-4', 'padding-inline', '16px'],
    ['O077', 'rounded-lg', 'border-radius', '8px'],
    ['O077', 'text-secondary', 'color', '#686F7A'],
    ['O077', 'text-size-100', 'font-size', '18px'],
    ['O077', 'font-medium', 'font-weight', '500'],
    ['O078', 'bg-accent-subtle', 'background-color', '#4994FF1A'],
    ['O078', 'text-accent', 'color', '#3175D4'],
    ['O079', 'h-safe-area', 'height', 'env(safe-area-inset-bottom, 0px)'],
    ['O079', 'bg-page', 'background-color', '#FEFEFE'],
    ['O079', 'h-8.5', 'height', '34px'],
    ['O079', 'before:h-1.25', 'height', '5px'],
    ['O079', 'before:w-33.5', 'width', '134px'],
    ['O079', 'before:bg-text-primary', 'background-color', '#27272F']
  ]

  it.each(ORGANISMS_LOT_4_CLASSES)(
    '%s the class %s generates %s with the Figma value',
    async (_tag, className, prop, expected) => {
      const root = await buildCss([className])
      const value = declOfClass(root, className, prop) ?? ''
      const resolved = resolveValue(value, collectScopes(root).light)
        .replace(/\s+/g, ' ')
        .trim()

      expect(rulesOfClass(root, className).length).toBeGreaterThan(0)
      expect(value).not.toBe('')
      if (prop === '--tw-shadow') expect(resolved).toContain(expected)
      else expect(toPx(resolved).toUpperCase()).toBe(expected.toUpperCase())
    }
  )

  // invariant: lot 6 of `.checks/figma-audit-organisms.md` (stage-4 re-audit,
  // R103-R116) as [tag, class, property, Painel Light value], with the values
  // read from the re-audit Figma dump.
  const ORGANISMS_LOT_6_CLASSES: ReadonlyArray<
    [string, string, string, string]
  > = [
    ['R103', 'items-center', 'align-items', 'center'],
    ['R104', 'gap-2', 'gap', '8px'],
    [
      'R105',
      'motion-safe:animate-scrim-in',
      'animation',
      'content-fade 280ms cubic-bezier(0.32, 0.72, 0, 1)'
    ],
    [
      'R105',
      'animate-scrim-out',
      'animation',
      'scrim-out 200ms cubic-bezier(0.32, 0.72, 0, 1) forwards'
    ],
    ['R106', 'p-4', 'padding', '16px'],
    ['R106', 'h-16', 'height', '64px'],
    ['R107', 'text-icon-18!', 'font-size', '18px'],
    ['R108', 'font-medium', 'font-weight', '500'],
    ['R108', 'text-size-25', 'font-size', '12px'],
    ['R108', 'text-size-25', 'line-height', '16px'],
    ['R108', 'text-secondary', 'color', '#686F7A'],
    ['R109', 'gap-3', 'gap', '12px'],
    ['R109', 'gap-2', 'gap', '8px'],
    ['R109', 'gap-4', 'gap', '16px'],
    ['R109', 'flex-wrap', 'flex-wrap', 'wrap'],
    ['R110', 'h-14', 'height', '56px'],
    ['R110', 'h-4', 'height', '16px'],
    ['R110', 'w-12', 'width', '48px'],
    ['R110', 'h-2.5', 'height', '10px'],
    ['R110', 'rounded-lg', 'border-radius', '8px'],
    ['R110', 'bg-hover', 'background-color', '#A3ACBD1A'],
    ['R111', 'text-secondary', 'color', '#686F7A'],
    ['R111', 'in-data-[disabled=true]:text-secondary', 'color', '#686F7A'],
    ['R112', 'bg-selected', 'background-color', '#A3ACBD33'],
    ['R112', 'active:bg-hover', 'background-color', '#A3ACBD1A'],
    ['R112', 'has-[input:focus-visible]:outline-2', 'outline-width', '2px'],
    [
      'R112',
      'has-[input:focus-visible]:-outline-offset-2',
      'outline-offset',
      'calc(2px * -1)'
    ],
    [
      'R112',
      'has-[input:focus-visible]:outline-focus-ring',
      'outline-color',
      '#27272F'
    ],
    ['R113', 'gap-2', 'gap', '8px'],
    ['R114', 'pt-3', 'padding-top', '12px'],
    ['R114', 'pr-2', 'padding-right', '8px'],
    ['R114', 'pb-3', 'padding-bottom', '12px'],
    ['R114', 'pl-4', 'padding-left', '16px'],
    ['R115', 'top-1', 'top', '4px'],
    ['R115', 'right-0', 'right', '0px'],
    ['R109', '-mb-1', 'margin-bottom', 'calc(0.25rem * -1)'],
    ['R114', 'gap-2', 'gap', '8px'],
    ['R116', 'focus-visible:outline-none', 'outline-style', 'none']
  ]

  it.each(ORGANISMS_LOT_6_CLASSES)(
    '%s the class %s generates %s with the Figma value',
    async (_tag, className, prop, expected) => {
      const root = await buildCss([className])
      const value = declOfClass(root, className, prop) ?? ''
      const resolved = resolveValue(value, collectScopes(root).light)
        .replace(/\s+/g, ' ')
        .trim()

      expect(rulesOfClass(root, className).length).toBeGreaterThan(0)
      expect(value).not.toBe('')
      expect(toPx(resolved).toUpperCase()).toBe(expected.toUpperCase())
    }
  )

  it.each([
    ['content-fade', 'from'],
    ['scrim-out', 'to']
  ])(
    'R105 the %s keyframe fades the scrim opacity at %s',
    async (name, step) => {
      const root = await buildCss(['animate-scrim-in', 'animate-scrim-out'])

      expect(keyframeDecl(root, name, step, 'opacity')).toBe('0')
    }
  )

  it('R111 the muted label reads an ancestor data-disabled="true"', async () => {
    const className = 'in-data-[disabled=true]:text-secondary'
    const root = await buildCss([className])
    const [rule] = rulesOfClass(root, className)

    expect(rule?.selector).toMatch(/data-disabled="?true"?/)
    expect(rule?.selector).toMatch(/^:where\(/)
  })

  // invariant: every class literal in the files stage 4 touches compiles
  // against the real `styles.css` (A89 pattern); later lots extend the list.
  const STAGE_4_SOURCES = [
    'components/molecules/MenuDropdown/MenuDropdown.tsx',
    'components/molecules/MenuDropdown/components/MenuItem.tsx',
    'components/organisms/BottomSheet/BottomSheet.tsx',
    'components/organisms/DateField/DateField.tsx',
    'components/organisms/DatePicker/DatePicker.tsx',
    'components/organisms/DatePicker/data/index.ts',
    'components/organisms/Dialog/Dialog.tsx',
    'components/organisms/Dialog/data/index.ts',
    'components/organisms/Drawer/Drawer.tsx',
    'components/organisms/Drawer/data/index.ts',
    'components/atoms/Cell/Cell.tsx',
    'components/atoms/NavItem/NavItem.tsx',
    'components/organisms/FilterBar/FilterBar.tsx',
    'components/organisms/List/List.tsx',
    'components/organisms/MenuDrawer/MenuDrawer.tsx',
    'components/organisms/MenuDrawer/data/index.ts',
    'components/organisms/Drawer/Drawer.tsx',
    'components/organisms/Modal/Modal.tsx',
    'components/organisms/Section/Section.tsx',
    'components/organisms/SideMenu/SideMenu.tsx',
    'components/organisms/SideMenu/components/ProfileButton.tsx',
    'components/organisms/Table/Table.styles.ts',
    'components/organisms/Table/Table.styles.ts',
    'components/organisms/Table/components/ColumnPreview.tsx',
    'components/organisms/Card/Card.tsx',
    'components/organisms/Modal/Modal.tsx',
    'components/molecules/TableCard/TableCard.tsx',
    'components/organisms/TableCardList/TableCardList.tsx',
    'components/organisms/NavigationBar/NavigationBar.tsx'
  ] as const

  it.each(STAGE_4_SOURCES)(
    'OSWEEP every class literal in %s generates CSS',
    async file => {
      const source = fs.readFileSync(path.join(__dirname, file), 'utf8')
      const classes = classLiteralsOf(source)
      const root = await buildCss(classes)
      const missing = classes.filter(
        className => rulesOfClass(root, className).length === 0
      )

      expect(classes.length).toBeGreaterThan(0)
      expect(missing).toEqual([])
    }
  )
})

// why: a breakpoint variant compiles to one rule under its `@media` and one
// forced by an ancestor `[data-viewport]`; jsdom has no layout, so the media
// condition and the selectors are the proof of the switch.
const variantRules = (root: Root, className: string) => {
  const rules = rulesOfClass(root, className)
  return {
    media: rules.filter(rule => enclosingMedia(rule) !== undefined),
    forced: rules.filter(rule => enclosingMedia(rule) === undefined)
  }
}

const VIEWPORT = (name: string) => new RegExp(`data-viewport=['"]?${name}`)

const expectTabletUp = (root: Root, className: string) => {
  const { forced, media } = variantRules(root, className)

  expect(media).toHaveLength(1)
  expect(enclosingMedia(media[0] as Rule)).toBe('(width >= 48rem)')
  expect(media[0]?.selector).toMatch(/:not\(:where\(\[data-viewport=/)
  expect(media[0]?.selector).toMatch(VIEWPORT('mobile'))
  expect(forced).toHaveLength(1)
  expect(forced[0]?.selector).toMatch(VIEWPORT('tablet'))
  expect(forced[0]?.selector).toMatch(VIEWPORT('desktop'))
  expect(forced[0]?.selector).not.toMatch(VIEWPORT('mobile'))
}

const expectDesktopUp = (root: Root, className: string) => {
  const { forced, media } = variantRules(root, className)

  expect(media).toHaveLength(1)
  expect(enclosingMedia(media[0] as Rule)).toBe('(width >= 64rem)')
  expect(media[0]?.selector).toMatch(VIEWPORT('mobile'))
  expect(media[0]?.selector).toMatch(VIEWPORT('tablet'))
  expect(forced).toHaveLength(1)
  expect(forced[0]?.selector).toMatch(VIEWPORT('desktop'))
  expect(forced[0]?.selector).not.toMatch(VIEWPORT('tablet'))
}

const expectPageFab = (root: Root, className: string) => {
  const { forced, media } = variantRules(root, className)
  const fab = /\[data-slot=['"]?page['"]?\]:has\(\[data-slot=['"]?fab/

  expect(media).toHaveLength(1)
  expect(enclosingMedia(media[0] as Rule)).toBe('(width < 48rem)')
  expect(media[0]?.selector).toMatch(fab)
  expect(media[0]?.selector).toMatch(/:not\(/)
  expect(media[0]?.selector).toMatch(VIEWPORT('tablet'))
  expect(forced).toHaveLength(1)
  expect(forced[0]?.selector).toMatch(fab)
  expect(forced[0]?.selector).toMatch(VIEWPORT('mobile'))
}

const expectMobileOnly = (root: Root, className: string) => {
  const { forced, media } = variantRules(root, className)

  expect(media).toHaveLength(1)
  expect(enclosingMedia(media[0] as Rule)).toBe('(width < 48rem)')
  expect(media[0]?.selector).toMatch(/:not\(:where\(\[data-viewport=/)
  expect(media[0]?.selector).toMatch(VIEWPORT('tablet'))
  expect(media[0]?.selector).toMatch(VIEWPORT('desktop'))
  expect(forced).toHaveLength(1)
  expect(forced[0]?.selector).toMatch(VIEWPORT('mobile'))
  expect(forced[0]?.selector).not.toMatch(VIEWPORT('tablet'))
}

describe('templates (figma-audit-templates)', () => {
  it('T001 breakpoints are 768 and 1024 in the tokens and the theme', async () => {
    const source = fs.readFileSync(path.join(__dirname, 'styles.css'), 'utf8')
    const root = await buildCss(['panel:flex', 'desktop:flex'])

    expect(breakpoint).toEqual({ panel: 768, desktop: 1024 })
    expect(source).toContain(`--breakpoint-panel: ${breakpoint.panel / 16}rem;`)
    expect(source).toContain(
      `--breakpoint-desktop: ${breakpoint.desktop / 16}rem;`
    )
    expect(enclosingMedia(ruleFor(root, 'panel:flex'))).toBe('(width >= 48rem)')
    expect(enclosingMedia(ruleFor(root, 'desktop:flex'))).toBe(
      '(width >= 64rem)'
    )
  })

  // invariant: criterion 2 as [variable, Painel Desktop/Tablet px, Painel
  // Mobile px], read from the Figma `layout` collection, apart from tokens.
  const PAGE_LAYOUT: ReadonlyArray<[string, number, number]> = [
    ['--layout-padding-large', 32, 24],
    ['--layout-padding-default', 24, 16],
    ['--layout-gap-large', 32, 24],
    ['--layout-gap-default', 24, 16]
  ]
  const SHARED_LAYOUT: ReadonlyArray<[string, number]> = [
    ['--layout-padding-small', 16],
    ['--layout-gap-small', 16],
    ['--content-gap-large', 16],
    ['--content-gap-default', 12],
    ['--content-gap-small', 8],
    ['--text-gap-large', 8],
    ['--text-gap-default', 4],
    ['--text-gap-small', 0]
  ]
  const APP_LAYOUT: ReadonlyArray<[string, number]> = [
    ['--layout-padding-large', 24],
    ['--layout-padding-default', 16],
    ['--layout-gap-large', 24],
    ['--layout-gap-default', 24]
  ]

  const layoutRule = (matches: (rule: Rule) => boolean) => {
    const found: Rule[] = []
    css.walkRules(rule => {
      if (matches(rule) && declIn(rule, '--layout-padding-large'))
        found.push(rule)
    })
    expect(found).toHaveLength(1)
    return found[0] as Rule
  }
  const pxOf = (rule: Rule, name: string) =>
    resolveValue(declIn(rule, name) ?? '', scopes.light)

  it.each(PAGE_LAYOUT)(
    'T002 %s is %ipx in Painel and %ipx in Painel Mobile',
    (name, panelPx, mobilePx) => {
      const narrow = layoutRule(
        rule =>
          enclosingMedia(rule) === '(width < 48rem)' &&
          rule.selectors.includes(':root')
      )
      const mobile = layoutRule(
        rule => rule.selector === "[data-viewport='mobile']"
      )
      const tablet = layoutRule(
        rule => rule.selector === "[data-viewport='tablet']"
      )
      const desktop = layoutRule(
        rule => rule.selector === "[data-viewport='desktop']"
      )

      expect(resolveValue(`var(${name})`, scopes.light)).toBe(`${panelPx}px`)
      expect(resolveValue(`var(${name})`, scopes.dark)).toBe(`${panelPx}px`)
      expect(pxOf(narrow, name)).toBe(`${mobilePx}px`)
      expect(pxOf(mobile, name)).toBe(`${mobilePx}px`)
      expect(pxOf(tablet, name)).toBe(`${panelPx}px`)
      expect(pxOf(desktop, name)).toBe(`${panelPx}px`)
    }
  )

  it.each(SHARED_LAYOUT)(
    'T002 %s is %ipx in every Painel width, with no width override',
    (name, px) => {
      css.walkRules(rule => {
        const scoped =
          enclosingMedia(rule) === '(width < 48rem)' ||
          rule.selector.startsWith('[data-viewport=')
        if (scoped) expect(declIn(rule, name)).toBeUndefined()
      })

      expect(resolveValue(`var(${name})`, scopes.light)).toBe(`${px}px`)
    }
  )

  it.each(APP_LAYOUT)(
    'T002 App keeps %s at %ipx at any width and over a data-viewport',
    (name, px) => {
      const app = layoutRule(rule => rule.selectors.includes(APP))
      const viewportIndex = sourceIndex(
        css,
        layoutRule(rule => rule.selector === "[data-viewport='mobile']")
      )

      expect(resolveValue(`var(${name})`, scopes.appLight)).toBe(`${px}px`)
      expect(resolveValue(`var(${name})`, scopes.appDark)).toBe(`${px}px`)
      expect(app.selectors).toContain("[data-platform='app'] [data-viewport]")
      expect(app.selectors).toContain("[data-platform='app'][data-viewport]")
      expect(sourceIndex(css, app)).toBeGreaterThan(viewportIndex)
    }
  )

  it('L1A tablet-up, desktop-up and page-fab compile to the frame conditions', async () => {
    const root = await buildCss([
      'tablet-up:flex',
      'desktop-up:flex',
      'page-fab:pb-24'
    ])

    expectTabletUp(root, 'tablet-up:flex')
    expectDesktopUp(root, 'desktop-up:flex')
    expectPageFab(root, 'page-fab:pb-24')
  })

  // invariant: the class proofs of criteria 3-13, 17 and 18 (lot 2) of
  // `.tasks/figma-audit-templates.md` as [tag, class, property, Painel Light
  // value at a wide root]; Painel Mobile values of `layout` are T002's.
  const TEMPLATES_LOT_2_CLASSES: ReadonlyArray<
    [string, string, string, string]
  > = [
    ['T003', 'h-16', 'height', '64px'],
    ['T003', 'shrink-0', 'flex-shrink', '0'],
    ['T003', 'items-center', 'align-items', 'center'],
    ['T003', 'justify-between', 'justify-content', 'space-between'],
    ['T003', 'border-b', 'border-bottom-width', '1px'],
    ['T003', 'border-default', 'border-color', '#DEE1E8'],
    ['T003', 'bg-surface', 'background-color', '#FEFEFE'],
    ['T003', 'px-layout-padding-default', 'padding-inline', '24px'],
    ['T003', 'h-8', 'height', '32px'],
    ['T003', 'size-12', 'width', '48px'],
    ['T003', 'tablet-up:hidden', 'display', 'none'],
    ['T004', 'w-sidebar-collapsed', 'width', '64px'],
    ['T004', 'desktop-up:w-sidebar', 'width', '240px'],
    ['T004', 'desktop-up:hidden', 'display', 'none'],
    ['T004', 'desktop-up:block', 'display', 'block'],
    ['T004', 'desktop-up:flex', 'display', 'flex'],
    ['T004', 'desktop-up:inline-flex', 'display', 'inline-flex'],
    ['T004', 'p-4', 'padding', '16px'],
    ['T004', 'desktop-up:py-0', 'padding-block', '0px'],
    ['T004', 'py-3', 'padding-block', '12px'],
    ['T004', 'desktop-up:pt-0', 'padding-top', '0px'],
    ['T004', 'desktop-up:pb-4', 'padding-bottom', '16px'],
    ['T004', 'w-8', 'width', '32px'],
    ['T004', 'p-1.5', 'padding', '6px'],
    ['T004', 'desktop-up:w-full', 'width', '100%'],
    ['T004', 'desktop-up:justify-start', 'justify-content', 'flex-start'],
    ['T004', 'desktop-up:px-2.5', 'padding-inline', '10px'],
    ['T004', 'desktop-up:py-1.5', 'padding-block', '6px'],
    ['T004', 'desktop-up:py-2', 'padding-block', '8px'],
    ['T004', 'p-1', 'padding', '4px'],
    ['T004', 'bg-selected', 'background-color', '#A3ACBD33'],
    ['T004', 'desktop-up:bg-transparent', 'background-color', 'transparent'],
    ['T004', 'desktop-up:hover:bg-hover', 'background-color', '#A3ACBD1A'],
    ['T005', 'flex-col', 'flex-direction', 'column'],
    ['T005', 'tablet-up:flex-row', 'flex-direction', 'row'],
    ['T005', 'hidden', 'display', 'none'],
    ['T005', 'tablet-up:flex', 'display', 'flex'],
    ['T006', 'mx-auto', 'margin-inline', 'auto'],
    ['T006', 'w-full', 'width', '100%'],
    ['T006', 'max-w-content-max', 'max-width', '1440px'],
    ['T006', 'gap-layout-gap-large', 'gap', '32px'],
    ['T006', 'pt-layout-padding-large', 'padding-top', '32px'],
    ['T006', 'px-layout-padding-default', 'padding-inline', '24px'],
    ['T006', 'pb-layout-padding-large', 'padding-bottom', '32px'],
    ['T006', 'bg-page', 'background-color', '#FEFEFE'],
    ['T008', 'gap-layout-gap-large', 'gap', '32px'],
    ['T009', 'gap-layout-gap-default', 'gap', '24px'],
    [
      'T010',
      'grid-cols-2',
      'grid-template-columns',
      'repeat(2, minmax(0, 1fr))'
    ],
    ['T010', 'gap-3', 'gap', '12px'],
    ['T010', 'tablet-up:grid-flow-col', 'grid-auto-flow', 'column'],
    ['T010', 'tablet-up:auto-cols-fr', 'grid-auto-columns', 'minmax(0, 1fr)'],
    ['T010', 'tablet-up:grid-cols-none', 'grid-template-columns', 'none'],
    ['T010', 'tablet-up:gap-4', 'gap', '16px'],
    ['T011', 'p-4', 'padding', '16px'],
    ['T011', 'tablet-up:p-6', 'padding', '24px'],
    ['T011', 'text-number-medium', 'font-size', '24px'],
    ['T011', 'tablet-up:text-number-large', 'font-size', '32px'],
    ['T012', 'flex-1', 'flex', '1'],
    ['T013', 'gap-4', 'gap', '16px'],
    ['T013', 'desktop-up:grid', 'display', 'grid'],
    [
      'T013',
      'desktop-up:grid-cols-2',
      'grid-template-columns',
      'repeat(2, minmax(0, 1fr))'
    ],
    ['T017', 'fixed', 'position', 'fixed'],
    ['T017', 'right-4', 'right', '16px'],
    ['T017', 'bottom-6', 'bottom', '24px'],
    ['T017', 'size-14', 'width', '56px'],
    ['T017', 'size-14', 'height', '56px'],
    ['T017', 'rounded-full', 'border-radius', 'calc(infinity * 1px)'],
    ['T017', 'bg-action-primary', 'background-color', '#27272F'],
    ['T017', 'shadow-elevation-high-bottom', '--tw-shadow', '0px 10px 28px'],
    ['T017', 'tablet-up:hidden', 'display', 'none'],
    ['T018', 'page-fab:pb-24', 'padding-bottom', '96px'],
    ['T018', 'page-fab:hidden', 'display', 'none']
  ]

  // invariant: the class proofs of criteria 14-16 (lot 3), same shape.
  const TEMPLATES_LOT_3_CLASSES: ReadonlyArray<
    [string, string, string, string]
  > = [
    ['T014', 'text-size-400', 'font-size', '30px'],
    ['T014', 'text-size-400', 'line-height', '36px'],
    ['T014', 'font-semibold', 'font-weight', '600'],
    ['T014', 'text-primary', 'color', '#27272F'],
    ['T015', 'text-size-50', 'font-size', '14px'],
    ['T015', 'leading-5', 'line-height', '20px'],
    ['T015', 'font-normal', 'font-weight', '400'],
    ['T015', 'text-secondary', 'color', '#686F7A'],
    ['T016', 'items-center', 'align-items', 'center'],
    ['T016', 'gap-4', 'gap', '16px'],
    ['T016', 'gap-1', 'gap', '4px'],
    ['T016', 'gap-2', 'gap', '8px'],
    ['T016', 'gap-6', 'gap', '24px']
  ]

  it.each([...TEMPLATES_LOT_2_CLASSES, ...TEMPLATES_LOT_3_CLASSES])(
    '%s the class %s generates %s with the Figma value',
    async (_tag, className, prop, expected) => {
      const root = await buildCss([className])
      const value = declOfClass(root, className, prop) ?? ''
      const resolved = resolveValue(value, collectScopes(root).light)
        .replace(/\s+/g, ' ')
        .trim()

      expect(rulesOfClass(root, className).length).toBeGreaterThan(0)
      expect(value).not.toBe('')
      if (prop === '--tw-shadow') expect(resolved).toContain(expected)
      else expect(toPx(resolved).toUpperCase()).toBe(expected.toUpperCase())
    }
  )

  it.each([
    ['T003', 'tablet-up:hidden'],
    ['T005', 'tablet-up:flex-row'],
    ['T005', 'tablet-up:flex'],
    ['T010', 'tablet-up:grid-flow-col'],
    ['T010', 'tablet-up:gap-4'],
    ['T011', 'tablet-up:p-6'],
    ['T011', 'tablet-up:text-number-large'],
    ['T017', 'tablet-up:hidden']
  ])(
    '%s %s switches at 768 and under data-viewport tablet or desktop',
    async (_tag, className) => {
      expectTabletUp(await buildCss([className]), className)
    }
  )

  it.each([
    ['T004', 'desktop-up:w-sidebar'],
    ['T004', 'desktop-up:hidden'],
    ['T004', 'desktop-up:block'],
    ['T004', 'desktop-up:inline-flex'],
    ['T005', 'desktop-up:w-sidebar'],
    ['T013', 'desktop-up:grid'],
    ['T013', 'desktop-up:grid-cols-2']
  ])(
    '%s %s switches at 1024 and under data-viewport desktop only',
    async (_tag, className) => {
      expectDesktopUp(await buildCss([className]), className)
    }
  )

  it.each([
    ['T018', 'page-fab:pb-24'],
    ['T018', 'page-fab:hidden']
  ])(
    '%s %s applies only on Mobile inside a Page with a FAB',
    async (_tag, className) => {
      expectPageFab(await buildCss([className]), className)
    }
  )

  // invariant: the class proofs of criteria 19-25, 28 and 29 (lot 4), same
  // shape; Mobile overrides use `mobile-only:`, the 768-1023 ones tablet-up.
  const TEMPLATES_LOT_4_CLASSES: ReadonlyArray<
    [string, string, string, string]
  > = [
    ['T019', 'w-drawer-tablet', 'width', '620px'],
    ['T019', 'desktop-up:w-drawer', 'width', '1000px'],
    [
      'T019',
      'desktop-up:max-w-drawer-modal',
      'max-width',
      'calc(100vw - 0.25rem * 80)'
    ],
    ['T019', 'top-3', 'top', '12px'],
    ['T019', 'right-3', 'right', '12px'],
    ['T019', 'bottom-3', 'bottom', '12px'],
    ['T019', 'rounded-xl', 'border-radius', '12px'],
    ['T020', 'mobile-only:inset-0', 'inset', '0px'],
    ['T020', 'mobile-only:w-auto', 'width', 'auto'],
    ['T020', 'mobile-only:rounded-none', 'border-radius', '0'],
    ['T020', 'mobile-only:shadow-none', '--tw-shadow', '0 0 #0000'],
    ['T020', 'mobile-only:hidden', 'display', 'none'],
    ['T020', 'mobile-only:h-14', 'height', '56px'],
    ['T020', 'mobile-only:min-h-14', 'min-height', '56px'],
    ['T020', 'mobile-only:px-1', 'padding-inline', '4px'],
    ['T020', 'mobile-only:gap-1', 'gap', '4px'],
    ['T020', 'border-b', 'border-bottom-width', '1px'],
    ['T020', 'border-default', 'border-color', '#DEE1E8'],
    ['T021', 'mobile-only:size-12', 'width', '48px'],
    ['T021', 'mobile-only:size-12', 'height', '48px'],
    ['T021', 'mobile-only:p-3', 'padding', '12px'],
    ['T021', 'mobile-only:rounded-xl', 'border-radius', '12px'],
    ['T021', 'mobile-only:bg-transparent', 'background-color', 'transparent'],
    ['T021', 'mobile-only:inline-flex', 'display', 'inline-flex'],
    ['T021', 'mobile-only:gap-0', 'gap', '0px'],
    ['T021', 'mobile-only:text-icon-24!', 'font-size', '24px'],
    ['T021', 'mobile-only:hidden', 'display', 'none'],
    ['T022', 'mobile-only:px-4', 'padding-inline', '16px'],
    ['T022', 'mobile-only:py-6', 'padding-block', '24px'],
    ['T022', 'mobile-only:gap-12', 'gap', '48px'],
    ['T022', 'px-6', 'padding-inline', '24px'],
    ['T022', 'py-8', 'padding-block', '32px'],
    ['T022', 'gap-4', 'gap', '16px'],
    ['T023', 'mobile-only:p-0', 'padding', '0px'],
    ['T023', 'mobile-only:h-full', 'height', '100%'],
    ['T023', 'mobile-only:max-w-none', 'max-width', 'none'],
    ['T023', 'mobile-only:rounded-none', 'border-radius', '0'],
    ['T023', 'mobile-only:shadow-none', '--tw-shadow', '0 0 #0000'],
    ['T023', 'mobile-only:gap-2', 'gap', '8px'],
    ['T023', 'mobile-only:px-4', 'padding-inline', '16px'],
    ['T023', 'mobile-only:py-2', 'padding-block', '8px'],
    ['T023', 'mobile-only:text-size-100', 'font-size', '18px'],
    ['T023', 'mobile-only:font-medium', 'font-weight', '500'],
    ['T023', 'mobile-only:p-4', 'padding', '16px'],
    ['T023', 'mobile-only:flex-col', 'flex-direction', 'column'],
    ['T023', 'mobile-only:pt-3', 'padding-top', '12px'],
    ['T023', 'mobile-only:pb-6', 'padding-bottom', '24px'],
    ['T023', 'mobile-only:*:w-full', 'width', '100%'],
    ['T023', 'mobile-only:hidden', 'display', 'none'],
    ['T024', 'mobile-only:p-0', 'padding', '0px'],
    ['T024', 'mobile-only:border-0', 'border-width', '0px'],
    ['T024', 'mobile-only:rounded-none', 'border-radius', '0'],
    ['T024', 'mobile-only:bg-transparent', 'background-color', 'transparent'],
    ['T024', 'gap-4', 'gap', '16px'],
    ['T025', 'tablet-up:flex-1', 'flex', '1'],
    ['T025', 'tablet-up:max-w-none', 'max-width', 'none'],
    ['T025', 'desktop-up:basis-80', 'flex-basis', '320px'],
    ['T025', 'desktop-up:max-w-90', 'max-width', '360px'],
    ['T025', 'ml-auto', 'margin-left', 'auto'],
    ['T028', 'hidden', 'display', 'none'],
    ['T028', 'desktop-up:table-cell', 'display', 'table-cell'],
    ['T028', 'desktop-up:flex', 'display', 'flex'],
    ['T029', 'overflow-hidden', 'overflow', 'hidden'],
    ['T029', 'tablet-up:overflow-x-auto', 'overflow-x', 'auto'],
    ['W4A', 'pr-4', 'padding-right', '16px'],
    ['W4A', 'desktop-up:pr-2', 'padding-right', '8px'],
    ['W4A', 'pl-4', 'padding-left', '16px'],
    ['W4A', 'desktop-up:pl-2', 'padding-left', '8px']
  ]

  it.each(TEMPLATES_LOT_4_CLASSES)(
    '%s the class %s generates %s with the Figma value',
    async (_tag, className, prop, expected) => {
      const root = await buildCss([className])
      const value = declOfClass(root, className, prop) ?? ''
      const resolved = resolveValue(value, collectScopes(root).light)
        .replace(/\s+/g, ' ')
        .trim()

      expect(rulesOfClass(root, className).length).toBeGreaterThan(0)
      expect(value).not.toBe('')
      if (prop === '--tw-shadow') expect(resolved).toContain(expected)
      else expect(toPx(resolved).toUpperCase()).toBe(expected.toUpperCase())
    }
  )

  it.each([
    ['T020', 'mobile-only:inset-0'],
    ['T020', 'mobile-only:w-auto'],
    ['T020', 'mobile-only:rounded-none'],
    ['T020', 'mobile-only:shadow-none'],
    ['T020', 'mobile-only:hidden'],
    ['T020', 'mobile-only:h-14'],
    ['T020', 'mobile-only:min-h-14'],
    ['T020', 'mobile-only:px-1'],
    ['T020', 'mobile-only:gap-1'],
    ['T021', 'mobile-only:size-12'],
    ['T021', 'mobile-only:p-3'],
    ['T021', 'mobile-only:rounded-xl'],
    ['T021', 'mobile-only:bg-transparent'],
    ['T021', 'mobile-only:inline-flex'],
    ['T021', 'mobile-only:gap-0'],
    ['T021', 'mobile-only:text-icon-24!'],
    ['T022', 'mobile-only:px-4'],
    ['T022', 'mobile-only:py-6'],
    ['T022', 'mobile-only:gap-12'],
    ['T023', 'mobile-only:p-0'],
    ['T023', 'mobile-only:h-full'],
    ['T023', 'mobile-only:max-w-none'],
    ['T023', 'mobile-only:gap-2'],
    ['T023', 'mobile-only:py-2'],
    ['T023', 'mobile-only:text-size-100'],
    ['T023', 'mobile-only:font-medium'],
    ['T023', 'mobile-only:p-4'],
    ['T023', 'mobile-only:flex-col'],
    ['T023', 'mobile-only:pt-3'],
    ['T023', 'mobile-only:pb-6'],
    ['T024', 'mobile-only:border-0'],
    ['T024', 'mobile-only:bg-transparent']
  ])(
    '%s %s applies below 768 and under data-viewport mobile only',
    async (_tag, className) => {
      expectMobileOnly(await buildCss([className]), className)
    }
  )

  it.each([
    ['T025', 'tablet-up:flex-1'],
    ['T025', 'tablet-up:max-w-none'],
    ['T029', 'tablet-up:overflow-x-auto']
  ])(
    '%s %s switches at 768 and under data-viewport tablet or desktop',
    async (_tag, className) => {
      expectTabletUp(await buildCss([className]), className)
    }
  )

  it.each([
    ['T019', 'desktop-up:w-drawer'],
    ['T019', 'desktop-up:max-w-drawer-modal'],
    ['T025', 'desktop-up:basis-80'],
    ['T025', 'desktop-up:max-w-90'],
    ['T028', 'desktop-up:table-cell'],
    ['T028', 'desktop-up:flex'],
    ['W4A', 'desktop-up:pr-2'],
    ['W4A', 'desktop-up:pl-2']
  ])(
    '%s %s switches at 1024 and under data-viewport desktop only',
    async (_tag, className) => {
      expectDesktopUp(await buildCss([className]), className)
    }
  )

  it('W4B mobile-only compiles to the complement of tablet-up', async () => {
    const root = await buildCss(['mobile-only:flex'])

    expectMobileOnly(root, 'mobile-only:flex')
  })

  // invariant: an override must come after the class it overrides, or the
  // base class wins at equal specificity.
  it.each([
    ['T019', 'w-drawer-tablet', 'desktop-up:w-drawer'],
    ['T020', 'top-3', 'mobile-only:inset-0'],
    ['T020', 'w-drawer-tablet', 'mobile-only:w-auto'],
    ['T021', 'text-icon-16!', 'mobile-only:text-icon-24!'],
    [
      'T021',
      'not-disabled:hover:bg-subtle-hover',
      'mobile-only:not-disabled:hover:bg-action-subtle'
    ],
    [
      'T021',
      'not-disabled:active:inset-ring-border-strong',
      'mobile-only:not-disabled:active:inset-ring-action-primary'
    ],
    ['T023', 'pt-6', 'mobile-only:py-2'],
    ['T023', 'pt-4', 'mobile-only:p-4'],
    ['T025', 'tablet-up:flex-1', 'desktop-up:basis-80'],
    ['T025', 'tablet-up:max-w-none', 'desktop-up:max-w-90'],
    ['T029', 'overflow-hidden', 'tablet-up:overflow-x-auto'],
    ['W4A', 'pr-4', 'desktop-up:pr-2']
  ])('W4C %s %s gives way to %s', async (_tag, base, override) => {
    const root = await buildCss([base, override])
    const index = (className: string) =>
      Math.max(
        ...rulesOfClass(root, className).map(rule => sourceIndex(root, rule))
      )

    expect(rulesOfClass(root, override).length).toBeGreaterThan(0)
    expect(index(override)).toBeGreaterThan(index(base))
  })

  it('T004 the rail highlight of a branch gives way to hover from 1024', async () => {
    const root = await buildCss([
      'hover:bg-hover',
      'desktop-up:bg-transparent',
      'desktop-up:hover:bg-hover'
    ])
    const index = (className: string) =>
      Math.max(
        ...rulesOfClass(root, className).map(rule => sourceIndex(root, rule))
      )

    expect(index('desktop-up:bg-transparent')).toBeGreaterThan(
      index('hover:bg-hover')
    )
    expect(index('desktop-up:hover:bg-hover')).toBeGreaterThan(
      index('desktop-up:bg-transparent')
    )
  })

  it('T018 the Mobile FAB end wins over the layout padding of main', async () => {
    const root = await buildCss(['pb-layout-padding-large', 'page-fab:pb-24'])
    const [fab] = variantRules(root, 'page-fab:pb-24').media

    expect(fab).toBeDefined()
    expect(sourceIndex(root, fab as Rule)).toBeGreaterThan(
      sourceIndex(root, ruleFor(root, 'pb-layout-padding-large'))
    )
  })

  // invariant: the class proofs of the re-audit (lot 6, R201-R207), same
  // shape as lot 4; Mobile switches use `mobile-only:`.
  const TEMPLATES_LOT_6_CLASSES: ReadonlyArray<
    [string, string, string, string]
  > = [
    ['R201', 'flex-nowrap', 'flex-wrap', 'nowrap'],
    ['R201', 'flex-1', 'flex', '1'],
    ['R201', 'min-w-0', 'min-width', '0px'],
    ['R201', 'shrink-0', 'flex-shrink', '0'],
    ['R203', 'gap-x-6', 'column-gap', '24px'],
    ['R203', 'gap-y-2', 'row-gap', '8px'],
    ['R203', 'flex-wrap', 'flex-wrap', 'wrap'],
    ['R205', 'hidden', 'display', 'none'],
    ['R205', 'mobile-only:flex', 'display', 'flex'],
    ['R205', 'mobile-only:hidden', 'display', 'none'],
    ['R205', 'flex-col', 'flex-direction', 'column'],
    ['R205', 'gap-2', 'gap', '8px'],
    ['R205', 'pt-3', 'padding-top', '12px'],
    ['R205', 'px-4', 'padding-inline', '16px'],
    ['R205', 'pb-6', 'padding-bottom', '24px'],
    ['R205', '*:w-full', 'width', '100%'],
    ['R205', 'border-t', 'border-top-width', '1px'],
    ['R206', 'flex-wrap', 'flex-wrap', 'wrap'],
    ['R206', 'gap-x-3', 'column-gap', '12px'],
    ['R206', 'mobile-only:flex-1', 'flex', '1'],
    ['R206', 'mobile-only:flex-col', 'flex-direction', 'column'],
    ['R206', 'mobile-only:items-start', 'align-items', 'flex-start'],
    ['R206', 'mobile-only:order-last', 'order', '9999'],
    ['R206', 'w-full', 'width', '100%'],
    ['R207', 'mobile-only:flex-col', 'flex-direction', 'column'],
    ['R207', 'mobile-only:gap-3', 'gap', '12px'],
    ['R209', 'mobile-only:flex-1', 'flex', '1'],
    ['R209', 'mobile-only:min-w-0', 'min-width', '0px'],
    ['R209', 'mobile-only:max-w-none', 'max-width', 'none']
  ]

  it.each(TEMPLATES_LOT_6_CLASSES)(
    '%s the class %s generates %s with the Figma value',
    async (_tag, className, prop, expected) => {
      const root = await buildCss([className])
      const value = declOfClass(root, className, prop) ?? ''
      const resolved = resolveValue(value, collectScopes(root).light)
        .replace(/\s+/g, ' ')
        .trim()

      expect(rulesOfClass(root, className).length).toBeGreaterThan(0)
      expect(value).not.toBe('')
      expect(toPx(resolved)).toBe(expected)
    }
  )

  it.each([
    ['R205', 'mobile-only:flex'],
    ['R205', 'mobile-only:hidden'],
    ['R206', 'mobile-only:flex-1'],
    ['R206', 'mobile-only:flex-col'],
    ['R206', 'mobile-only:items-start'],
    ['R206', 'mobile-only:order-last'],
    ['R207', 'mobile-only:flex-col'],
    ['R207', 'mobile-only:gap-3'],
    ['R209', 'mobile-only:flex-1'],
    ['R209', 'mobile-only:min-w-0'],
    ['R209', 'mobile-only:max-w-none']
  ])(
    '%s %s applies below 768 and under data-viewport mobile only',
    async (_tag, className) => {
      expectMobileOnly(await buildCss([className]), className)
    }
  )

  // invariant: each Mobile switch comes after the Painel class it overrides.
  it.each([
    ['R205', 'hidden', 'mobile-only:flex'],
    ['R205', 'flex', 'mobile-only:hidden'],
    ['R206', 'items-center', 'mobile-only:items-start'],
    ['R207', 'gap-4', 'mobile-only:gap-3'],
    ['R209', 'basis-80', 'mobile-only:flex-1'],
    ['R209', 'min-w-70', 'mobile-only:min-w-0'],
    ['R209', 'max-w-90', 'mobile-only:max-w-none']
  ])('%s %s gives way to %s', async (_tag, base, override) => {
    const root = await buildCss([base, override])
    const index = (className: string) =>
      Math.max(
        ...rulesOfClass(root, className).map(rule => sourceIndex(root, rule))
      )

    expect(rulesOfClass(root, override).length).toBeGreaterThan(0)
    expect(index(override)).toBeGreaterThan(index(base))
  })

  // invariant: every class literal in the files stage 5 touches compiles
  // against the real `styles.css` (A89 pattern); later lots extend the list.
  const STAGE_5_SOURCES = [
    'components/atoms/FloatingButton/FloatingButton.tsx',
    'components/atoms/NavItem/NavItem.tsx',
    'components/molecules/Paginator/Paginator.styles.ts',
    'components/molecules/StatCard/StatCard.tsx',
    'components/organisms/PageBody/PageBody.tsx',
    'components/organisms/PageHeader/PageHeader.tsx',
    'components/organisms/Drawer/Drawer.tsx',
    'components/organisms/Modal/Modal.tsx',
    'components/organisms/Section/Section.tsx',
    'components/organisms/SideMenu/SideMenu.tsx',
    'components/organisms/SideMenu/components/ProfileButton.tsx',
    'components/organisms/Table/Table.styles.ts',
    'components/templates/Page/Page.tsx'
  ] as const

  it.each(STAGE_5_SOURCES)(
    'TSWEEP every class literal in %s generates CSS',
    async file => {
      const source = fs.readFileSync(path.join(__dirname, file), 'utf8')
      const classes = classLiteralsOf(source)
      const root = await buildCss(classes)
      const missing = classes.filter(
        className => rulesOfClass(root, className).length === 0
      )

      expect(classes.length).toBeGreaterThan(0)
      expect(missing).toEqual([])
    }
  )
})
