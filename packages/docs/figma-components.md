# Figma → `@church/ui` map

The Lamb Design System lives in Figma file `7I9GnO3cTPpaJPOUfFsI9t`. This page tells you which
`@church/ui` component or token stands in for what `get_design_context` returns, so design-to-code
reuses the design system instead of copying the generated markup.

It stands in for Figma Code Connect. Code Connect needs a Dev or Full seat on an Organization or
Enterprise Figma plan, and the account connected to the Figma MCP has neither (checked on
2026-10-04). When that changes, turn the rows below into Code Connect templates.

## Components

Nodes from the "Lamb" design-system artifact (2026-10-05), all in file `7I9GnO3cTPpaJPOUfFsI9t`.
Each story's `parameters.design` points at the same node(s); `src/figma-links.spec.ts` keeps the two
in step.

| Figma component (node)                | `@church/ui` import                            | Notes                                                                                                                                                                                                                      |
| ------------------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Avatar (`47:342`)                     | `@church/ui/atoms/Avatar`                      | Figma `atom_core_avatar`; `badge` is the Figma `Badge` + `Badge icon` corner seal (decorative), `loading` the `State=Skeleton`                                                                                             |
| Badge (`12971:17488`)                 | `@church/ui/atoms/Badge`                       | Figma `atom_core_badge`; Type Low/High = `variant` `low`/`high`; Color = `color`                                                                                                                                           |
| Button (`6:151`)                      | `@church/ui/atoms/Button`                      | Figma `atom_core_button`; Type High/Low/Flat = `variant` filled/ghost/transparent, Status = `color`; `State=Active` is the `:active` press                                                                                 |
| IconButton (`6:151`)                  | `@church/ui/atoms/IconButton`                  | Figma Button `Icon only=True`; kept as its own component with the Button matrix                                                                                                                                            |
| Cell (`13615:5291`)                   | `@church/ui/atoms/Cell`                        | `type="avatar"` and `icon` cover Lamb's Avatar and icon cells                                                                                                                                                              |
| Checkbox (`167:1943`)                 | `@church/ui/atoms/Checkbox`                    | Figma `atom_core_checkbox`; `variant` default/rounded/card, `description`; `state="success"` exists only in code                                                                                                           |
| Field (`13625:7806`)                  | `@church/ui/atoms/Field`                       | The bare input box shared by the fields below                                                                                                                                                                              |
| TextField (`13607:2966`)              | `@church/ui/atoms/TextField`                   | `px-[12px] py-[6px] rounded-[8px]` is `size="small"`                                                                                                                                                                       |
| TextArea (`13607:3107`)               | `@church/ui/atoms/TextArea`                    |                                                                                                                                                                                                                            |
| SearchField (`13607:3072`)            | `@church/ui/atoms/SearchField`                 |                                                                                                                                                                                                                            |
| Icon (`14288:34306`)                  | `@church/ui/atoms/Icon`                        | Material Symbols, Outlined; use the Figma icon name (Material Icons names are aliased in `ICON_ALIASES`). Without `color` the glyph takes the colour of the label beside it; disabled without `color` is `text-disabled`   |
| NavItem (`12966:3837`, `13506:10602`) | `@church/ui/atoms/NavItem`                     | Nav item and Nav sub-item                                                                                                                                                                                                  |
| Navigation (`13020:3345`)             | `@church/ui/molecules/Navigation`              | Lamb's Menus: the middle of the SideMenu and the MenuDrawer                                                                                                                                                                |
| Paginator (`13607:2572`)              | `@church/ui/molecules/Paginator`               | "Ir para página" is a numeric field shown from 6 pages up, not the select Figma draws                                                                                                                                      |
| Tag (`13354:6094`)                    | `@church/ui/atoms/Tag`                         | Figma `atom_core_tag`; Type (colour) = `color`                                                                                                                                                                             |
| Toast (`13805:425`)                   | `@church/ui/molecules/Toast`                   |                                                                                                                                                                                                                            |
| Table (`13616:5097`)                  | `@church/ui/organisms/Table`                   | `density`, `captionHidden`, `onSortChange` and column `align` follow Lamb                                                                                                                                                  |
| Tooltip (`12967:2750`)                | `@church/ui/atoms/Tooltip`                     | Figma `atom_core_tooltip` (Functional/Large, the default `size`); `size="medium"` exists only in code                                                                                                                      |
| Typography (`14069:223`)              | `@church/ui/atoms/Typography`                  | See text styles below                                                                                                                                                                                                      |
| Divider (`47:351`)                    | `@church/ui/atoms/Divider`                     | Figma `atom_core_divider`; decorative by default; the vertical rule is visible (opacity 0 in Figma)                                                                                                                        |
| Logo (`14079:205`)                    | `@church/ui/atoms/Logo`                        | Figma `Type`: Horizontal = `full`, Symbol = `symbol`, `vertical`, `horizontalStacked`, `acronym`; `Background` is no prop (the logotype is `currentColor`, the ring keeps the brand colours); height through a `h-*` class |
| Chip (`47:352`)                       | `@church/ui/atoms/Chip`                        | Figma Chips `atom_core_chip`; `selected` makes it a toggle (`aria-pressed`); `size="small"` (the 28px Tab) exists only in code                                                                                             |
| Tab (Backoffice `141-4446`)           | `@church/ui/molecules/Tabs`                    | Links with `aria-current`, drawn as the `Chip` at `size="small"` (28px); not the ARIA tab pattern                                                                                                                          |
| CountBadge (`14165:205`)              | `@church/ui/atoms/CountBadge`                  | Figma `atom_core_count_badge`; nothing renders at 0                                                                                                                                                                        |
| Spinner (`14165:207`)                 | `@church/ui/atoms/Spinner`                     | Figma `atom_core_spinner`; without `size` the ring follows the font size                                                                                                                                                   |
| Radio (`167:1944`)                    | `@church/ui/atoms/Radio`                       | Figma `atom_core_radio`; grouped by `@church/ui/molecules/RadioGroup`, `variant="card"` for cards. Figma offers "Show label: No"; here `label` is required (user decision, 01/12/2026)                                     |
| Toggle (`47:346`)                     | `@church/ui/atoms/Toggle`                      | Figma `atom_core_toggle`; `size="large"`, `color="accent"`, `labelPosition`, `showStateText` and `loading` exist only in code; a returned Promise keeps the state until it resolves                                        |
| Stack                                 | `@church/ui/atoms/Stack`                       | Created in Lamb, no Figma node; spacing matrix of "Espaçamento e composição"                                                                                                                                               |
| AvatarGroup                           | `@church/ui/atoms/AvatarGroup`                 | The node the artifact cites (`13616:2874`) does not open; `max` 3, then "+N"                                                                                                                                               |
| Breadcrumb (`13601:3774`)             | `@church/ui/molecules/Breadcrumb`              | `label` names the `<nav>` ("Trilha de navegação")                                                                                                                                                                          |
| Alert (`13792:9332`)                  | `@church/ui/molecules/Alert`                   | Figma `Status` Positive/Neutral/Negative/Attention = `variant` success/info/error/warning                                                                                                                                  |
| StatCard (`13619:2165`)               | `@church/ui/molecules/StatCard`                | Stat card; `SubInfo` comes from the same import                                                                                                                                                                            |
| AvatarContent (`13803:10719`)         | `@church/ui/molecules/AvatarContent`           | The avatar sits beside the name, as in the artifact (Figma draws it above)                                                                                                                                                 |
| MenuDropdown (`13033:3147`)           | `@church/ui/molecules/MenuDropdown`            | Menu dropdown and menu-item; `MenuItem` comes from the same import; Lamb `danger` = `color="destructive"`                                                                                                                  |
| FilterChip (`14165:206`)              | `@church/ui/atoms/FilterChip`                  | Figma `atom_core_filter_chip` (an atom); Type Removable/Toggle = `variant`                                                                                                                                                 |
| CircularButton (`14291:723`)          | `@church/ui/atoms/CircularButton`              | Figma `atom_core_circular_button`; Priority Primary/Secondary = `variant` filled/ghost, Type Negative = `color="destructive"`                                                                                              |
| FloatingButton (`14238:2541`)         | `@church/ui/atoms/FloatingButton`              | Figma FAB `atom_core_fab`; Type Icon only/Extended = `extended`                                                                                                                                                            |
| Filter (`14421:205`)                  | `@church/ui/atoms/Filter`                      | Figma `atom_core_filter`; Type Label/Icon/Icon only = `variant` `label`/`icon`/`iconOnly`; State Open = `open`                                                                                                             |
| IconItem (`14287:1015`)               | `@church/ui/atoms/IconItem`                    | Figma `atom_core_icon_item`                                                                                                                                                                                                |
| PageIndicator (`14287:1018`)          | `@church/ui/atoms/PageIndicator`               | Figma `atom_core_page_indicator`; Count = `count`, the active dot = `current`                                                                                                                                              |
| Progress (`47:345`)                   | `@church/ui/atoms/Progress`                    | Figma `atom_core_progress_linear` and `_circular` = `variant` `linear`/`circular`; Status = `color` (`destructive` for Destructive)                                                                                        |
| PulseDot (`14287:2328`)               | `@church/ui/atoms/PulseDot`                    | Figma `atom_core_pulse_dot`; Color Danger = `color="destructive"`, `Pulse` = `pulse`                                                                                                                                       |
| Scrollbar (`154:2022`)                | utility `scrollbar` in `@church/ui/styles.css` | Figma `atom_core_scrollbar`; track `surface-002`, thumb `neutral-33` on hover or focus                                                                                                                                     |
| RadioGroup                            | `@church/ui/molecules/RadioGroup`              | Created in Lamb, no Figma node; groups `@church/ui/atoms/Radio`, `variant="card"` for cards                                                                                                                                |
| EmptyState                            | `@church/ui/molecules/EmptyState`              | Created in Lamb, no Figma node; `status` neutral/success/error                                                                                                                                                             |
| ListItem                              | `@church/ui/molecules/ListItem`                | Created in Lamb, no Figma node; grouped by `@church/ui/organisms/List` and its `ListSection`                                                                                                                               |
| DatePicker                            | `@church/ui/molecules/DatePicker`              | Created in Lamb, no Figma node; values are `ISODate` (`YYYY-MM-DD`) and `DateRange`                                                                                                                                        |
| Drawer (`13803:11075`)                | `@church/ui/organisms/Drawer`                  | `mode="modal"` (default) traps focus over a scrim; `mode="inline"` is a region; 650px is the `size.drawer` token                                                                                                           |
| Dialog                                | `@church/ui/organisms/Dialog`                  | Created in Lamb, no Figma node; Lamb `status` = `color`, `sm`/`md`/`lg` = `small`/`medium`/`large`                                                                                                                         |
| BottomSheet                           | `@church/ui/organisms/BottomSheet`             | Created in Lamb, no Figma node; `safeArea` defaults to `env` (Lamb's prototype default is `mock`)                                                                                                                          |
| Select                                | `@church/ui/organisms/Select`                  | Created in Lamb, no Figma node; TextField-family field; popover in Painel, BottomSheet in App                                                                                                                              |
| DateField                             | `@church/ui/organisms/DateField`               | Created in Lamb, no Figma node; `dd/mm/aaaa` mask, `ISODate` value, DatePicker as calendar                                                                                                                                 |
| FilterBar                             | `@church/ui/organisms/FilterBar`               | Created in Lamb, no Figma node; panel is a Drawer (Painel) or a `half` BottomSheet (App)                                                                                                                                   |
| List                                  | `@church/ui/organisms/List`                    | Created in Lamb, no Figma node; `ListSection` from the same import; `density` reaches the items                                                                                                                            |
| Section (`13630:9165`)                | `@church/ui/organisms/Section`                 | Header `13630:5151`, footer `13630:10568`; where Figma and the CSS differ, the CSS wins                                                                                                                                    |
| PageHeader (`13505:4430`)             | `@church/ui/organisms/PageHeader`              | `type` home (greeting, Display `d3`) or primary (breadcrumb, `<h1>`, actions, chips)                                                                                                                                       |
| SideMenu (`12967:3606`)               | `@church/ui/organisms/SideMenu`                | 240px / 64px collapsed; items are `NavItemProps` through the `Navigation`, current page by `activated`                                                                                                                     |
| MenuDrawer (`13506:21084`)            | `@church/ui/organisms/MenuDrawer`              | Modal hamburger navigation, 390px, 48px items (`data-viewport="mobile"`); `side` right by default                                                                                                                          |
| Page (`13685:3211`)                   | `@church/ui/templates/Page`                    | Template; `PageBody` from the same import; SideMenu from 960px, top bar + MenuDrawer below (CSS)                                                                                                                           |

## Text styles

The 20 text styles of Figma Tipografia (`14069:223`). Size and line height come from the
`Typography` variables (`text-size-*`); the Number styles have their own `text-number-*` tokens.

| Figma text style      | Family and weight | Size/line | `Typography` variant |
| --------------------- | ----------------- | --------- | -------------------- |
| Display/Large         | Oswald 700, caps  | 36/40     | `d1`                 |
| Display/Medium        | Oswald 700, caps  | 30/36     | `d2`                 |
| Display/Small         | Oswald 700, caps  | 24/30     | `d3`                 |
| Headline/X Large      | Inter 600         | 30/36     | `h1`                 |
| Headline/Large        | Inter 600         | 24/28     | `h2`                 |
| Headline/Medium       | Inter 600         | 20/28     | `h3`                 |
| Headline/Small        | Inter 600         | 16/24     | `h4`                 |
| Headline/X Small      | Inter 600         | 14/16     | `h5`                 |
| Functional/Large      | Inter 500         | 18/28     | `f1`                 |
| Functional/Medium     | Inter 500         | 16/24     | `f2`                 |
| Functional/Small      | Inter 500         | 14/16     | `f3`                 |
| Functional/Small Long | Inter 500         | 14/20     | `f3l`                |
| Functional/X Small    | Inter 500         | 12/16     | `f4`                 |
| Body/Large            | Inter 400         | 18/28     | `p0`                 |
| Body/Medium           | Inter 400         | 16/24     | `p1`                 |
| Body/Small            | Inter 400         | 14/16     | `p2`                 |
| Body/Small Long       | Inter 400         | 14/20     | `p2l`                |
| Body/X Small          | Inter 400         | 12/16     | `p3`                 |
| Number/Large          | Oswald 500        | 32/40     | `n1`                 |
| Number/Medium         | Oswald 500        | 24/32     | `n2`                 |

Nothing goes below 12px: the old 11px `text-size-10` is gone.

## Variables

| In `get_design_context` output                           | Utility                                                                                                    |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `var(--neutral/67, …)` and the other colour ramps        | `text-neutral-67`, `bg-neutral-67`, …                                                                      |
| `var(--neutral/a10, …)`                                  | `bg-neutral-alpha/10`                                                                                      |
| `var(--font-size/50, …)` with `var(--line-height/50, …)` | `text-size-50` (carries its line height)                                                                   |
| icon box `size-[16px]`                                   | `Icon size="small"` (`text-icon-16`)                                                                       |
| `rounded-[8px]`, `rounded-[10px]`, `rounded-[12px]`      | `rounded-lg`, `rounded-10`, `rounded-xl`                                                                   |
| spacing `p-[8px]`, `gap-[4px]`                           | `p-2`, `gap-1` (Tailwind spacing is 4px per step)                                                          |
| `var(--space/N, …)` (Figma `dimension` space 0–56)       | Tailwind spacing, `N / 4` steps: `space/10` → `2.5`, `space/14` → `3.5`                                    |
| `size/control/sm`, `md`, `lg` (40, 48, 56)               | `h-10`, `h-12`, `h-14`                                                                                     |
| `size/chip` (32), `size/touch-target` (44)               | `h-8`, `size-11`                                                                                           |
| `size/icon/sm`, `md`, `lg` (16, 20, 24)                  | `Icon size="small"`, `"medium"`, `"large"`                                                                 |
| `size/sidebar`, `sidebar-collapsed`, `content-max`       | `w-sidebar`, `w-sidebar-collapsed`, `max-w-content-max`                                                    |
| `size/drawer` (1000)                                     | `w-drawer`                                                                                                 |
| `layout/padding/large`, `default`, `small`               | `p-layout-padding-large`, `-default`, `-small` (`--layout-padding-*`)                                      |
| `layout/gap/large`, `default`, `small`                   | `gap-layout-gap-large`, `-default`, `-small` (`--layout-gap-*`)                                            |
| `content/gap/large`, `default`, `small`                  | `gap-content-gap-large`, `-default`, `-small` (`--content-gap-*`)                                          |
| `text/gap/large`, `default`, `small`                     | `gap-text-gap-large`, `-default`, `-small` (`--text-gap-*`)                                                |
| `motion/duration/fast`, `base`, `slow` (150, 200, 280)   | `--motion-duration-fast`, `-base`, `-slow`; `base` is the default transition                               |
| `motion/easing/panel`                                    | `ease-panel`                                                                                               |
| `z/drawer`, `dialog`, `floating`, `sheet`, `toast`       | `LAYER` from `@church/ui/utils` (`z-41`, `z-50`, `z-52`, `z-55`, `z-60`); the toast container uses `z-60!` |

The `layout` values are Painel Desktop by default and App under `data-platform="app"`. Painel
Tablet and Mobile stay in `layout` of `@church/tokens` until the Page template wires its
breakpoints.

A value with no utility goes into `packages/tokens` first; the lint rule rejects arbitrary values.

## Semantic tokens

Figma's `colors-semantic` layer (Cores `14194:718`, Temas `14194:719`) is published by
`@church/tokens` and mapped in `packages/ui/src/styles.css`. Prefer these utilities to the raw
ramps. The four Figma themes are two attributes on the root element: `data-theme="dark"` swaps
the generic ramps (light/dark) and `data-platform="app"` swaps only the platform tokens of the
second table; no attribute is Painel Light, the default.

Tokens that do not depend on the platform (App repeats the Painel value of the same appearance):

| Figma variable            | Lamb token                    | Utility                              | Painel Light | Painel Dark | App Light   | App Dark    |
| ------------------------- | ----------------------------- | ------------------------------------ | ------------ | ----------- | ----------- | ----------- |
| `text/primary`            | `--text-primary`              | `text-primary`                       | `#27272F`    | `#FFFFFF`   | `#27272F`   | `#FFFFFF`   |
| `text/secondary`          | `--text-secondary`            | `text-secondary`                     | `#686F7A`    | `#C1C8D3`   | `#686F7A`   | `#C1C8D3`   |
| `text/disabled`           | `--text-disabled`             | `text-disabled`                      | `#A3ACBD`    | `#868F9D`   | `#A3ACBD`   | `#868F9D`   |
| `text/placeholder`        | `--text-placeholder`          | `text-placeholder`                   | `#868F9D`    | `#A3ACBD`   | `#868F9D`   | `#A3ACBD`   |
| `text/inverse`            | `--text-inverse`              | `text-inverse`                       | `#FFFFFF`    | `#27272F`   | `#FFFFFF`   | `#27272F`   |
| `text/link`               | `--text-link`                 | `text-link`                          | `#2558A1`    | `#84B7FF`   | `#2558A1`   | `#84B7FF`   |
| `text/danger`             | `--text-danger`               | `text-danger`                        | `#AA2511`    | `#F99D8F`   | `#AA2511`   | `#F99D8F`   |
| `text/positive`           | `--text-positive`             | `text-positive`                      | `#1F7534`    | `#5BD279`   | `#1F7534`   | `#5BD279`   |
| `text/attention`          | `--text-attention`            | `text-attention`                     | `#5B4801`    | `#FFDF6D`   | `#5B4801`   | `#FFDF6D`   |
| `text/accent`             | `--text-accent`               | `text-accent`                        | `#3175D4`    | `#4994FF`   | `#3175D4`   | `#4994FF`   |
| `on/accent`               | `--text-on-accent`            | `text-on-accent`                     | `#FFFFFF`    | `#27272F`   | `#FFFFFF`   | `#27272F`   |
| `on/positive`             | `--text-on-positive`          | `text-on-positive`                   | `#FFFFFF`    | `#27272F`   | `#FFFFFF`   | `#27272F`   |
| `on/danger`               | `--text-on-danger`            | `text-on-danger`                     | `#FFFFFF`    | `#27272F`   | `#FFFFFF`   | `#27272F`   |
| `on/attention`            | `--text-on-attention`         | `text-on-attention`                  | `#27272F`    | `#FFFFFF`   | `#27272F`   | `#FFFFFF`   |
| `on/solid`                | `--text-on-solid`             | `text-on-solid`                      | `#FFFFFF`    | `#27272F`   | `#FFFFFF`   | `#27272F`   |
| `text/on-brand`           | `--text-on-brand`             | `text-on-brand`                      | `#FFFFFF`    | `#FFFFFF`   | `#FFFFFF`   | `#FFFFFF`   |
| `text/on-brand-secondary` | `--text-on-brand-secondary`   | `text-on-brand-secondary`            | `#FFFFFFEB`  | `#FFFFFFEB` | `#FFFFFFEB` | `#FFFFFFEB` |
| `bg/page`                 | `--bg-page`                   | `bg-page`                            | `#FEFEFE`    | `#27272F`   | `#FEFEFE`   | `#27272F`   |
| `bg/surface`              | `--bg-surface`                | `bg-surface`                         | `#FEFEFE`    | `#27272F`   | `#FEFEFE`   | `#27272F`   |
| `bg/subtle`               | `--bg-subtle`                 | `bg-subtle`                          | `#A3ACBD1A`  | `#A3ACBD1A` | `#A3ACBD1A` | `#A3ACBD1A` |
| `bg/subtle-hover`         | `--bg-subtle-hover`           | `bg-subtle-hover`                    | `#A3ACBD33`  | `#A3ACBD33` | `#A3ACBD33` | `#A3ACBD33` |
| `bg/hover`                | `--bg-hover`                  | `bg-hover`                           | `#A3ACBD1A`  | `#A3ACBD1A` | `#A3ACBD1A` | `#A3ACBD1A` |
| `bg/selected`             | `--bg-selected`               | `bg-selected`                        | `#A3ACBD33`  | `#A3ACBD33` | `#A3ACBD33` | `#A3ACBD33` |
| `bg/disabled`             | `--bg-disabled`               | `bg-disabled`                        | `#DEE1E8`    | `#474B53`   | `#DEE1E8`   | `#474B53`   |
| `bg/highlight`            | `--bg-highlight`              | `bg-highlight`                       | `#F4BF0166`  | `#F4BF0166` | `#F4BF0166` | `#F4BF0166` |
| `bg/highlight-subtle`     | `--bg-highlight-subtle`       | `bg-highlight-subtle`                | `#F4BF0133`  | `#F4BF0133` | `#F4BF0133` | `#F4BF0133` |
| `bg/overlay`              | `--bg-scrim`                  | `bg-scrim`                           | `#27272F99`  | `#27272F99` | `#27272F99` | `#27272F99` |
| `accent/solid`            | `--bg-accent-solid`           | `bg-accent-solid`                    | `#3175D4`    | `#4994FF`   | `#3175D4`   | `#4994FF`   |
| `accent/solid-hover`      | `--bg-accent-solid-hover`     | `bg-accent-solid-hover`              | `#2558A1`    | `#84B7FF`   | `#2558A1`   | `#84B7FF`   |
| `accent/solid-pressed`    | `--bg-accent-solid-pressed`   | `bg-accent-solid-pressed`            | `#193C6E`    | `#BDD8FF`   | `#193C6E`   | `#BDD8FF`   |
| `accent/subtle`           | `--bg-accent-subtle`          | `bg-accent-subtle`                   | `#4994FF1A`  | `#4994FF1A` | `#4994FF1A` | `#4994FF1A` |
| `positive/solid`          | `--bg-positive-solid`         | `bg-positive-solid`                  | `#1F7534`    | `#5BD279`   | `#1F7534`   | `#5BD279`   |
| `positive/solid-hover`    | `--bg-positive-solid-hover`   | `bg-positive-solid-hover`            | `#165527`    | `#AFE9BE`   | `#165527`   | `#AFE9BE`   |
| `positive/solid-pressed`  | `--bg-positive-solid-pressed` | `bg-positive-solid-pressed`          | `#165527`    | `#AFE9BE`   | `#165527`   | `#AFE9BE`   |
| `positive/subtle`         | `--bg-positive-subtle`        | `bg-positive-subtle`                 | `#30BA531A`  | `#30BA531A` | `#30BA531A` | `#30BA531A` |
| `danger/solid`            | `--bg-danger-solid`           | `bg-danger-solid`                    | `#E03116`    | `#F56752`   | `#E03116`   | `#F56752`   |
| `danger/solid-hover`      | `--bg-danger-solid-hover`     | `bg-danger-solid-hover`              | `#AA2511`    | `#F99D8F`   | `#AA2511`   | `#F99D8F`   |
| `danger/solid-pressed`    | `--bg-danger-solid-pressed`   | `bg-danger-solid-pressed`            | `#761A0C`    | `#FCCBC4`   | `#761A0C`   | `#FCCBC4`   |
| `danger/subtle`           | `--bg-danger-subtle`          | `bg-danger-subtle`                   | `#E031161A`  | `#E031161A` | `#E031161A` | `#E031161A` |
| `attention/solid`         | `--bg-attention-solid`        | `bg-attention-solid`                 | `#F4BF01`    | `#886A01`   | `#F4BF01`   | `#886A01`   |
| `attention/subtle`        | `--bg-attention-subtle`       | `bg-attention-subtle`                | `#F4BF011A`  | `#F4BF011A` | `#F4BF011A` | `#F4BF011A` |
| `glass/bg`                | `--bg-glass`                  | `bg-glass`                           | `#FFFFFF1F`  | `#FFFFFF1F` | `#FFFFFF1F` | `#FFFFFF1F` |
| `glass/bg-pressed`        | `--bg-glass-pressed`          | `bg-glass-pressed`                   | `#FFFFFF33`  | `#FFFFFF33` | `#FFFFFF33` | `#FFFFFF33` |
| `border/default`          | `--border-default`            | `border-default`                     | `#DEE1E8`    | `#474B53`   | `#DEE1E8`   | `#474B53`   |
| `border/emphasis`         | `--border-emphasis`           | `border-emphasis`                    | `#C1C8D3`    | `#686F7A`   | `#C1C8D3`   | `#686F7A`   |
| `border/strong`           | `--border-strong`             | `border-strong`                      | `#A3ACBD`    | `#868F9D`   | `#A3ACBD`   | `#868F9D`   |
| `border/control`          | `--border-control`            | `border-control`                     | `#868F9D`    | `#A3ACBD`   | `#868F9D`   | `#A3ACBD`   |
| `glass/border`            | `--border-glass`              | `border-glass`                       | `#FFFFFF5C`  | `#FFFFFF5C` | `#FFFFFF5C` | `#FFFFFF5C` |
| `glass/divider`           | `--border-glass-divider`      | `border-glass-divider`               | `#FFFFFF3D`  | `#FFFFFF3D` | `#FFFFFF3D` | `#FFFFFF3D` |
| `chart/series-1`          | `--chart-series-1`            | `bg-chart-series-1`                  | `#3175D4`    | `#4994FF`   | `#3175D4`   | `#4994FF`   |
| `chart/series-2`          | `--chart-series-2`            | `bg-chart-series-2`                  | `#A54ED2`    | `#C076E5`   | `#A54ED2`   | `#C076E5`   |
| `chart/series-3`          | `--chart-series-3`            | `bg-chart-series-3`                  | `#008578`    | `#00A696`   | `#008578`   | `#00A696`   |
| `chart/series-4`          | `--chart-series-4`            | `bg-chart-series-4`                  | `#DA3655`    | `#F7617D`   | `#DA3655`   | `#F7617D`   |
| `chart/series-5`          | `--chart-series-5`            | `bg-chart-series-5`                  | `#EE6F2F`    | `#BE5826`   | `#EE6F2F`   | `#BE5826`   |
| `chart/series-6`          | `--chart-series-6`            | `bg-chart-series-6`                  | `#279644`    | `#30BA53`   | `#279644`   | `#30BA53`   |
| `chart/grid`              | `--chart-grid`                | `bg-chart-grid`                      | `#DEE1E8`    | `#474B53`   | `#DEE1E8`   | `#474B53`   |
| `chart/axis`              | `--chart-axis`                | `bg-chart-axis`                      | `#A3ACBD`    | `#868F9D`   | `#A3ACBD`   | `#868F9D`   |
| `chart/label`             | `--chart-label`               | `text-chart-label`                   | `#686F7A`    | `#C1C8D3`   | `#686F7A`   | `#C1C8D3`   |
| `brand/red`               | `--brand-red`                 | `text-brand-red`, `fill-brand-red`   | `#EF2F29`    | `#EF2F29`   | `#EF2F29`   | `#EF2F29`   |
| `brand/blue`              | `--brand-blue`                | `text-brand-blue`, `fill-brand-blue` | `#3255AE`    | `#3255AE`   | `#3255AE`   | `#3255AE`   |
| `brand/teal`              | `--brand-teal`                | `text-brand-teal`, `fill-brand-teal` | `#46C0A3`    | `#46C0A3`   | `#46C0A3`   | `#46C0A3`   |
| `brand/gradient-start`    | `--brand-gradient-start`      | `from-brand-gradient-start`          | `#0158E5`    | `#0158E5`   | `#0158E5`   | `#0158E5`   |
| `brand/gradient-end`      | `--brand-gradient-end`        | `to-brand-gradient-end`              | `#007EEC`    | `#007EEC`   | `#007EEC`   | `#007EEC`   |

Platform tokens (Figma `platform/*`), the only ones that differ between Painel and App:

| Figma variable           | Lamb token                    | Utility                                 | Painel Light | Painel Dark | App Light   | App Dark    |
| ------------------------ | ----------------------------- | --------------------------------------- | ------------ | ----------- | ----------- | ----------- |
| `action/primary`         | `--bg-action-primary`         | `bg-action-primary`                     | `#27272F`    | `#FFFFFF`   | `#3175D4`   | `#4994FF`   |
| `action/primary-hover`   | `--bg-action-primary-hover`   | `bg-action-primary-hover`               | `#474B53`    | `#DEE1E8`   | `#2558A1`   | `#84B7FF`   |
| `action/primary-pressed` | `--bg-action-primary-pressed` | `bg-action-primary-pressed`             | `#686F7A`    | `#C1C8D3`   | `#193C6E`   | `#BDD8FF`   |
| `action/subtle`          | `--bg-action-subtle`          | `bg-action-subtle`                      | `#A3ACBD1A`  | `#A3ACBD1A` | `#4994FF1A` | `#4994FF1A` |
| `on/primary`             | `--text-on-primary`           | `text-on-primary`                       | `#FFFFFF`    | `#27272F`   | `#FFFFFF`   | `#FFFFFF`   |
| `focus/ring`             | `--focus-ring`                | `outline-focus-ring`, `ring-focus-ring` | `#27272F`    | `#FFFFFF`   | `#3175D4`   | `#4994FF`   |
| `text/action`            | `--text-action`               | `text-action`                           | `#686F7A`    | `#C1C8D3`   | `#3175D4`   | `#4994FF`   |
| `text/action-hover`      | `--text-action-hover`         | `text-action-hover`                     | `#27272F`    | `#FFFFFF`   | `#2558A1`   | `#84B7FF`   |

The alpha layers (`bg-neutral-alpha/10` and the other hues) tint the Figma `<hue>/a10` base:
neutral `#A3ACBD`, red `#E03116`, orange `#EE6F2F`, yellow `#F4BF01`, lime `#A8C02E`, green
`#30BA53`, cyan `#33C9B9`, blue `#4994FF`, indigo `#4441D8`, purple `#A54ED2`, pink `#DA3655`.

The 16 Figma effect styles (Elevations `14073:389`, two layers in `#101828`) are
`shadow-elevation-<set>-<direction>` (for example
`shadow-elevation-high-bottom`).

## Radius

The Tailwind radius scale is kept (confirmed by the owner on 2026-11-18), so an existing
`rounded-lg` keeps meaning 8px. Lamb's radius
names map to it as follows:

| Lamb radius | px   | Utility        |
| ----------- | ---- | -------------- |
| `2xs`       | 4px  | `rounded-sm`   |
| `xs`        | 6px  | `rounded-md`   |
| `sm`        | 8px  | `rounded-lg`   |
| `md`        | 10px | `rounded-10`   |
| `lg`        | 12px | `rounded-xl`   |
| `xl`        | 16px | `rounded-2xl`  |
| `2xl`       | 24px | `rounded-3xl`  |
| `3xl`       | 32px | `rounded-4xl`  |
| `full`      | 9999 | `rounded-full` |
