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
import { DAY_SIZE } from './components/molecules/DatePicker/data'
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
import { DRAWER_SLIDE } from './components/organisms/Drawer/data'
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
    if (!target) return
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

// invariant: criteria 7, 18, 26, 27 and 31 of `.tasks/lamb-overlays.md` as
// resolved CSS, written apart from the `@theme` values they check.
const OVERLAY_GEOMETRY: ReadonlyArray<[string, string, string]> = [
  ['max-h-dialog', 'max-height', 'calc(100% - 16px)'],
  ['w-drawer', 'width', '1000px'],
  ['max-w-drawer-modal', 'max-width', 'calc(100% - 48px)'],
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
  ['w-menu-drawer', 'width', '390px'],
  ['w-drawer', 'width', '1000px']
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
  expect(enclosingMedia(panel)).toBe('(width >= 60rem)')
  expect(panel.selector).toContain(':not(:where([data-viewport="mobile"]) *)')
  expect(density.desktopPx).toBe(panelPx)
  expect(enclosingMedia(desktop)).toBeUndefined()
  expect(desktop.selector).toContain(':where([data-viewport="desktop"])')
  expect(sourceIndex(css, desktop)).toBeGreaterThan(sourceIndex(css, app))
}

// invariant: criteria 40, 41, 43 and 44 of `.tasks/lamb-molecules.md` as
// [App px, Painel px], written apart from the class tables they check.
const TOUCH_DENSITY_PX: ReadonlyArray<
  [string, () => string, string, [number, number]]
> = [['default options gap', () => OPTIONS_GAP.default, 'row-gap', [0, 12]]]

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
    expect(
      platformSelectors.every(selector => [APP, APP_DARK].includes(selector))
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

    expect(breakpoint.panel).toBe(960)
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

      expect(enclosingMedia(wide)).toBe('(width >= 60rem)')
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

  it.each(TOUCH_DENSITY_PX)(
    'radio density resolves in CSS (C42): %s',
    (_name, classes, prop, expected) => {
      expectAutoDensity(densityOf(classes(), prop), expected)
    }
  )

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

  // invariant: criterion 86 of `.tasks/lamb-molecules.md` as [App px, Painel
  // px], written apart from `DAY_SIZE`.
  it.each(['width', 'height'])(
    'datepicker day size resolves in CSS (C87): %s',
    prop => {
      expectAutoDensity(densityOf(DAY_SIZE, prop), [44, 40])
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
      const rule = ruleFor(css, utility)
      const value = declIn(rule, prop)

      expect(value).toBeDefined()
      expect(remToPx(resolveValue(value ?? '', scopes.light))).toBe(expected)
      expect(enclosingMedia(rule)).toBeUndefined()
    }
  )

  it('layout size tokens (C1)', () => {
    expect(size).toEqual({
      drawer: 1000,
      sidebar: 240,
      sidebarCollapsed: 64,
      contentMax: 1440,
      menuDrawer: 390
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
      'header padding-inline',
      () => DIALOG_HEADER_DENSITY,
      'padding-inline',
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
      expect(enclosingMedia(panel)).toBe('(width >= 60rem)')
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
      expect(enclosingMedia(panel)).toBe('(width >= 60rem)')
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
      'skeleton-pulse 1.4s ease-in-out infinite'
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

    expect(users).toEqual([
      '../../apps/backoffice/app/login/LoginPage.tsx',
      '.storybook/decorators.tsx',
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
