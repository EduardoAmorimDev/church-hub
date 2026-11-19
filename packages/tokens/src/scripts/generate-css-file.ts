import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { colors } from '../colors'
import { icon } from '../icon'
import { layout } from '../layout'
import { layer, motion } from '../motion'
import { radius } from '../radius'
import { brand, platform, semantic } from '../semantic'
import { elevation } from '../shadow'
import { size } from '../size'
import { typography } from '../typography'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function kebabCase(value: string) {
  return value
    .replace(/[A-Z]/g, sub => `-${sub.toLowerCase()}`)
    .replace(/_/g, '-')
    .replace(/(\d+)/g, '-$1')
    .replace(/^-/, '')
}

type TokenValue = string | number | { [key: string]: TokenValue }

function collectVariables(
  value: TokenValue,
  pathParts: string[],
  variables: Array<{ nameParts: string[]; value: string }>,
  numberUnit: string
) {
  if (typeof value === 'string') {
    variables.push({ nameParts: pathParts, value })
    return
  }

  if (typeof value === 'number') {
    variables.push({
      nameParts: pathParts,
      value: `${value}${numberUnit}`
    })
    return
  }

  for (const [key, nested] of Object.entries(value)) {
    collectVariables(nested, [...pathParts, key], variables, numberUnit)
  }
}

function buildCssFile(
  tokensList: Array<{
    tokens: TokenValue
    prefix?: string[]
    numberUnit?: string
  }>
) {
  const variables: Array<{ nameParts: string[]; value: string }> = []

  for (const { tokens, prefix, numberUnit } of tokensList) {
    collectVariables(tokens, prefix ?? [], variables, numberUnit ?? '')
  }

  let line = ''
  line += '/* AUTO-GENERATED. DO NOT EDIT. */\n'
  line += ':root {\n'

  for (const variable of variables) {
    const name = variable.nameParts.map(part => kebabCase(part)).join('-')
    line += `  --${name}: ${variable.value};\n`
  }

  line += '}'
  return line
}

function writeCssFile(contents: string) {
  // why: CSS resolvers (Turbopack, postcss-import) do not read the package
  // `exports` field, so the file must live at the path literally imported:
  // `@church/tokens/styles/root.css` → `<package-root>/styles/root.css`.
  const filePath = path.join(__dirname, '../../styles/root.css')

  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  fs.writeFileSync(filePath, contents, 'utf8')
  console.log('Wrote', filePath)
}

writeCssFile(
  buildCssFile([
    { tokens: colors },
    { tokens: typography, prefix: ['typography'], numberUnit: 'px' },
    { tokens: icon, prefix: ['icon'], numberUnit: 'px' },
    // why: `--radius-*` is Tailwind's own theme namespace; a token of the same
    // name would make the `@theme` mapping refer to itself.
    { tokens: radius, prefix: ['border-radius'], numberUnit: 'px' },
    // why: both themes live side by side; `@church/ui` picks one per scope
    // (`@theme` for light, its `[data-theme='dark']` block for dark).
    { tokens: semantic, prefix: ['semantic'] },
    // why: Painel/App modes of Figma `platform/*`; `@church/ui` swaps them
    // under `[data-platform='app']`, crossed with `[data-theme='dark']`.
    { tokens: platform, prefix: ['platform'] },
    { tokens: brand, prefix: ['brand'] },
    { tokens: elevation, prefix: ['elevation'] },
    { tokens: size, prefix: ['size'], numberUnit: 'px' },
    { tokens: layout, prefix: ['layout'], numberUnit: 'px' },
    {
      tokens: motion.duration,
      prefix: ['motion', 'duration'],
      numberUnit: 'ms'
    },
    { tokens: motion.easing, prefix: ['motion', 'easing'] },
    { tokens: layer, prefix: ['layer'] }
  ])
)
