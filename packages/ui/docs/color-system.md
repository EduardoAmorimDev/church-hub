## Color System

Colour follows the three layers of the Figma Lamb file (Cores `14194:718`, Temas `14194:719`):

1. **Primitives** (`.colors-primitive`): the raw values in `colors` of `@church/tokens`.
2. **Generic** (`colors-generic`): names the ramps (`blue-67`, `neutral-17`) and carries the four
   theme modes.
3. **Semantic** (`colors-semantic`): names the use (`text-primary`, `bg-page`, `border-default`,
   `bg-accent-solid`). Components and screens use only this layer.

### Primitive colors (`@church/tokens`)

Primitive colors are named `{color}{value}`, where the value is a step on the ramp:

| Value | Meaning  |
| ----- | -------- |
| 17    | Lightest |
| 33    | Light    |
| 50    | Medium   |
| 67    | Dark     |
| 83    | Darker   |
| 100   | Darkest  |

**Available colors:** `grey`, `red`, `orange`, `yellow`, `lime`, `green`, `cyan`, `blue`, `indigo`,
`purple`, `pink`. `grey00` (`#FFFFFF`) and `grey999` (`#27272F`) are white and near-black. Each hue
also has a `*_alpha` base, the colour Figma's `<hue>/a10`, `a20` and `a40` tint at 10, 20 and 40%
(`bg-blue-alpha/10`).

```ts
import { colors } from '@church/tokens'

colors.blue50 // '#4994FF'
colors.grey999 // '#27272F'
```

### Generated CSS and Tailwind

`npm run build -w @church/tokens` writes every token as a CSS variable in
`@church/tokens/styles/root.css`. `packages/ui/src/styles.css` imports that file and maps the
variables into Tailwind's `@theme`. The generic ramps become `--color-<hue>-<step>`, and the grey
ramp is `neutral`:

```css
@theme {
  --color-blue-50: var(--blue-50);
  --color-neutral-50: var(--grey-50);
}
```

### The four themes

Figma has four modes: Painel Light, Painel Dark, App Light and App Dark. In code they are two
attributes on the root element (`<html>`), and with neither attribute the result is Painel Light,
the default:

| Theme        | Attributes                                    |
| ------------ | --------------------------------------------- |
| Painel Light | none                                          |
| Painel Dark  | `data-theme="dark"`                           |
| App Light    | `data-platform="app"`                         |
| App Dark     | `data-platform="app"` and `data-theme="dark"` |

- `data-theme="dark"` swaps the generic ramps (17 ↔ 100, 33 ↔ 83, 50 ↔ 67, 00 ↔ 999) and, through
  them, every semantic token.
- `data-platform="app"` swaps only the platform tokens (Figma `platform/*`): `bg-action-primary`
  with its hover and pressed, `text-on-primary`, the focus ring, `text-action` with its hover and
  `bg-action-subtle`. The highlight is black in Painel and blue in App; everything else is the same.
  Any other `data-platform` value is Painel.

```tsx
<p className="text-primary">Main text</p>
<button className="bg-action-primary text-on-primary">Salvar</button>
```

Storybook switches the theme and the platform from its toolbar. The full token table, with the
four values of each token, is in `figma-components.md`.
