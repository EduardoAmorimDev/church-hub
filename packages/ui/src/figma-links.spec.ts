import fs from 'node:fs'
import path from 'node:path'
import avatarMeta from './components/atoms/Avatar/Avatar.stories'
import badgeMeta from './components/atoms/Badge/Badge.stories'
import circularButtonMeta from './components/atoms/CircularButton/CircularButton.stories'
import countBadgeMeta from './components/atoms/CountBadge/CountBadge.stories'
import filterChipMeta from './components/atoms/FilterChip/FilterChip.stories'
import filterMeta from './components/atoms/Filter/Filter.stories'
import floatingButtonMeta from './components/atoms/FloatingButton/FloatingButton.stories'
import iconItemMeta from './components/atoms/IconItem/IconItem.stories'
import pageIndicatorMeta from './components/atoms/PageIndicator/PageIndicator.stories'
import progressMeta from './components/atoms/Progress/Progress.stories'
import pulseDotMeta from './components/atoms/PulseDot/PulseDot.stories'
import radioMeta from './components/atoms/Radio/Radio.stories'
import spinnerMeta from './components/atoms/Spinner/Spinner.stories'
import toggleMeta from './components/atoms/Toggle/Toggle.stories'
import tooltipMeta from './components/atoms/Tooltip/Tooltip.stories'
import buttonMeta from './components/atoms/Button/Button.stories'
import cellMeta from './components/atoms/Cell/Cell.stories'
import checkboxMeta from './components/atoms/Checkbox/Checkbox.stories'
import chipMeta from './components/atoms/Chip/Chip.stories'
import dividerMeta from './components/atoms/Divider/Divider.stories'
import iconButtonMeta from './components/atoms/IconButton/IconButton.stories'
import iconMeta from './components/atoms/Icon/Icon.stories'
import logoMeta from './components/atoms/Logo/Logo.stories'
import typographyMeta from './components/atoms/Typography/Typography.stories'
import navItemMeta from './components/atoms/NavItem/NavItem.stories'
import searchFieldMeta from './components/molecules/SearchField/SearchField.stories'
import tagMeta from './components/atoms/Tag/Tag.stories'
import textAreaMeta from './components/molecules/TextArea/TextArea.stories'
import textFieldMeta from './components/molecules/TextField/TextField.stories'
import alertMeta from './components/molecules/Alert/Alert.stories'
import avatarContentMeta from './components/molecules/AvatarContent/AvatarContent.stories'
import breadcrumbMeta from './components/molecules/Breadcrumb/Breadcrumb.stories'
import menuDropdownMeta from './components/molecules/MenuDropdown/MenuDropdown.stories'
import navigationMeta from './components/molecules/Navigation/Navigation.stories'
import paginatorMeta from './components/molecules/Paginator/Paginator.stories'
import statCardMeta from './components/molecules/StatCard/StatCard.stories'
import toastMeta from './components/molecules/Toast/Toast.stories'
import drawerMeta from './components/organisms/Drawer/Drawer.stories'
import menuDrawerMeta from './components/organisms/MenuDrawer/MenuDrawer.stories'
import pageHeaderMeta from './components/organisms/PageHeader/PageHeader.stories'
import pageBodyMeta from './components/organisms/PageBody/PageBody.stories'
import sectionMeta from './components/organisms/Section/Section.stories'
import sideMenuMeta from './components/organisms/SideMenu/SideMenu.stories'
import tableMeta from './components/organisms/Table/Table.stories'
import pageMeta from './components/templates/Page/Page.stories'
import bulkActionMeta from './components/atoms/BulkAction/BulkAction.stories'
import helperTextMeta from './components/atoms/HelperText/HelperText.stories'
import labelMeta from './components/atoms/Label/Label.stories'
import stepMeta from './components/atoms/Step/Step.stories'
import timelineItemMeta from './components/atoms/TimelineItem/TimelineItem.stories'
import actionCardMeta from './components/molecules/ActionCard/ActionCard.stories'
import bulkActionBarMeta from './components/molecules/BulkActionBar/BulkActionBar.stories'
import dayPickerMeta from './components/molecules/DayPicker/DayPicker.stories'
import emptyStateMeta from './components/molecules/EmptyState/EmptyState.stories'
import fieldMeta from './components/molecules/Field/Field.stories'
import formGroupMeta from './components/molecules/FormGroup/FormGroup.stories'
import keyValueMeta from './components/molecules/KeyValue/KeyValue.stories'
import listItemMeta from './components/molecules/ListItem/ListItem.stories'
import passwordStrengthMeta from './components/molecules/PasswordStrength/PasswordStrength.stories'
import photoZoomMeta from './components/molecules/PhotoZoom/PhotoZoom.stories'
import radioGroupMeta from './components/molecules/RadioGroup/RadioGroup.stories'
import segmentedControlMeta from './components/molecules/SegmentedControl/SegmentedControl.stories'
import stepperMeta from './components/molecules/Stepper/Stepper.stories'
import tabsMeta from './components/molecules/Tabs/Tabs.stories'
import timelineMeta from './components/molecules/Timeline/Timeline.stories'
import topBarMeta from './components/molecules/TopBar/TopBar.stories'
import uploadMeta from './components/molecules/Upload/Upload.stories'
import valueActionMeta from './components/molecules/ValueAction/ValueAction.stories'
import weekNavigatorMeta from './components/molecules/WeekNavigator/WeekNavigator.stories'
import comboBoxMeta from './components/organisms/ComboBox/ComboBox.stories'
import dateFieldMeta from './components/organisms/DateField/DateField.stories'
import multiSelectMeta from './components/organisms/MultiSelect/MultiSelect.stories'
import selectMeta from './components/organisms/Select/Select.stories'
import bottomSheetMeta from './components/organisms/BottomSheet/BottomSheet.stories'
import cardMeta from './components/organisms/Card/Card.stories'
import datePickerMeta from './components/organisms/DatePicker/DatePicker.stories'
import dialogMeta from './components/organisms/Dialog/Dialog.stories'
import listMeta from './components/organisms/List/List.stories'
import modalMeta from './components/organisms/Modal/Modal.stories'
import navigationBarMeta from './components/organisms/NavigationBar/NavigationBar.stories'
import tableCardListMeta from './components/organisms/TableCardList/TableCardList.stories'
import tableCardMeta from './components/molecules/TableCard/TableCard.stories'
import type { DateRange, ISODate } from '@church/ui/organisms/DatePicker'

const FIGMA_FILE =
  'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System'

type StoryMeta = { parameters?: { design?: unknown } }

// invariant: criterion 206 of `.tasks/figma-audit-molecules.md`: every
// stage-3 story points at its Figma page. Row: doc name, story, page, import.
const STAGE_3_PAGES: ReadonlyArray<[string, StoryMeta, string, string]> = [
  ['Alert', alertMeta, '185:4475', 'molecules/Alert'],
  ['Breadcrumb', breadcrumbMeta, '13630:19722', 'molecules/Breadcrumb'],
  ['EmptyState', emptyStateMeta, '47:350', 'molecules/EmptyState'],
  ['ListItem', listItemMeta, '14171:206', 'molecules/ListItem'],
  ['Paginator', paginatorMeta, '13607:2556', 'molecules/Paginator'],
  ['RadioGroup', radioGroupMeta, '14171:207', 'molecules/RadioGroup'],
  ['Select', selectMeta, '13616:7561', 'organisms/Select'],
  ['StatCard', statCardMeta, '13619:2134', 'molecules/StatCard'],
  ['Tab', tabsMeta, '14225:205', 'molecules/Tabs'],
  ['Toast', toastMeta, '47:343', 'molecules/Toast'],
  ['TextField', textFieldMeta, '47:339', 'molecules/TextField'],
  ['TextArea', textAreaMeta, '47:339', 'molecules/TextArea'],
  ['SearchField', searchFieldMeta, '47:339', 'molecules/SearchField'],
  ['Field', fieldMeta, '47:339', 'molecules/Field'],
  ['DateField', dateFieldMeta, '47:339', 'organisms/DateField'],
  ['Label', labelMeta, '47:339', 'atoms/Label'],
  ['HelperText', helperTextMeta, '47:339', 'atoms/HelperText'],
  ['ActionCard', actionCardMeta, '14291:328', 'molecules/ActionCard'],
  ['ComboBox', comboBoxMeta, '14253:205', 'organisms/ComboBox'],
  ['DayPicker', dayPickerMeta, '14243:741', 'molecules/DayPicker'],
  ['FormGroup', formGroupMeta, '14251:1243', 'molecules/FormGroup'],
  ['KeyValue', keyValueMeta, '14285:1166', 'molecules/KeyValue'],
  ['MultiSelect', multiSelectMeta, '14248:1255', 'organisms/MultiSelect'],
  [
    'SegmentedControl',
    segmentedControlMeta,
    '14239:205',
    'molecules/SegmentedControl'
  ],
  ['Step', stepMeta, '14357:205', 'atoms/Step'],
  ['Stepper', stepperMeta, '14357:205', 'molecules/Stepper'],
  ['TimelineItem', timelineItemMeta, '14254:205', 'atoms/TimelineItem'],
  ['Timeline', timelineMeta, '14254:205', 'molecules/Timeline'],
  ['Upload', uploadMeta, '14171:208', 'molecules/Upload'],
  ['ValueAction', valueActionMeta, '14250:205', 'molecules/ValueAction'],
  ['BulkAction', bulkActionMeta, '14247:205', 'atoms/BulkAction'],
  ['BulkActionBar', bulkActionBarMeta, '14247:205', 'molecules/BulkActionBar'],
  [
    'PasswordStrength',
    passwordStrengthMeta,
    '14250:753',
    'molecules/PasswordStrength'
  ],
  ['PhotoZoom', photoZoomMeta, '14254:973', 'molecules/PhotoZoom'],
  ['WeekNavigator', weekNavigatorMeta, '14243:205', 'molecules/WeekNavigator'],
  ['TopBar', topBarMeta, '14248:618', 'molecules/TopBar']
]

// invariant: criterion 85 of `.tasks/figma-audit-organisms.md`: each story
// links its stage-4 set or component. Row: doc name, story, nodes, import.
const STAGE_4_SETS: ReadonlyArray<
  [string, StoryMeta, ReadonlyArray<string>, string]
> = [
  ['BottomSheet', bottomSheetMeta, ['14178:758'], 'organisms/BottomSheet'],
  ['Card', cardMeta, ['14284:35108'], 'organisms/Card'],
  ['DatePicker', datePickerMeta, ['14179:966'], 'organisms/DatePicker'],
  ['Dialog', dialogMeta, ['14178:662'], 'organisms/Dialog'],
  ['List', listMeta, ['14178:334'], 'organisms/List'],
  ['Modal', modalMeta, ['14219:381'], 'organisms/Modal'],
  ['Drawer', drawerMeta, ['14118:1237'], 'organisms/Drawer'],
  ['MenuDropdown', menuDropdownMeta, ['13033:3147'], 'molecules/MenuDropdown'],
  ['SideMenu', sideMenuMeta, ['12967:3606'], 'organisms/SideMenu'],
  ['MenuDrawer', menuDrawerMeta, ['13506:21084'], 'organisms/MenuDrawer'],
  ['NavItem', navItemMeta, ['12967:3606', '13506:21084'], 'atoms/NavItem'],
  ['Section', sectionMeta, ['14442:2683'], 'organisms/Section'],
  ['Table', tableMeta, ['13616:5097'], 'organisms/Table'],
  ['Cell', cellMeta, ['13616:5097'], 'atoms/Cell'],
  ['TableCard', tableCardMeta, ['14436:715'], 'molecules/TableCard'],
  [
    'TableCardList',
    tableCardListMeta,
    ['14436:809'],
    'organisms/TableCardList'
  ],
  [
    'NavigationBar',
    navigationBarMeta,
    ['13158:4048'],
    'organisms/NavigationBar'
  ]
]

// invariant: the Figma nodes of the task's Sources table, one row per component.
const NODES: ReadonlyArray<[string, StoryMeta, ReadonlyArray<string>]> = [
  ...STAGE_3_PAGES.map(
    ([name, meta, page]): [string, StoryMeta, ReadonlyArray<string>] => [
      name,
      meta,
      [page]
    ]
  ),
  ...STAGE_4_SETS.map(
    ([name, meta, ids]): [string, StoryMeta, ReadonlyArray<string>] => [
      name,
      meta,
      ids
    ]
  ),
  // invariant: criterion 84 of `.tasks/figma-audit-atoms.md`: the atoms point
  // at the Figma page the user gave for each one.
  ['Avatar', avatarMeta, ['47:342']],
  ['Button', buttonMeta, ['6:151']],
  ['IconButton', iconButtonMeta, ['6:151']],
  ['Badge', badgeMeta, ['12971:17488']],
  ['Tag', tagMeta, ['13354:6094']],
  ['Checkbox', checkboxMeta, ['167:1943']],
  ['CircularButton', circularButtonMeta, ['14291:723']],
  ['CountBadge', countBadgeMeta, ['14165:205']],
  ['FloatingButton', floatingButtonMeta, ['14238:2541']],
  ['Filter', filterMeta, ['14421:205']],
  ['FilterChip', filterChipMeta, ['14165:206']],
  ['IconItem', iconItemMeta, ['14287:1015']],
  ['PageIndicator', pageIndicatorMeta, ['14287:1018']],
  ['Progress', progressMeta, ['47:345']],
  ['PulseDot', pulseDotMeta, ['14287:2328']],
  ['Radio', radioMeta, ['167:1944']],
  ['Spinner', spinnerMeta, ['14165:207']],
  ['Toggle', toggleMeta, ['47:346']],
  ['Tooltip', tooltipMeta, ['12967:2750']],
  ['Navigation', navigationMeta, ['13020:3345']],
  ['Divider', dividerMeta, ['47:351']],
  ['Logo', logoMeta, ['14079:205']],
  ['Typography', typographyMeta, ['14069:223']],
  ['Icon', iconMeta, ['14288:34306']],
  ['Chip', chipMeta, ['47:352']],
  ['AvatarContent', avatarContentMeta, ['13803:10719']],
  ['PageHeader', pageHeaderMeta, ['13505:4430']],
  ['Page', pageMeta, ['13685:3211']],
  ['PageBody', pageBodyMeta, ['13630:21130']]
]

// invariant: the atoms of `.tasks/lamb-atoms.md`; each one is public API.
const NEW_ATOMS = [
  'Divider',
  'Spinner',
  'CountBadge',
  'Logo',
  'Chip',
  'Radio',
  'Toggle',
  'Stack'
] as const

describe('lamb atoms (lote 1)', () => {
  it.each(NEW_ATOMS)(
    'new atoms resolve through the package exports (C58): %s',
    async name => {
      const exported: Record<string, unknown> = await import(
        `@church/ui/atoms/${name}`
      )

      expect(exported[name]).toBeDefined()
    }
  )

  it.each(NEW_ATOMS)('new atoms are documented (C60): %s', async name => {
    const dir = path.join(__dirname, 'components/atoms', name)
    const files = [`${name}.tsx`, `${name}.spec.tsx`, `${name}.stories.tsx`]
    const story: { default: { title?: string } } = await import(
      `./components/atoms/${name}/${name}.stories`
    )
    const doc = fs.readFileSync(
      path.resolve(__dirname, '../docs/figma-components.md'),
      'utf8'
    )

    files.forEach(file =>
      expect(fs.existsSync(path.join(dir, file))).toBe(true)
    )
    expect(story.default.title).toBe(`atoms/${name}`)
    expect(doc).toMatch(
      new RegExp(
        `^\\| ${name}( \\(|\\s+\\|).*\`@church/ui/atoms/${name}\``,
        'm'
      )
    )
  })
})

// invariant: the 10 molecules and the atom of `.tasks/lamb-molecules.md`
// (criterion 96); each one is public API with a spec and a story.
const BATCH_2 = [
  'atoms/AvatarGroup',
  'molecules/Breadcrumb',
  'atoms/FilterChip',
  'molecules/Alert',
  'molecules/RadioGroup',
  'molecules/EmptyState',
  'molecules/StatCard',
  'molecules/AvatarContent',
  'molecules/ListItem',
  'molecules/MenuDropdown',
  'organisms/DatePicker'
] as const

// why: types vanish at runtime; `npm run typecheck` compiles these lines, so
// they fail if the DatePicker barrel stops exporting `ISODate`/`DateRange`.
const SAMPLE_DAY: ISODate = '2026-10-08'
const SAMPLE_RANGE = {
  start: '2026-10-06',
  end: null
} satisfies DateRange

const nameOf = (entry: (typeof BATCH_2)[number]) => entry.split('/')[1] ?? ''

describe('lamb molecules (lote 2)', () => {
  it.each(BATCH_2)(
    'lote 2 resolves through the package exports (C98): %s',
    async entry => {
      const exported: Record<string, unknown> = await import(
        `@church/ui/${entry}`
      )

      expect(exported[nameOf(entry)]).toBeDefined()
    }
  )

  it('lote 2 resolves through the package exports (C98): ISODate and DateRange', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/organisms/DatePicker')

    expect(exported.DatePicker).toBeDefined()
    expect(SAMPLE_DAY).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(SAMPLE_RANGE).toEqual({ start: '2026-10-06', end: null })
  })

  it.each(BATCH_2)('lote 2 is documented (C100): %s', async entry => {
    const name = nameOf(entry)
    const dir = path.join(__dirname, 'components', entry)
    const files = [`${name}.tsx`, `${name}.spec.tsx`, `${name}.stories.tsx`]
    const story: { default: { title?: string } } = await import(
      `./components/${entry}/${name}.stories`
    )
    const doc = fs.readFileSync(
      path.resolve(__dirname, '../docs/figma-components.md'),
      'utf8'
    )

    files.forEach(file =>
      expect(fs.existsSync(path.join(dir, file))).toBe(true)
    )
    expect(story.default.title).toBe(entry)
    expect(doc).toMatch(
      new RegExp(`^\\| ${name}( \\(|\\s+\\|).*\`@church/ui/${entry}\``, 'm')
    )
  })

  it('lote 2 is documented (C100): the Menu dropdown row is built', () => {
    const doc = fs.readFileSync(
      path.resolve(__dirname, '../docs/figma-components.md'),
      'utf8'
    )

    expect(doc).not.toMatch(/^\| Menu dropdown\s.*Not built yet/m)
    expect(doc).toMatch(
      /^\| MenuDropdown \(`13033:3147`\).*`@church\/ui\/molecules\/MenuDropdown`/m
    )
  })
})

// invariant: the three organisms of `.tasks/lamb-overlays.md` (criterion
// 36); each one is public API with a spec and a story.
const BATCH_3 = ['Dialog', 'Drawer', 'BottomSheet'] as const

describe('lamb overlays (lote 3)', () => {
  it.each(BATCH_3)(
    'lote 3 resolves and is documented (C36): %s',
    async name => {
      const exported: Record<string, unknown> = await import(
        `@church/ui/organisms/${name}`
      )
      const dir = path.join(__dirname, 'components/organisms', name)
      const files = [`${name}.tsx`, `${name}.spec.tsx`, `${name}.stories.tsx`]
      const story: { default: { title?: string } } = await import(
        `./components/organisms/${name}/${name}.stories`
      )
      const doc = fs.readFileSync(
        path.resolve(__dirname, '../docs/figma-components.md'),
        'utf8'
      )

      expect(typeof exported[name]).toBe('function')
      files.forEach(file =>
        expect(fs.existsSync(path.join(dir, file))).toBe(true)
      )
      expect(story.default.title).toBe(`organisms/${name}`)
      expect(doc).toMatch(
        new RegExp(
          `^\\| ${name}( \\(|\\s+\\|).*\`@church/ui/organisms/${name}\``,
          'm'
        )
      )
    }
  )

  it('lote 3 resolves and is documented (C36): the modal layer from @church/ui/utils', async () => {
    const utils: Record<string, unknown> = await import('@church/ui/utils')

    expect(typeof utils.useModalLayer).toBe('function')
    expect(
      fs.existsSync(
        path.join(
          __dirname,
          'components/utils/useModalLayer/useModalLayer.spec.tsx'
        )
      )
    ).toBe(true)
  })

  // why: criterion 85 of the organisms audit gives both their Figma set.
  it.each([
    ['Dialog', '14178-662'],
    ['BottomSheet', '14178-758']
  ])(
    'lote 3 resolves and is documented (C36): %s now links its stage-4 set (O085)',
    async (name, node) => {
      const story: { default: StoryMeta } = await import(
        `./components/organisms/${name}/${name}.stories`
      )

      expect(designUrls(story.default)).toEqual([
        `${FIGMA_FILE}?node-id=${node}&m=dev`
      ])
    }
  )
})

// invariant: the five organisms of `.tasks/lamb-fields-lists.md` (criteria
// 56–58); each one is public API with a spec and a story.
const BATCH_4 = ['Select', 'DateField', 'FilterBar', 'List', 'Section'] as const

const readFigmaDoc = () =>
  fs.readFileSync(
    path.resolve(__dirname, '../docs/figma-components.md'),
    'utf8'
  )

describe('lamb fields and lists (lote 4)', () => {
  it.each(BATCH_4)('lamb batch 4 exports (C56): %s', async name => {
    const exported: Record<string, unknown> = await import(
      `@church/ui/organisms/${name}`
    )
    const dir = path.join(__dirname, 'components/organisms', name)
    const files = [`${name}.tsx`, `${name}.spec.tsx`, `${name}.stories.tsx`]
    const story: { default: { title?: string } } = await import(
      `./components/organisms/${name}/${name}.stories`
    )

    // why: DateField is a `forwardRef` object, the others are functions.
    expect(exported[name]).toBeDefined()
    files.forEach(file =>
      expect(fs.existsSync(path.join(dir, file))).toBe(true)
    )
    expect(story.default.title).toBe(`organisms/${name}`)
  })

  it('lamb batch 4 exports (C56): ListSection from the List path', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/organisms/List')

    expect(exported.ListSection).toBeDefined()
  })

  // why: the FilterBar is the one story still without a Figma node; Select
  // and DateField got pages (molecules C206) and the List its set (O085).
  it.each(['FilterBar'])(
    'lamb batch 4 has a Figma node only on the Section (C57): %s has none',
    async name => {
      const story: { default: StoryMeta } = await import(
        `./components/organisms/${name}/${name}.stories`
      )

      expect(story.default.parameters?.design).toBeUndefined()
    }
  )

  it.each(BATCH_4)('figma-components rows (C58): %s', name => {
    const rows = readFigmaDoc()
      .split('\n')
      .filter(line => new RegExp(`^\\| ${name}( \\(|\\s+\\|)`).test(line))

    expect(rows).toHaveLength(1)
    expect(rows[0]).toContain(`\`@church/ui/organisms/${name}\``)
  })

  it('figma-components rows (C58): ListItem no longer defers List', () => {
    const row = readFigmaDoc()
      .split('\n')
      .find(line => /^\| ListItem( \(|\s+\|)/.test(line))

    expect(row).toBeDefined()
    expect(row).not.toContain('come with the organisms')
    expect(row).toContain('`@church/ui/organisms/List`')
  })
})

// invariant: the batch of `.tasks/lamb-page-shell.md` (criteria 35–38):
// three organisms and the first template, each public API with spec and story.
const BATCH_5 = [
  'organisms/SideMenu',
  'organisms/MenuDrawer',
  'organisms/PageHeader',
  'templates/Page'
] as const

const batch5Name = (entry: (typeof BATCH_5)[number]) =>
  entry.split('/')[1] ?? ''

describe('lamb page shell (lote 5)', () => {
  it.each(BATCH_5)('lamb batch 5 exports (C35): %s', async entry => {
    const name = batch5Name(entry)
    const exported: Record<string, unknown> = await import(
      `@church/ui/${entry}`
    )
    const dir = path.join(__dirname, 'components', entry)
    const files = [`${name}.tsx`, `${name}.spec.tsx`, `${name}.stories.tsx`]
    const story: { default: { title?: string } } = await import(
      `./components/${entry}/${name}.stories`
    )

    expect(typeof exported[name]).toBe('function')
    files.forEach(file =>
      expect(fs.existsSync(path.join(dir, file))).toBe(true)
    )
    expect(story.default.title).toBe(entry)
  })

  it('lamb batch 5 exports (C35): PageBody from the organism path, shown in the Page story', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/organisms/PageBody')
    const story = fs.readFileSync(
      path.join(__dirname, 'components/templates/Page/Page.stories.tsx'),
      'utf8'
    )

    expect(typeof exported.PageBody).toBe('function')
    expect(story).toMatch(/<PageBody[\s>]/)
  })

  it.each([
    ['PageHeader', pageHeaderMeta, '13505:4430'],
    ['SideMenu', sideMenuMeta, '12967:3606'],
    ['MenuDrawer', menuDrawerMeta, '13506:21084'],
    ['Page', pageMeta, '13685:3211'],
    ['Navigation', navigationMeta, '13020:3345']
  ] satisfies ReadonlyArray<[string, StoryMeta, string]>)(
    'batch 5 figma nodes (C36): %s',
    (_name, meta, id) => {
      const urls = designUrls(meta)

      expect(urls).toEqual([
        `${FIGMA_FILE}?node-id=${id.replace(':', '-')}&m=dev`
      ])
    }
  )

  it.each([
    ['PageHeader', '13505:4430', '`@church/ui/organisms/PageHeader`'],
    ['SideMenu', '12967:3606', '`@church/ui/organisms/SideMenu`'],
    ['MenuDrawer', '13506:21084', '`@church/ui/organisms/MenuDrawer`'],
    ['Page', '13685:3211', '`@church/ui/templates/Page`']
  ])('figma-components rows batch 5 (C37): %s', (name, id, importPath) => {
    const rows = readFigmaDoc()
      .split('\n')
      .filter(line => line.startsWith(`| ${name} (`))

    expect(rows).toHaveLength(1)
    expect(rows[0]).toContain(`\`${id}\``)
    expect(rows[0]).toContain(importPath)
    if (name === 'Page') expect(rows[0]).toContain('PageBody')
  })

  it("figma-components rows batch 5 (C37): Navigation is Lamb's Menus", () => {
    const doc = readFigmaDoc()
    const rows = doc
      .split('\n')
      .filter(line => line.startsWith('| Navigation ('))

    expect(rows).toHaveLength(1)
    expect(rows[0]).toContain('`13020:3345`')
    expect(rows[0]).not.toContain('`12967:3606`')
    expect(doc).not.toContain("Lamb's Side menu")
  })

  // invariant: the names in the artifact previews, never in our fixtures.
  const PREVIEW_NAMES = ['Lucas', 'Vieira', 'Ana Souza', 'Bruno Lima']
  const BATCH_5_FILES = [
    'organisms/SideMenu/SideMenu',
    'organisms/MenuDrawer/MenuDrawer',
    'organisms/PageHeader/PageHeader',
    'templates/Page/Page',
    'atoms/NavItem/NavItem'
  ].flatMap(base => [`${base}.stories.tsx`, `${base}.spec.tsx`])

  it.each(BATCH_5_FILES)('synthetic fixtures batch 5 (C38): %s', file => {
    const source = fs.readFileSync(
      path.join(__dirname, 'components', file),
      'utf8'
    )

    PREVIEW_NAMES.forEach(name => expect(source).not.toContain(name))
  })
})

const urlOf = (design: unknown) =>
  typeof design === 'object' && design !== null && 'url' in design
    ? design.url
    : undefined

const designUrls = (meta: StoryMeta) => {
  const design = meta.parameters?.design
  const entries: unknown[] = Array.isArray(design) ? design : [design]
  return entries.map(urlOf)
}

const nodeUrl = (id: string) => `${FIGMA_FILE}?node-id=${id.replace(':', '-')}`

describe('figma links (C44)', () => {
  it.each(NODES)(
    'A84 story design links: %s points to its Figma node(s)',
    (_name, meta, ids) => {
      const urls = designUrls(meta)

      expect(urls).toHaveLength(ids.length)
      ids.forEach((id, index) => {
        const url = urls[index]
        expect(typeof url).toBe('string')
        expect(String(url).startsWith(nodeUrl(id))).toBe(true)
        expect(String(url)).toMatch(
          new RegExp(`node-id=${id.replace(':', '-')}(&|$)`)
        )
      })
    }
  )

  describe('figma-components doc', () => {
    const doc = fs.readFileSync(
      path.resolve(__dirname, '../docs/figma-components.md'),
      'utf8'
    )
    const lines = doc.split('\n')
    const lineWith = (...parts: string[]) =>
      lines.find(line => parts.every(part => line.includes(part)))

    it.each(NODES)(
      'A85 figma-components doc lists %s with its node(s)',
      (name, _meta, ids) => {
        const row = lines.find(line => line.startsWith(`| ${name} (`))

        expect(row).toBeDefined()
        ids.forEach(id => expect(row).toContain(`\`${id}\``))
      }
    )

    it.each([
      ['--text-primary', 'text-primary'],
      ['--text-secondary', 'text-secondary'],
      ['--text-disabled', 'text-disabled'],
      ['--text-inverse', 'text-inverse'],
      ['--text-link', 'text-link'],
      ['--text-danger', 'text-danger'],
      ['--text-positive', 'text-positive'],
      ['--text-attention', 'text-attention'],
      ['--text-accent', 'text-accent'],
      ['--text-on-accent', 'text-on-accent'],
      ['--text-on-positive', 'text-on-positive'],
      ['--text-on-danger', 'text-on-danger'],
      ['--text-on-attention', 'text-on-attention'],
      ['--bg-page', 'bg-page'],
      ['--bg-surface', 'bg-surface'],
      ['--bg-hover', 'bg-hover'],
      ['--bg-selected', 'bg-selected'],
      ['--bg-disabled', 'bg-disabled'],
      ['--bg-action-primary', 'bg-action-primary'],
      ['--bg-accent-solid', 'bg-accent-solid'],
      ['--bg-positive-solid', 'bg-positive-solid'],
      ['--bg-danger-solid', 'bg-danger-solid'],
      ['--bg-attention-solid', 'bg-attention-solid'],
      ['--bg-accent-subtle', 'bg-accent-subtle'],
      ['--bg-positive-subtle', 'bg-positive-subtle'],
      ['--bg-danger-subtle', 'bg-danger-subtle'],
      ['--bg-attention-subtle', 'bg-attention-subtle'],
      ['--bg-scrim', 'bg-scrim'],
      ['--border-default', 'border-default'],
      ['--border-control', 'border-control'],
      ['--focus-ring', 'outline-focus-ring'],
      ['--brand-red', 'text-brand-red'],
      ['--brand-blue', 'text-brand-blue'],
      ['--brand-teal', 'text-brand-teal']
    ])(
      'figma-components doc maps the semantic token %s to %s',
      (token, utility) => {
        expect(lineWith(`\`${token}\``, `\`${utility}\``)).toBeDefined()
      }
    )

    it.each([
      ['2xs', '4px', 'rounded-sm'],
      ['xs', '6px', 'rounded-md'],
      ['sm', '8px', 'rounded-lg'],
      ['md', '10px', 'rounded-10'],
      ['lg', '12px', 'rounded-xl'],
      ['xl', '16px', 'rounded-2xl'],
      ['2xl', '24px', 'rounded-3xl']
    ])(
      'figma-components doc maps the Lamb radius %s (%s) to %s',
      (name, px, utility) => {
        expect(
          lineWith(`| \`${name}\` `, `| ${px} `, `\`${utility}\``)
        ).toBeDefined()
      }
    )
  })
})

// invariant: criteria 33, 35 and 36 of `.tasks/figma-audit-foundations.md`;
// the ten Foundations nodes of the request, in its order.
const FOUNDATIONS = [
  '14037:1743',
  '14194:718',
  '14069:223',
  '14079:205',
  '14070:223',
  '14071:223',
  '14072:206',
  '14073:389',
  '14074:206',
  '14288:34306'
]

const FIGMA_TEXT_STYLES: ReadonlyArray<[string, string]> = [
  ['Display/Large', 'd1'],
  ['Display/Medium', 'd2'],
  ['Display/Small', 'd3'],
  ['Headline/X Large', 'h1'],
  ['Headline/Large', 'h2'],
  ['Headline/Medium', 'h3'],
  ['Headline/Small', 'h4'],
  ['Headline/X Small', 'h5'],
  ['Functional/Large', 'f1'],
  ['Functional/Medium', 'f2'],
  ['Functional/Small', 'f3'],
  ['Functional/Small Long', 'f3l'],
  ['Functional/X Small', 'f4'],
  ['Body/Large', 'p0'],
  ['Body/Medium', 'p1'],
  ['Body/Small', 'p2'],
  ['Body/Small Long', 'p2l'],
  ['Body/X Small', 'p3'],
  ['Number/Large', 'n1'],
  ['Number/Medium', 'n2']
]

const readDoc = (relative: string) =>
  fs.readFileSync(path.resolve(__dirname, relative), 'utf8')

describe('foundations docs (figma-audit-foundations)', () => {
  it('foundations links F33: the Foundations table lists the ten nodes', () => {
    const doc = readDoc('../../../docs/figma/links.md')
    const section = doc.slice(
      doc.indexOf('## Foundations'),
      doc.indexOf('## Components')
    )
    const nodes = [...section.matchAll(/node-id=(\d+)-(\d+)/g)].map(
      ([, page, node]) => `${page}:${node}`
    )

    expect(nodes.filter((_, index) => index % 2 === 0)).toEqual(FOUNDATIONS)
  })

  it.each(FIGMA_TEXT_STYLES)(
    'foundations mapping doc F35: text style %s maps to %s',
    (style, variant) => {
      const row = readDoc('../docs/figma-components.md')
        .split('\n')
        .find(line => line.startsWith(`| ${style} `))

      expect(row).toContain(`\`${variant}\``)
    }
  )

  // why: a table row only renders as part of the table when it follows the
  // header with no blank line; these are the rows of the first table under
  // the heading, as a Markdown renderer groups them.
  const tableUnder = (heading: string, nth = 0, withHeader = false) => {
    const lines = readDoc('../docs/figma-components.md').split('\n')
    const start = lines.indexOf(heading)
    const tables: string[][] = []
    let current: string[] = []
    for (const line of lines.slice(start + 1)) {
      if (line.startsWith('## ')) break
      if (line.startsWith('|')) current.push(line)
      else if (current.length) {
        tables.push(current)
        current = []
      }
    }
    if (current.length) tables.push(current)
    const table = tables[nth]
    if (!table) throw new Error(`no table ${nth} under ${heading}`)
    return withHeader ? table : table.slice(2)
  }

  const cellsOf = (row: string) =>
    row
      .split('|')
      .slice(1, -1)
      .map(cell => cell.trim())

  it.each([0, 1])(
    'foundations mapping doc F35: semantic table %s fills the four modes',
    nth => {
      const rows = tableUnder('## Semantic tokens', nth)

      const [header] = tableUnder('## Semantic tokens', nth, true)

      expect(cellsOf(header ?? '').slice(3)).toEqual([
        'Painel Light',
        'Painel Dark',
        'App Light',
        'App Dark'
      ])
      expect(rows.length).toBeGreaterThan(nth === 0 ? 60 : 7)
      rows.forEach(row => {
        const modes = cellsOf(row).slice(3)

        expect([row, modes.length]).toEqual([row, 4])
        modes.forEach(cell => expect(cell).toMatch(/^`#[0-9A-F]{6,8}`$/))
      })
    }
  )

  it('foundations mapping doc F35: the action/* rows differ between Painel and App', () => {
    const actions = tableUnder('## Semantic tokens', 1).filter(row =>
      row.startsWith('| `action/')
    )

    expect(actions).toHaveLength(4)
    actions.forEach(row => {
      const [painelLight, painelDark, appLight, appDark] = cellsOf(row).slice(3)

      expect(appLight).not.toBe(painelLight)
      expect(appDark).not.toBe(painelDark)
    })
  })

  it.each([
    ['`var(--space/N, …)`', 'Tailwind spacing'],
    ['layout/padding/large', 'p-layout-padding-large'],
    ['size/drawer', 'w-drawer'],
    ['motion/easing/panel', 'ease-panel'],
    ['z/drawer', 'LAYER']
  ])(
    'foundations mapping doc F35: variable %s maps to %s inside the Variables table',
    (variable, utility) => {
      const row = tableUnder('## Variables').find(line =>
        line.includes(variable)
      )

      expect(row).toContain(utility)
    }
  )

  it.each([
    ['`3xl`', '`rounded-4xl`'],
    ['`full`', '`rounded-full`']
  ])('foundations mapping doc F35: radius %s is %s', (radius, utility) => {
    const row = readDoc('../docs/figma-components.md')
      .split('\n')
      .find(line => line.startsWith(`| ${radius} `))

    expect(row).toContain(utility)
  })

  it('color system doc F36: four themes by two attributes and the real CSS path', () => {
    const doc = readDoc('../docs/color-system.md')

    expect(doc).toContain('data-platform="app"')
    expect(doc).toContain('data-theme="dark"')
    expect(doc).toContain('@church/tokens/styles/root.css')
    expect(doc).not.toContain('colors.css')
  })
})

// invariant: criteria 49, 85-87 and 89 of `.tasks/figma-audit-atoms.md`
// (stage 2, Atoms); the tags are the checklist proofs.
const STAGE_2_NEW = [
  'PulseDot',
  'CircularButton',
  'FloatingButton',
  'Filter',
  'IconItem',
  'PageIndicator',
  'Progress'
] as const

const STAGE_2_PAGES: ReadonlyArray<[string, string]> = [
  ['Avatar', '47-342'],
  ['Badge', '12971-17488'],
  ['Button', '6-151'],
  ['Checkbox', '167-1943'],
  ['Chips', '47-352'],
  ['CircularButton', '14291-723'],
  ['CountBadge', '14165-205'],
  ['Divider', '47-351'],
  ['FloatingButton', '14238-2541'],
  ['Filter', '14421-205'],
  ['FilterChip', '14165-206'],
  ['IconItem', '14287-1015'],
  ['PageIndicator', '14287-1018'],
  ['Progress', '47-345'],
  ['PulseDot', '14287-2328'],
  ['Radio', '167-1944'],
  ['Scrollbar', '154-2022'],
  ['Spinner', '14165-207'],
  ['Tag', '13354-6094'],
  ['Toggle', '47-346'],
  ['Tooltip', '12967-2750']
]

describe('figma audit, stage 2 (atoms)', () => {
  const docsDir = path.resolve(__dirname, '../docs')
  const repoRoot = path.resolve(__dirname, '../../..')
  const mapping = fs.readFileSync(
    path.join(docsDir, 'figma-components.md'),
    'utf8'
  )
  const links = fs.readFileSync(
    path.join(repoRoot, 'docs/figma/links.md'),
    'utf8'
  )

  it('A49 FilterChip lives in atoms and no longer in molecules', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/atoms/FilterChip')

    expect(exported.FilterChip).toBeDefined()
    expect(
      fs.existsSync(path.join(__dirname, 'components/molecules/FilterChip'))
    ).toBe(false)
    expect(mapping).not.toContain('@church/ui/molecules/FilterChip')
  })

  it.each(STAGE_2_NEW)(
    'A89 new atom %s is exported, specced, storied and mapped',
    async name => {
      const dir = path.join(__dirname, 'components/atoms', name)
      const exported: Record<string, unknown> = await import(
        `@church/ui/atoms/${name}`
      )
      const story: { default: { title?: string } } = await import(
        `./components/atoms/${name}/${name}.stories`
      )

      expect(exported[name]).toBeDefined()
      ;[
        `${name}.tsx`,
        `${name}.spec.tsx`,
        `${name}.stories.tsx`,
        'index.ts'
      ].forEach(file => expect(fs.existsSync(path.join(dir, file))).toBe(true))
      expect(story.default.title).toBe(`atoms/${name}`)
      expect(mapping).toContain(`\`@church/ui/atoms/${name}\``)
    }
  )

  it.each(STAGE_2_PAGES)(
    'A85 docs/figma/links.md links %s to its page %s',
    (name, node) => {
      const row = links.split('\n').find(line => line.startsWith(`| ${name} `))

      expect(row).toBeDefined()
      expect(row).toContain(`node-id=${node}`)
    }
  )

  it('A85 the Scrollbar page maps to the scrollbar utility', () => {
    const row = mapping
      .split('\n')
      .find(line => line.startsWith('| Scrollbar ('))

    expect(row).toContain('`154:2022`')
    expect(row).toContain('`scrollbar`')
  })

  it.each([
    ['Chip', 'atom_core_chip'],
    ['FloatingButton', 'atom_core_fab'],
    ['IconButton', 'Icon only'],
    ['CircularButton', 'Priority'],
    ['Badge', 'Low/High'],
    ['Filter', 'Icon only'],
    ['Progress', 'Status'],
    ['PulseDot', 'Danger'],
    ['Toggle', 'size="large"'],
    ['Tooltip', 'size="medium"'],
    ['Checkbox', '`state="success"`']
  ] as const)(
    'A86 figma-components records the Figma name and accepted gap of %s',
    (name, text) => {
      const row = mapping
        .split('\n')
        .find(line => line.startsWith(`| ${name} (`))

      expect(row).toBeDefined()
      expect(row).toContain(text)
    }
  )

  it('A87 the designer notes carry the stage-2 contradictions', () => {
    const notes = fs.readFileSync(
      path.join(repoRoot, '.tasks/lamb-notas-para-o-designer.md'),
      'utf8'
    )
    const section = notes.slice(notes.indexOf('auditoria dos atoms'))

    expect(notes).toContain('auditoria dos atoms')
    ;['Spinner', 'Button', 'Badge e Tag', 'Avatar'].forEach(name =>
      expect(section).toContain(`| ${name}`)
    )
  })

  // invariant: criterion 94 - the Tooltip shadow divergence kept by the user
  // in cycle 2 is recorded for the designer in the stage-2 table.
  it('A94 the designer notes record the loose Tooltip shadow', () => {
    const notes = fs.readFileSync(
      path.join(repoRoot, '.tasks/lamb-notas-para-o-designer.md'),
      'utf8'
    )
    const row = notes
      .slice(notes.indexOf('auditoria dos atoms'))
      .split('\n')
      .find(
        line => line.startsWith('|') && line.includes('Tooltip `12967:2756`')
      )

    expect(row).toBeDefined()
    ;[
      'preta',
      'solta',
      'fora da escala',
      '2 camadas',
      '`#101828`',
      '`shadow-elevation-high-bottom`'
    ].forEach(fragment => expect(row).toContain(fragment))
  })
  // invariant: criterion 100 - the user kept `label` required on the Radio,
  // against Figma's "Show label: No"; the mapping records the gap.
  it('A100 figma-components records the required Radio label', () => {
    const row = mapping
      .split('\n')
      .find(line => line.startsWith('| Radio (`167:1944`)'))

    expect(row).toBeDefined()
    expect(row).toContain('"Show label: No"')
    expect(row).toContain('`label` is required')
  })

  // invariant: criterion 101 - two cycle-3 contradictions of the Figma file
  // with itself, in the stage-2 table of the designer notes.
  it.each([
    ['CountBadge `14166:225`', ['"radius/2xs"', '"radius/full"', '`full`']],
    ['Spinner `14166:223`', ['"Carregando…"', '"Carregando"']]
  ] as const)('A101 the designer notes record %s', (where, fragments) => {
    const notes = fs.readFileSync(
      path.join(repoRoot, '.tasks/lamb-notas-para-o-designer.md'),
      'utf8'
    )
    const row = notes
      .slice(notes.indexOf('auditoria dos atoms'))
      .split('\n')
      .find(line => line.startsWith('|') && line.includes(where))

    expect(row).toBeDefined()
    fragments.forEach(fragment => expect(row).toContain(fragment))
  })

  // invariant: criterion 103 - note 13 assumed 18/32 for the large label;
  // the November Figma resolved it to Functional/Large 18/28.
  it('A103 designer note 13 records the 18/28 large label', () => {
    const notes = fs.readFileSync(
      path.join(repoRoot, '.tasks/lamb-notas-para-o-designer.md'),
      'utf8'
    )
    const row = notes.split('\n').find(line => line.startsWith('| 13 '))

    expect(row).toBeDefined()
    expect(row).toContain('18/28')
    expect(row).toContain('`f1`')
  })
})

// invariant: criteria 1-4 of `.tasks/figma-audit-molecules.md`: the field
// family moves to molecules, label and help become atoms, the DatePicker
// becomes an organism, and no file keeps an old import path.
const FIELD_FAMILY = ['TextField', 'TextArea', 'SearchField', 'Field'] as const
const COMPONENTS_DIR = path.join(__dirname, 'components')
const REPO_ROOT = path.resolve(__dirname, '../../..')

const storyTitleOf = async (entry: string) => {
  const name = entry.split('/')[1] ?? ''
  const story: { default: { title?: string } } = await import(
    `./components/${entry}/${name}.stories`
  )
  return story.default.title
}

// why: the walk skips build output and dependencies; it reads only sources
// and docs, where an import path or a documented path can live.
const SKIPPED_DIRS = new Set([
  'node_modules',
  'storybook-static',
  '.next',
  '.turbo',
  'dist'
])
const sourcesUnder = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory())
      return SKIPPED_DIRS.has(entry.name) ? [] : sourcesUnder(full)
    return /\.(tsx?|mjs|md|mdx)$/.test(entry.name) ? [full] : []
  })

describe('figma audit molecules (lote 1)', () => {
  it.each(FIELD_FAMILY)(
    'M001 %s resolves from @church/ui/molecules and its atoms folder is gone',
    async name => {
      const exported: Record<string, unknown> = await import(
        `@church/ui/molecules/${name}`
      )

      expect(exported[name]).toBeDefined()
      expect(fs.existsSync(path.join(COMPONENTS_DIR, 'atoms', name))).toBe(
        false
      )
      expect(
        fs.existsSync(
          path.join(COMPONENTS_DIR, 'molecules', name, `${name}.tsx`)
        )
      ).toBe(true)
    }
  )

  it.each(['Label', 'HelperText'])(
    'M002 %s is an atom with a spec and a story',
    async name => {
      const exported: Record<string, unknown> = await import(
        `@church/ui/atoms/${name}`
      )
      const dir = path.join(COMPONENTS_DIR, 'atoms', name)

      expect(typeof exported[name]).toBe('function')
      ;[`${name}.tsx`, `${name}.spec.tsx`, `${name}.stories.tsx`].forEach(
        file => expect(fs.existsSync(path.join(dir, file))).toBe(true)
      )
      expect(await storyTitleOf(`atoms/${name}`)).toBe(`atoms/${name}`)
    }
  )

  it('M002 the TextField components folder is gone and FieldHelperText no longer exists', () => {
    const sources = sourcesUnder(COMPONENTS_DIR)

    expect(
      fs.existsSync(
        path.join(COMPONENTS_DIR, 'molecules', 'TextField', 'components')
      )
    ).toBe(false)
    sources.forEach(file =>
      expect(fs.readFileSync(file, 'utf8')).not.toContain('FieldHelperText')
    )
  })

  it('M002 the Checkbox atom imports the HelperText atom', () => {
    const source = fs.readFileSync(
      path.join(COMPONENTS_DIR, 'atoms/Checkbox/Checkbox.tsx'),
      'utf8'
    )

    expect(source).toContain(
      "import { HelperText } from '@church/ui/atoms/HelperText'"
    )
  })

  it('M003 DatePicker resolves from @church/ui/organisms and the molecules DatePicker folder is gone', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/organisms/DatePicker')
    const dateField = fs.readFileSync(
      path.join(COMPONENTS_DIR, 'organisms/DateField/DateField.tsx'),
      'utf8'
    )
    const stylesSpec = fs.readFileSync(
      path.join(__dirname, 'styles.spec.ts'),
      'utf8'
    )

    expect(exported.DatePicker).toBeDefined()
    expect(
      fs.existsSync(path.join(COMPONENTS_DIR, 'molecules', 'DatePicker'))
    ).toBe(false)
    expect(dateField).toContain("from '@church/ui/organisms/DatePicker'")
    expect(stylesSpec).toContain('./components/organisms/DatePicker/data')
  })

  // why: the pattern is assembled from parts so this file never matches it.
  const OLD_PATHS = new RegExp(
    [
      ['@church/ui/atoms/', '(TextField|TextArea|SearchField|Field)\\b'].join(
        ''
      ),
      ['TextField', '/components'].join(''),
      ['molecules', '/DatePicker'].join('')
    ].join('|')
  )

  it.each(['packages', 'apps/backoffice', 'docs'])(
    'M004 no file under %s cites an old path',
    root => {
      const offenders = sourcesUnder(path.join(REPO_ROOT, root)).filter(file =>
        OLD_PATHS.test(fs.readFileSync(file, 'utf8'))
      )

      expect(offenders).toEqual([])
    }
  )

  it.each([
    ['molecules/TextField'],
    ['molecules/TextArea'],
    ['molecules/SearchField'],
    ['molecules/Field'],
    ['atoms/Label'],
    ['atoms/HelperText'],
    ['organisms/DatePicker']
  ])('M004 the %s story has the new title', async entry => {
    expect(await storyTitleOf(entry)).toBe(entry)
  })

  it.each([
    [
      'apps/backoffice/app/(access)/login/LoginPage/LoginPage.tsx',
      'molecules/TextField'
    ],
    [
      'apps/backoffice/app/(panel)/people/MemberFormDialog/MemberFormDialog.tsx',
      'molecules/TextField'
    ],
    [
      'apps/backoffice/app/(panel)/people/PeoplePage/PeoplePage.tsx',
      'molecules/SearchField'
    ],
    ['packages/ui/src/components/organisms/Select/Select.tsx', 'atoms/Label'],
    [
      'packages/ui/src/components/organisms/DateField/DateField.tsx',
      'molecules/Field'
    ],
    [
      'packages/ui/src/components/molecules/RadioGroup/RadioGroup.tsx',
      'atoms/HelperText'
    ],
    [
      'packages/ui/src/components/molecules/Paginator/components/PageJumpField.tsx',
      'molecules/Field'
    ],
    [
      'packages/ui/src/components/atoms/Checkbox/Checkbox.tsx',
      'atoms/HelperText'
    ]
  ])('M004 %s imports @church/ui/%s', (file, entry) => {
    expect(fs.readFileSync(path.join(REPO_ROOT, file), 'utf8')).toContain(
      `from '@church/ui/${entry}'`
    )
  })
})

// invariant: criteria 94 to 98 of `.tasks/figma-audit-molecules.md`; the
// old rows (96) moved to the pages together with the stories (206).
describe('molecules mapping (figma-audit-molecules)', () => {
  const rowOf = (prefix: string) => {
    const rows = readFigmaDoc()
      .split('\n')
      .filter(line => line.startsWith(prefix))

    expect(rows).toHaveLength(1)
    return rows[0] ?? ''
  }

  it.each([
    [
      '| Alert (',
      [
        'Status Positive/Attention/Negative/Neutral',
        '`success`/`warning`/`error`/`info`'
      ]
    ],
    ['| EmptyState ', ['Status Positive/Destructive', '`success`/`error`']],
    [
      '| StatCard (',
      [
        'Size Desktop/Mobile = `size` `medium`/`small`',
        'State Active = `pressed`',
        'Muted = `muted`',
        'Skeleton = `loading`',
        '`help`, `trend` and `subs`',
        '`SubInfo`',
        'only in code'
      ]
    ],
    [
      '| Paginator (',
      ['Type Full/Compact = `variant`', 'not the select Figma draws']
    ],
    ['| Toast (', ['`info` exists only in code', 'react-toastify']],
    ['| Tab (', ['both modes', '`aria-current`', '`tablist`']],
    [
      '| TextField (',
      [
        'State Solid = `readOnly`',
        'Validation = `state="success"`',
        'Skeleton = `loading`'
      ]
    ],
    ['| Breadcrumb (', ['`mol_painel_breadcrumb`']]
  ] as const)(
    'M094 figma-components records the Figma names and accepted gaps: %s',
    (prefix, fragments) => {
      const row = rowOf(prefix)

      fragments.forEach(fragment => expect(row).toContain(fragment))
    }
  )

  it('M095 figma-components records the organisms by composition and the pages without a molecule', () => {
    const doc = readFigmaDoc()

    expect(doc).toContain(
      '`Select`, `DateField`, `ComboBox` and `MultiSelect` are molecules in Figma'
    )
    expect(doc).toContain('open `organisms/BottomSheet` in App')
    expect(rowOf('| DateField ')).toContain(
      'The "Data" use case of the TextField (`47:339`)'
    )
    expect(rowOf('| PageHeader (')).toContain(
      'neither the TopBar (`14248:618`) nor the Week navigator (`14243:205`)'
    )
    expect(rowOf('| DatePicker ')).toContain('organism `#61`')
  })

  it.each([
    ['Label', '_atom_core_label'],
    ['HelperText', '_atom_core_helper_text']
  ])('M097 the components table lists %s on 47:339', (name, figmaName) => {
    const row = rowOf(`| ${name} (`)

    expect(row).toContain('`47:339`')
    expect(row).toContain(`\`@church/ui/atoms/${name}\``)
    expect(row).toContain(`\`${figmaName}\``)
  })

  it.each([
    ['AvatarContent', '13803:10719', avatarContentMeta],
    ['MenuDropdown', '13033:3147', menuDropdownMeta],
    ['Navigation', '13020:3345', navigationMeta]
  ] satisfies ReadonlyArray<[string, string, StoryMeta]>)(
    'M098 %s keeps its Lamb node and waits for stage 4',
    (name, id, meta) => {
      expect(rowOf(`| ${name} (`)).toContain(`\`${id}\``)
      expect(designUrls(meta)).toEqual([
        `${FIGMA_FILE}?node-id=${id.replace(':', '-')}&m=dev`
      ])
      expect(readFigmaDoc()).toContain(
        '`AvatarContent`, `MenuDropdown` and `Navigation` have no molecule page'
      )
    }
  )
})

// invariant: criteria 96 and 206 to 210 of `.tasks/figma-audit-molecules.md`
// (lot 4): stories, mapping, links and designer notes point at the pages.
describe('figma audit molecules (lote 4)', () => {
  const pageUrl = (page: string) =>
    `${FIGMA_FILE}?node-id=${page.replace(':', '-')}&m=dev`
  const mappingRow = (name: string) => {
    const rows = readFigmaDoc()
      .split('\n')
      .filter(line => line.startsWith(`| ${name} (`))

    expect(rows).toHaveLength(1)
    return rows[0] ?? ''
  }
  const linksDoc = readDoc('../../../docs/figma/links.md')
  const moleculesSection = linksDoc.slice(
    linksDoc.indexOf('## Molecules'),
    linksDoc.indexOf('## Organisms')
  )
  const moleculeRows = moleculesSection
    .split('\n')
    .filter(line => /^\| \d+ /.test(line))

  it.each(STAGE_3_PAGES)(
    'M206 the %s story links its Figma page',
    (_name, meta, page) => {
      expect(designUrls(meta)).toEqual([pageUrl(page)])
    }
  )

  it.each([
    ['Field', '47:339', '13625:7806'],
    ['TextField', '47:339', '13607:2966'],
    ['TextArea', '47:339', '13607:3107'],
    ['SearchField', '47:339', '13607:3072'],
    ['Paginator', '13607:2556', '13607:2572'],
    ['Toast', '47:343', '13805:425'],
    ['Breadcrumb', '13630:19722', '13601:3774'],
    ['Alert', '185:4475', '13792:9332'],
    ['StatCard', '13619:2134', '13619:2165'],
    ['RadioGroup', '14171:207', 'Created in Lamb, no Figma node'],
    ['EmptyState', '47:350', 'Created in Lamb, no Figma node'],
    ['ListItem', '14171:206', 'Created in Lamb, no Figma node'],
    ['Select', '13616:7561', 'Created in Lamb, no Figma node'],
    ['Tab', '14225:205', '141-4446']
  ])('M096 the %s row points at the page %s', (name, page, old) => {
    const row = mappingRow(name)

    expect(row.startsWith(`| ${name} (\`${page}\`)`)).toBe(true)
    expect(row).not.toContain(old)
  })

  it.each(STAGE_3_PAGES)(
    'M207 figma-components lists %s on its page with the import path',
    (name, _meta, page, entry) => {
      const row = mappingRow(name)

      expect(row).toContain(`\`${page}\``)
      expect(row).toContain(`\`@church/ui/${entry}\``)
    }
  )

  it.each(STAGE_3_PAGES)(
    'M207 docs/figma/links.md lists %s on its page with the import path',
    (_name, _meta, page, entry) => {
      const row = moleculeRows.find(
        line =>
          line.includes(`node-id=${page.replace(':', '-')}&`) &&
          line.includes(`\`${entry}\``)
      )

      expect(row).toBeDefined()
    }
  )

  it.each([
    ['ActionCard', ['`mol_core_action_card`', 'Direction = `direction`']],
    ['ComboBox', ['`mol_core_combobox`', 'State Skeleton = `loading`']],
    ['DayPicker', ['`mol_core_day_picker`']],
    ['FormGroup', ['`mol_core_form_group`']],
    [
      'KeyValue',
      [
        '`mol_core_key_value`',
        'Size Compact/Default = `density`',
        'State Skeleton = `loading`'
      ]
    ],
    [
      'MultiSelect',
      ['`mol_core_multi_select`', 'Type List = `variant="list"`']
    ],
    ['SegmentedControl', ['`mol_core_segmented_control`']],
    ['Step', ['`atom_core_step`']],
    ['Stepper', ['`mol_core_stepper`']],
    [
      'TimelineItem',
      ['`atom_core_timeline_item`', 'State Skeleton = `loading`']
    ],
    ['Timeline', ['`mol_core_timeline`']],
    ['Upload', ['`mol_core_upload`']],
    [
      'ValueAction',
      [
        '`mol_core_value_action`',
        'Masked = internal state with `mask`',
        'State Skeleton = `loading`'
      ]
    ],
    [
      'BulkAction',
      [
        '`atom_painel_bulk_action`',
        'Danger/Destructive = `color="destructive"`'
      ]
    ],
    [
      'BulkActionBar',
      [
        '`mol_painel_bulk_action_bar`',
        'Danger/Destructive = `color="destructive"`',
        'Desktop/Mobile = `size` `medium`/`small`'
      ]
    ],
    ['PasswordStrength', ['`mol_core_password_strength`', 'Level = `level`']],
    ['PhotoZoom', ['`mol_core_photo_zoom`']],
    [
      'WeekNavigator',
      ['`mol_painel_week_navigator`', 'Week Current/Past = `current`']
    ],
    ['TopBar', ['`mol_app_top_bar`']]
  ] as const)(
    'M208 figma-components records the Figma name and accepted gaps of %s',
    (name, fragments) => {
      const row = mappingRow(name)

      fragments.forEach(fragment => expect(row).toContain(fragment))
    }
  )

  it.each([
    [
      'Text field default',
      ['Text field `47:339`', 'Medium (48px)', 'Large (56px)']
    ],
    ['Select default', ['Select `13616:7561`', 'Enabled', 'Open']],
    [
      'Toast',
      [
        'Toast `47:343`',
        '`elevation/high/bottom`',
        '`elevation/low/bottom`',
        'gap é 8',
        '`positive/subtle`',
        '`positive/solid`'
      ]
    ],
    ['Breadcrumb', ['Breadcrumb `13630:19722`', 'raio 8', '`radius/md` (10)']],
    [
      'Key value',
      [
        'Key value `14285:1166`',
        'Body/Medium',
        '`content/gap/default`',
        'Body/X Small',
        'Body/Small Long',
        '`content/gap/large`'
      ]
    ],
    [
      'Combobox',
      ['Combobox `14253:205`', '`border/control`', '`border/emphasis`']
    ],
    ['Timeline', ['Timeline `14254:205`', '`atom_core_progress Steps`']],
    [
      'Week navigator',
      [
        'Week navigator `14243:205`',
        '`mol_core_date_field`',
        '`mol_app_day_picker`',
        '`mol_core_day_picker`'
      ]
    ],
    [
      'Upload',
      ['Upload `14171:208`', '64px', '6px', 'Decided: tamanhos do Upload']
    ],
    ['Text field hover', ['Text field `47:339`', 'Hover', 'opacidade 0,9']],
    ['J1 spacing', ['gap de 6px', 'padding 6', 'regra J1']],
    ['Avatar largePlus', ['Avatar `47:342`', '`largePlus`', '`h3`', 'selo']],
    ['Progress smallPlus', ['Progress `47:345`', '`smallPlus`', 'circular']],
    ['AvatarGroup', ['AvatarGroup', '`largePlus`', 'sobreposição']],
    ['Step stroke', ['Step `14357:205`', '1,5px', '`border-1.5`']]
  ] as const)(
    'M209 the designer notes record the stage-3 note: %s',
    (_note, fragments) => {
      const notes = readDoc('../../../.tasks/lamb-notas-para-o-designer.md')
      const section = notes.slice(notes.indexOf('auditoria das molecules'))
      const row = section
        .split('\n')
        .find(
          line =>
            line.startsWith('|') &&
            fragments.every(fragment => line.includes(fragment))
        )

      expect(notes).toContain('auditoria das molecules')
      expect(row).toBeDefined()
    }
  )

  // invariant: the order of the task's Sources list, which matches the
  // numbers the repository cites (#41 RadioGroup, #43 Select, #46 TextField).
  const MOLECULE_PAGES = [
    ['ActionCard', '14291-328'],
    ['Alert', '185-4475'],
    ['ComboBox', '14253-205'],
    ['DayPicker', '14243-741'],
    ['EmptyState', '47-350'],
    ['FormGroup', '14251-1243'],
    ['KeyValue', '14285-1166'],
    ['ListItem', '14171-206'],
    ['MultiSelect', '14248-1255'],
    ['RadioGroup', '14171-207'],
    ['SegmentedControl', '14239-205'],
    ['Select', '13616-7561'],
    ['Stepper', '14357-205'],
    ['Tabs', '14225-205'],
    ['TextField', '47-339'],
    ['Timeline', '14254-205'],
    ['Toast', '47-343'],
    ['Upload', '14171-208'],
    ['ValueAction', '14250-205'],
    ['Breadcrumb', '13630-19722'],
    ['BulkActionBar', '14247-205'],
    ['Paginator', '13607-2556'],
    ['PasswordStrength', '14250-753'],
    ['PhotoZoom', '14254-973'],
    ['StatCard', '13619-2134'],
    ['WeekNavigator', '14243-205'],
    ['TopBar', '14248-618']
  ] as const

  it('M210 docs/figma/links.md lists the 27 molecule pages #32 to #58 in order', () => {
    const cells = moleculeRows.map(row =>
      row
        .split('|')
        .slice(1, -1)
        .map(cell => cell.trim())
    )

    expect(cells.map(([number]) => number)).toEqual(
      MOLECULE_PAGES.map((_, index) => String(32 + index))
    )
    expect(
      moleculeRows.map(row => /node-id=(\d+-\d+)&/.exec(row)?.[1])
    ).toEqual(MOLECULE_PAGES.map(([, page]) => page))
  })

  it.each(MOLECULE_PAGES)(
    'M210 the %s page row names its code component',
    (name, page) => {
      const row = moleculeRows.find(line => line.includes(`node-id=${page}&`))

      expect(row).toContain(`| ${name} `)
      expect(row).toMatch(/`(atoms|molecules|organisms)\/[A-Za-z]+`/)
    }
  )

  it.each([
    'Alert',
    'Breadcrumb',
    'Paginator',
    'StatCard',
    'TextField',
    'Toast'
  ])('M210 the %s row moved from the Components table to Molecules', name => {
    const components = linksDoc
      .slice(
        linksDoc.indexOf('## Components'),
        linksDoc.indexOf('## Molecules')
      )
      .split('\n')

    expect(
      components.find(line => line.startsWith(`| ${name} `))
    ).toBeUndefined()
  })
})

// invariant: criteria 82 to 89 of `.tasks/figma-audit-organisms.md` (lot 5):
// exports, stories, fixtures, links, mapping and designer notes of stage 4.
describe('figma audit organisms (lote 5)', () => {
  type StoryArgs = Record<string, unknown>

  const argsOf = (value: unknown): StoryArgs => {
    if (
      value === null ||
      (typeof value !== 'object' && typeof value !== 'function')
    )
      return {}
    const args: unknown = Reflect.get(value, 'args')
    return typeof args === 'object' && args !== null
      ? Object.fromEntries(Object.entries(args))
      : {}
  }
  const storiesOf = async (entry: string) => {
    const name = entry.split('/')[1] ?? ''
    const stories: Record<string, unknown> = await import(
      `./components/${entry}/${name}.stories`
    )
    const metaArgs = argsOf(stories.default)
    return Object.entries(stories)
      .filter(([key]) => key !== 'default')
      .map(([key, story]) => ({
        args: { ...metaArgs, ...argsOf(story) },
        name: key
      }))
  }
  const lengthOf = (value: unknown) =>
    Array.isArray(value) ? value.length : -1
  const someEntry = (value: unknown, key: string, expected: unknown) =>
    Array.isArray(value) &&
    value.some(
      item =>
        typeof item === 'object' &&
        item !== null &&
        Reflect.get(item, key) === expected
    )
  const devUrl = (id: string) =>
    `${FIGMA_FILE}?node-id=${id.replace(':', '-')}&m=dev`

  it.each([
    ['organisms', 'Card'],
    ['organisms', 'Modal'],
    ['organisms', 'TableCardList'],
    ['organisms', 'NavigationBar'],
    ['molecules', 'TableCard']
  ])(
    'O082 @church/ui/%s/%s resolves through the package exports',
    async (tier, name) => {
      const exported: Record<string, unknown> = await import(
        `@church/ui/${tier}/${name}`
      )

      expect(exported[name]).toBeDefined()
      expect(fs.existsSync(path.join(COMPONENTS_DIR, tier, name))).toBe(true)
    }
  )

  it('O082 the TableCard is a molecule, as in Figma, and not an organism', () => {
    expect(
      fs.existsSync(path.join(COMPONENTS_DIR, 'organisms/TableCard'))
    ).toBe(false)
  })

  const variant = (
    entry: string,
    label: string,
    matches: (args: StoryArgs) => boolean
  ): [string, string, (args: StoryArgs) => boolean] => [entry, label, matches]

  const STORY_VARIANTS = [
    ...['neutral', 'destructive', 'positive', 'attention', 'info'].map(color =>
      variant(
        'organisms/Dialog',
        `color ${color}`,
        args => args.color === color
      )
    ),
    ...['small', 'medium', 'large'].map(size =>
      variant('organisms/Dialog', `size ${size}`, args => args.size === size)
    ),
    ...['plain', 'inset'].map(style =>
      variant(
        'organisms/List',
        `variant ${style}`,
        args => args.variant === style
      )
    ),
    ...['default', 'empty', 'loading', 'error'].map(state =>
      variant(
        'organisms/Section',
        `state ${state}`,
        args => args.state === state
      )
    ),
    variant(
      'organisms/Table',
      'state loading',
      args => args.state === 'loading'
    ),
    variant(
      'organisms/Table',
      'loading with an avatar skeleton column and no rows',
      args =>
        args.state === 'loading' &&
        lengthOf(args.rows) === 0 &&
        someEntry(args.columns, 'skeleton', 'avatar')
    ),
    variant(
      'organisms/Drawer',
      'navigation',
      args => typeof args.navigation === 'object' && args.navigation !== null
    ),
    variant('organisms/Drawer', 'footer', args => args.footer !== undefined),
    variant('molecules/MenuDropdown', 'a destructive item', args =>
      someEntry(args.items, 'color', 'destructive')
    ),
    variant(
      'organisms/DatePicker',
      'range with shortcuts',
      args => args.mode === 'range' && lengthOf(args.shortcuts) > 0
    ),
    ...['outlined', 'filled'].flatMap(style =>
      ['compact', 'default', 'comfortable'].map(padding =>
        variant(
          'organisms/Card',
          `${style} ${padding}`,
          args => args.variant === style && args.padding === padding
        )
      )
    ),
    ...['medium', 'large', 'xLarge', 'fullScreen'].map(size =>
      variant('organisms/Modal', `size ${size}`, args => args.size === size)
    ),
    variant(
      'organisms/Modal',
      'tabs and dividers',
      args => args.tabs !== undefined && args.dividers === true
    ),
    variant(
      'molecules/TableCard',
      'clickable (Enabled, Pressed, Focus)',
      args =>
        typeof args.onClick === 'function' &&
        args.selectable !== true &&
        args.loading !== true
    ),
    variant('molecules/TableCard', 'loading', args => args.loading === true),
    variant(
      'molecules/TableCard',
      'selection mode',
      args => args.selectable === true && args.selected !== true
    ),
    variant(
      'molecules/TableCard',
      'selection mode, selected',
      args => args.selectable === true && args.selected === true
    ),
    variant(
      'molecules/TableCard',
      'contextual action',
      args => typeof args.action === 'object' && args.action !== null
    ),
    ...[3, 4, 5].map(count =>
      variant(
        'organisms/NavigationBar',
        `${count} items`,
        args => lengthOf(args.items) === count
      )
    ),
    ...['auto', 'half', 'full'].map(detent =>
      variant(
        'organisms/BottomSheet',
        `detents ${detent}`,
        args => args.detents === detent
      )
    ),
    variant('organisms/TableCardList', 'selection', args =>
      someEntry(args.items, 'selectable', true)
    ),
    variant('organisms/TableCardList', 'loading', args =>
      someEntry(args.items, 'loading', true)
    )
  ]

  it.each(STORY_VARIANTS)(
    'O083 %s has a story with %s',
    async (entry, _label, matches) => {
      const stories = await storiesOf(entry)

      expect(stories.some(story => matches(story.args))).toBe(true)
    }
  )

  // invariant: the use cases of pages #59 to #71 (task, Sources), but the
  // Drawer "Detalhe no mobile" (`14447:12889`), which waits for stage 5.
  it.each([
    ['organisms/BottomSheet', '14301:926', 'MobileFilters'],
    ['organisms/Card', '14284:35661', 'SummaryWithAction'],
    ['organisms/Card', '14284:35666', 'ListInsideCard'],
    ['organisms/Card', '14284:35671', 'FixedNotice'],
    ['organisms/DateField', '14301:3674', 'Default'],
    ['organisms/Dialog', '14301:1757', 'Confirmation'],
    ['organisms/List', '14301:2577', 'Inset'],
    ['organisms/Modal', '14301:3414', 'Medium'],
    ['organisms/Drawer', '14301:5122', 'MemberRecord'],
    ['molecules/MenuDropdown', '14301:5540', 'MoreOptions'],
    ['organisms/SideMenu', '14301:6506', 'Default'],
    ['organisms/Section', '14301:7151', 'Default'],
    ['organisms/Table', '14301:7839', 'Default'],
    ['organisms/Table', '14312:6947', 'LoadingWithAvatar'],
    ['organisms/TableCardList', '14438:13856', 'Default'],
    ['molecules/TableCard', '14438:13861', 'WithAction'],
    ['organisms/TableCardList', '14438:13866', 'Selection'],
    ['organisms/TableCardList', '14438:13871', 'Loading'],
    ['organisms/NavigationBar', '14301:8633', 'FiveItems']
  ])(
    'O083 %s shows the use case %s in the story %s',
    async (entry, _node, name) => {
      const stories = await storiesOf(entry)

      expect(stories.map(story => story.name)).toContain(name)
    }
  )

  // invariant: the 19 component folders the stage touches.
  const STAGE_4_DIRS = [
    'organisms/BottomSheet',
    'organisms/Card',
    'organisms/DatePicker',
    'organisms/DateField',
    'organisms/Dialog',
    'organisms/List',
    'organisms/Modal',
    'organisms/Drawer',
    'organisms/SideMenu',
    'organisms/MenuDrawer',
    'organisms/Section',
    'organisms/Table',
    'organisms/TableCardList',
    'organisms/NavigationBar',
    'organisms/FilterBar',
    'molecules/MenuDropdown',
    'molecules/TableCard',
    'atoms/NavItem',
    'atoms/Cell'
  ]
  const FIXTURE_FILES = STAGE_4_DIRS.flatMap(dir =>
    sourcesUnder(path.join(COMPONENTS_DIR, dir))
      .filter(file => /\.(stories|spec)\.tsx?$/.test(file))
      .map(file => path.relative(COMPONENTS_DIR, file))
  )
  const REAL_LOOKING_NAMES = [
    'Ana Beatriz',
    'Carlos Menezes',
    'Denise Prado',
    'Lucas',
    'Vieira',
    'Ana Souza',
    'Bruno Lima'
  ]

  it('O084 the stage reads the stories and specs of its 19 folders', () => {
    expect(new Set(FIXTURE_FILES.map(file => path.dirname(file))).size).toBe(19)
  })

  it.each(FIXTURE_FILES)(
    'O084 %s carries only obviously fake people and contacts',
    file => {
      const source = fs.readFileSync(path.join(COMPONENTS_DIR, file), 'utf8')
      const phones = source.match(/\(\d{2}\) \d{4,5}-\d{4}/g) ?? []
      const emails = source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []
      const documents = source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []

      REAL_LOOKING_NAMES.forEach(name => expect(source).not.toContain(name))
      expect(phones.filter(value => value !== '(00) 00000-0000')).toEqual([])
      expect(emails.filter(value => !value.endsWith('@exemplo.com'))).toEqual(
        []
      )
      expect(documents.filter(value => value !== '000.000.000-00')).toEqual([])
    }
  )

  it.each([
    'organisms/Table/Table.stories.tsx',
    'atoms/Cell/Cell.stories.tsx',
    'molecules/TableCard/TableCard.stories.tsx',
    'organisms/TableCardList/TableCardList.stories.tsx',
    'organisms/Drawer/Drawer.stories.tsx',
    'organisms/Dialog/Dialog.stories.tsx'
  ])('O084 the people in %s are "Pessoa Exemplo"', file => {
    expect(fs.readFileSync(path.join(COMPONENTS_DIR, file), 'utf8')).toContain(
      'Pessoa Exemplo'
    )
  })

  it.each(STAGE_4_SETS)(
    'L5A the %s story description drops the stale stage-3 text',
    (_name, _meta, _ids, entry) => {
      const name = entry.split('/')[1] ?? ''
      const source = fs.readFileSync(
        path.join(COMPONENTS_DIR, entry, `${name}.stories.tsx`),
        'utf8'
      )

      expect(source).not.toContain('no Figma node')
      expect(source).not.toContain('650px')
      expect(source).not.toContain('390px')
      expect(source).not.toContain('data cells 48px')
    }
  )

  it.each(STAGE_4_SETS)(
    'O085 the %s story links its stage-4 Figma set or component',
    (_name, meta, ids) => {
      expect(designUrls(meta)).toEqual(ids.map(devUrl))
    }
  )

  it('O086 the coverage table holds the 17 stories of criterion 85', () => {
    expect(STAGE_4_SETS.map(([name]) => name).sort()).toEqual(
      [
        'BottomSheet',
        'Card',
        'DatePicker',
        'Dialog',
        'List',
        'Modal',
        'Drawer',
        'MenuDropdown',
        'SideMenu',
        'MenuDrawer',
        'NavItem',
        'Section',
        'Table',
        'Cell',
        'TableCard',
        'TableCardList',
        'NavigationBar'
      ].sort()
    )
  })

  it.each(STAGE_4_SETS)(
    'O086 %s is in NODES, so A84 and A85 check it',
    (name, meta, ids) => {
      const row = NODES.find(([nodeName]) => nodeName === name)

      expect(row).toEqual([name, meta, ids])
    }
  )

  it.each(STAGE_4_SETS.flatMap(([name, , ids]) => ids.map(id => [name, id])))(
    'O086 the %s node %s is a set or component of the task Sources',
    (_name, id) => {
      const task = readDoc('../../../.tasks/figma-audit-organisms.md')
      const sources = task.slice(
        task.indexOf('## Sources'),
        task.indexOf('## Unresolved')
      )

      expect(sources).toMatch(
        new RegExp(`(set|sets|componente|SideMenu|MenuDrawer)[^;]*\`${id}\``)
      )
    }
  )

  const mappingRow = (name: string) => {
    const rows = readFigmaDoc()
      .split('\n')
      .filter(line => line.startsWith(`| ${name} (`))

    expect(rows).toHaveLength(1)
    return rows[0] ?? ''
  }

  it.each(STAGE_4_SETS)(
    'O087 figma-components lists %s with its node(s) and import path',
    (name, _meta, ids, entry) => {
      const row = mappingRow(name)

      ids.forEach(id => expect(row).toContain(`\`${id}\``))
      expect(row).toContain(`\`@church/ui/${entry}\``)
    }
  )

  it.each([
    ['BottomSheet', ['`org_core_bottom_sheet`']],
    ['Dialog', ['`org_core_dialog`', 'Info = `info`']],
    ['Drawer', ['1000px', '`description` under the title exists only in code']],
    ['List', ['Style Plain/Inset = `variant`']],
    ['MenuDropdown', ['`13033:3147`', 'Figma Menu', '`#66`']],
    ['Table', ['`density="dense"` exists only in code']],
    ['TableCard', ['a molecule in Figma too']],
    ['Card', ['`org_core_card`']],
    ['Modal', ['`org_core_modal`']],
    ['TableCardList', ['`org_painel_table_card_list`']],
    ['NavigationBar', ['`org_app_navigation_bar`']]
  ] as const)(
    'O087 the %s row records the Figma name and gaps',
    (name, fragments) => {
      const row = mappingRow(name)

      fragments.forEach(fragment => expect(row).toContain(fragment))
    }
  )

  it.each([
    ['BottomSheet', 'no Figma node'],
    ['Dialog', 'no Figma node'],
    ['Drawer', '650px'],
    ['Section', 'the CSS wins'],
    ['MenuDrawer', '390px']
  ])('O087 the %s row no longer says "%s"', (name, stale) => {
    expect(mappingRow(name)).not.toContain(stale)
  })

  const linksDoc = readDoc('../../../docs/figma/links.md')
  const organismRows = linksDoc
    .slice(linksDoc.indexOf('## Organisms'), linksDoc.indexOf('## Templates'))
    .split('\n')
    .filter(line => /^\| \d+ /.test(line))
  // invariant: the order of the task's Sources list, #59 to #71.
  const ORGANISM_PAGES: ReadonlyArray<
    [string, string, ReadonlyArray<string>, ReadonlyArray<string>]
  > = [
    ['BottomSheet', '14171-209', ['14178:758'], ['organisms/BottomSheet']],
    ['Card', '14284-34852', ['14284:35108'], ['organisms/Card']],
    ['DatePicker', '14171-210', ['14179:966'], ['organisms/DatePicker']],
    ['Dialog', '14171-211', ['14178:662'], ['organisms/Dialog']],
    ['List', '121-21723', ['14178:334'], ['organisms/List']],
    ['Modal', '14219-205', ['14219:381'], ['organisms/Modal']],
    ['Drawer', '13798-1571', ['14118:1237'], ['organisms/Drawer']],
    ['Menu', '47-338', ['13033:3147'], ['molecules/MenuDropdown']],
    [
      'Navigation',
      '47-336',
      ['12967:3606', '13506:21084'],
      ['organisms/SideMenu', 'organisms/MenuDrawer', 'atoms/NavItem']
    ],
    ['Section', '13596-6581', ['14442:2683'], ['organisms/Section']],
    ['Table', '13615-5328', ['13616:5097'], ['organisms/Table', 'atoms/Cell']],
    [
      'TableCard',
      '14428-205',
      ['14436:715', '14436:809'],
      ['molecules/TableCard', 'organisms/TableCardList']
    ],
    ['NavigationBar', '13505-5875', ['13158:4048'], ['organisms/NavigationBar']]
  ]

  it('O088 docs/figma/links.md lists the 13 organism pages #59 to #71 in order', () => {
    expect(organismRows.map(row => /^\| (\d+) /.exec(row)?.[1])).toEqual(
      ORGANISM_PAGES.map((_, index) => String(59 + index))
    )
    expect(
      organismRows.map(row => /node-id=(\d+-\d+)&/.exec(row)?.[1])
    ).toEqual(ORGANISM_PAGES.map(([, page]) => page))
  })

  it.each(ORGANISM_PAGES)(
    'O088 the %s page row names its set(s) and code path(s)',
    (name, page, sets, code) => {
      const row = organismRows.find(line => line.includes(`node-id=${page}&`))

      expect(row).toContain(`| ${name} `)
      sets.forEach(set => expect(row).toContain(`\`${set}\``))
      code.forEach(entry => expect(row).toContain(`\`${entry}\``))
    }
  )

  it('O088 Navigation (app) left the Components table for the NavigationBar row', () => {
    const components = linksDoc
      .slice(
        linksDoc.indexOf('## Components'),
        linksDoc.indexOf('## Molecules')
      )
      .split('\n')

    expect(
      components.find(line => line.startsWith('| Navigation (app) '))
    ).toBeUndefined()
    expect(
      components.find(line => line.includes('node-id=13505-5875'))
    ).toBeUndefined()
  })

  const notes = readDoc('../../../.tasks/lamb-notas-para-o-designer.md')
  const organismNotes = notes
    .slice(notes.indexOf('auditoria dos organisms'))
    .split('\n')
    .filter(line => /^\| \d+ /.test(line))

  it('O089 the stage-4 designer notes start at item 57', () => {
    expect(organismNotes[0]).toMatch(/^\| 57 /)
  })

  it.each([
    [
      'Card padding',
      ['Card `14284:35108`', 'Default na tabela', 'Compact no componente']
    ],
    [
      'Card stale',
      ['Card `14284:34852`', 'Elevated', 'cores de status', '"Aviso fixo"']
    ],
    [
      'Dialog sizes',
      ['Dialog `14178:662`', 'Small 400, Medium 480 e Large 560', '400/560/720']
    ],
    [
      'Drawer measures',
      [
        'Drawer `14118:1237`',
        '8/24/48',
        '32/24/32',
        '514 no texto',
        '620 no nó',
        '32 no texto',
        '48 no nó'
      ]
    ],
    ['Table header', ['Table `13616:5097`', '44 na documentação', '40 no nó']],
    [
      'TableCard gap',
      ['Table card `14436:715`', '16 no Enabled', '8 no Pressed e no Focus']
    ],
    [
      'DatePicker shortcuts',
      ['Date picker `14179:966`', 'Esta semana, Este mês', 'Hoje e Ontem']
    ],
    [
      'Section title',
      ['Section `14442:2683`', '18/24', 'Functional/Large 18/28']
    ],
    [
      'NavigationBar',
      [
        'Navigation bar `13158:4048`',
        '`14301:8633`',
        'não desenha o item selecionado',
        'crua',
        'não tem descrição'
      ]
    ],
    [
      'drawn values win',
      [
        'Vale o nó desenhado',
        'header da Table 40',
        'corpo do Drawer 32/24',
        '18/28',
        'gap 16',
        'padding padrão do Card'
      ]
    ],
    [
      'loose shadows',
      ['NavItem', '`ColumnPreview`', '`shadow-elevation-low-bottom-24`']
    ],
    ['bar shadow', ['Navigation bar', '`shadow-elevation-low-above`']],
    ['sheet entry', ['Bottom sheet `14178:758`', '250ms']],
    ['Close and Scrim', ['`◇ Close`', '`◇ Scrim`', 'sempre presentes']],
    ['Range shortcuts', ['Range', '"Hoje" e "Ontem"', '"Aplicar"']],
    ['avatar skeleton', ['`14312:6947`', "`skeleton: 'avatar'`"]],
    ['selected bar item', ['`13158:2292`', '`accent/subtle`', '`text/accent`']],
    [
      'Modal tertiary',
      [
        'Modal `14219:381`',
        'Full screen',
        '`tertiaryAction`',
        'por último',
        'transparent neutral `medium`',
        'largura toda'
      ]
    ],
    ['TableCard badge', ['Table card `14436:715`', 'neutral, `low` e `small`']],
    ['badge on the right', ['"Badge à direita"', '8px']],
    ['FAB', ['FAB', 'etapa 5']],
    ['PageHeader', ['`PageHeader`', 'etapa 5']],
    ['MenuItem mark', ['Marca de seleção', 'Private parts']],
    ['AvatarContent', ['`AvatarContent`', 'Nenhuma página']]
  ] as const)(
    'O089 the designer notes record the stage-4 note: %s',
    (_note, fragments) => {
      const row = organismNotes.find(line =>
        fragments.every(fragment => line.includes(fragment))
      )

      expect(row).toBeDefined()
    }
  )

  it.each([
    [
      'R101',
      [
        'Date picker `14179:966`',
        '`◇ Shortcuts`',
        'ligado por padrão',
        'opt-in',
        '08/12/2026'
      ]
    ],
    ['R102', ['Dialog `14178:662`', '`⇄ Icon`', '`iconName`', 'sem `color`']],
    ['R109', ['Section', '`◇ Sub filters`', '`chips`', '12']],
    ['R111', ['Table', 'linha atenuada', '`text/secondary`', '`data-disabled`']]
  ] as const)(
    '%s the designer notes record the re-audit choice',
    (_tag, fragments) => {
      const row = organismNotes.find(line =>
        fragments.every(fragment => line.includes(fragment))
      )

      expect(row).toBeDefined()
    }
  )
})

describe('figma audit templates (lote 5)', () => {
  const STAGE_5_STORIES = [
    'templates/Page',
    'organisms/PageBody',
    'organisms/PageHeader',
    'organisms/Drawer',
    'organisms/Section',
    'organisms/Modal',
    'organisms/Table'
  ] as const
  const storySource = (entry: string) => {
    const name = entry.split('/')[1] ?? ''
    return fs.readFileSync(
      path.join(__dirname, 'components', entry, `${name}.stories.tsx`),
      'utf8'
    )
  }
  const storyBlock = (entry: string, exportName: string) => {
    const source = storySource(entry)
    const start = source.indexOf(`export const ${exportName}:`)
    const next = source.indexOf('\nexport const ', start + 1)
    return start < 0 ? '' : source.slice(start, next < 0 ? undefined : next)
  }
  const exportsOf = async (entry: string) => {
    const name = entry.split('/')[1] ?? ''
    const stories: Record<string, unknown> = await import(
      `./components/${entry}/${name}.stories`
    )
    return stories
  }
  const devUrl = (id: string) =>
    `${FIGMA_FILE}?node-id=${id.replace(':', '-')}&m=dev`

  it.each([
    ['templates/Page', 'Desktop', 'desktop'],
    ['templates/Page', 'Tablet', 'tablet'],
    ['templates/Page', 'Mobile', 'mobile'],
    ['organisms/Drawer', 'MobileDetail', 'mobile'],
    ['organisms/Section', 'Mobile', 'mobile'],
    ['organisms/Modal', 'Mobile', 'mobile']
  ])(
    'T030 %s %s forces the %s frame by data-viewport',
    async (entry, exportName, viewport) => {
      const stories = await exportsOf(entry)

      expect(stories[exportName]).toBeDefined()
      expect(storyBlock(entry, exportName)).toContain(
        `<div data-viewport="${viewport}">`
      )
    }
  )

  it('T030 the Page Mobile story renders the add FAB "Adicionar", which gives the 96 end', () => {
    const source = storySource('templates/Page')

    expect(storyBlock('templates/Page', 'Mobile')).toMatch(
      /<Example \{\.\.\.args\} fab \/>/
    )
    expect(source).toMatch(
      /<FloatingButton\s+icon=\{<Icon name="add" \/>\}\s+label="Adicionar"/
    )
  })

  it('T030 ListPage is the "Página de lista" use case: stat cards and a section', async () => {
    const stories = await exportsOf('templates/Page')
    const source = storySource('templates/Page')

    expect(stories.ListPage).toBeDefined()
    expect(storyBlock('templates/Page', 'ListPage')).toContain('`14301:10865`')
    expect(storyBlock('templates/Page', 'ListPage')).toMatch(
      /<Example \{\.\.\.args\} list \/>/
    )
    expect(source).toMatch(/<Section title="Membros">/)
    expect(source).toMatch(/<StatCard /)
  })

  it('T030 the PageGrid story puts two sections in a PageGrid', async () => {
    const stories = await exportsOf('organisms/PageBody')
    const block = storyBlock('organisms/PageBody', 'PageGridStory')

    expect(stories.PageGridStory).toBeDefined()
    expect(block).toContain("name: 'PageGrid'")
    expect(block).toContain('<PageGrid>')
    expect(block.match(/<Section /g)).toHaveLength(2)
  })

  it('T030 Table Priorities shows a priority 2 column in the three frames', async () => {
    const stories = await exportsOf('organisms/Table')
    const source = storySource('organisms/Table')
    const block = storyBlock('organisms/Table', 'Priorities')

    expect(stories.Priorities).toBeDefined()
    expect(source).toContain('priority: 2')
    expect(block).toContain("['desktop', 'tablet', 'mobile']")
    expect(block).toContain('data-viewport={viewport}')
    expect(block).toContain('columns={prioritized}')
  })

  it.each(STAGE_5_STORIES)(
    'T030 the %s stories carry only synthetic people and contacts',
    entry => {
      const source = storySource(entry)
      const phones = source.match(/\(\d{2}\) \d{4,5}-\d{4}/g) ?? []
      const emails = source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []
      const documents = source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []

      ;['Lucas', 'Vieira', 'Ana Beatriz', 'Carlos Menezes'].forEach(name =>
        expect(source).not.toContain(name)
      )
      expect(phones.filter(value => value !== '(00) 00000-0000')).toEqual([])
      expect(emails.filter(value => !value.endsWith('@exemplo.com'))).toEqual(
        []
      )
      expect(documents.filter(value => value !== '000.000.000-00')).toEqual([])
    }
  )

  it.each([
    ['Page', pageMeta, '13685:3211'],
    ['PageHeader', pageHeaderMeta, '13505:4430'],
    ['PageBody', pageBodyMeta, '13630:21130']
  ])('T031 the %s story links %s', (_name, meta, id) => {
    expect(designUrls(meta)).toEqual([devUrl(id)])
  })

  it('T031 the Drawer MobileDetail story links the use case 14447:12889', async () => {
    const stories = await exportsOf('organisms/Drawer')
    const story = stories.MobileDetail
    const parameters: unknown =
      typeof story === 'object' && story !== null
        ? Reflect.get(story, 'parameters')
        : undefined
    const meta: StoryMeta =
      typeof parameters === 'object' && parameters !== null
        ? { parameters: { design: Reflect.get(parameters, 'design') } }
        : {}

    expect(designUrls(meta)).toEqual([devUrl('14447:12889')])
  })

  it.each(['Page', 'PageHeader', 'PageBody'])(
    'T031 %s is in NODES, so A84 and A85 check it',
    name => {
      expect(NODES.find(([nodeName]) => nodeName === name)).toBeDefined()
    }
  )

  const linksDoc = readDoc('../../../docs/figma/links.md')
  const sectionOf = (from: string, to: string) =>
    linksDoc
      .slice(linksDoc.indexOf(from), linksDoc.indexOf(to))
      .split('\n')
      .filter(line => line.startsWith('| '))

  it('T032 the Templates section lists #72 Painel · Page with its set and code paths', () => {
    const rows = sectionOf('## Templates', '## Prototypes')
    const page = rows.find(line => line.startsWith('| 72 '))

    expect(linksDoc.indexOf('## Organisms')).toBeLessThan(
      linksDoc.indexOf('## Templates')
    )
    expect(page).toContain('Painel · Page')
    expect(page).toContain('node-id=13505-266&')
    expect(page).toContain('`13685:3211`')
    expect(page).toContain('`templates/Page`')
    expect(page).toContain('`organisms/PageHeader` (`13505:4430`)')
    expect(page).toContain('`organisms/PageBody` (`13630:21130`)')
  })

  it.each([
    ['## Templates', '## Prototypes', 'App · Screen templates', '14115-205'],
    ['## Organisms', '## Templates', 'Core · Charts', '14293-214']
  ])(
    'T032 %s lists %s as "sem código" for a future stage 6',
    (from, to, page, node) => {
      const row = sectionOf(from, to).find(line => line.includes(page))

      expect(row).toContain(`node-id=${node}&`)
      expect(row).toContain('sem código')
      expect(row).toContain('etapa 6')
      expect(row).toContain('`apps/app`')
    }
  )

  it('T032 the PageHeader row no longer says "_no dedicated DS page_"', () => {
    expect(linksDoc).not.toContain('_no dedicated DS page_')
    expect(
      sectionOf('## Components', '## Molecules').find(line =>
        line.startsWith('| PageHeader ')
      )
    ).toBeUndefined()
  })

  const mapping = readFigmaDoc()
  const mappingRow = (name: string) =>
    mapping.split('\n').find(line => line.startsWith(`| ${name} (`)) ?? ''

  it.each([
    [
      'Page',
      [
        'barra superior abaixo de 768, trilho no Tablet, SideMenu aberto a partir de 1024, FAB no Mobile'
      ]
    ],
    [
      'PageHeader',
      ['`_org_painel_page_header`', '`13505:4430`', '`#72`', '`h1` 30/36']
    ],
    [
      'PageBody',
      ['`13630:21130`', '`PageGrid`', '`@church/ui/organisms/PageBody`']
    ],
    ['Table', ['`priority: 2`', 'never scrolls sideways']],
    ['Drawer', ['620px on Tablet', 'whole page']],
    ['Section', ['Breakpoint Mobile drops the frame', 'search fill']]
  ] as const)('T033 the %s row describes stage 5', (name, fragments) => {
    const row = mappingRow(name)

    fragments.forEach(fragment => expect(row).toContain(fragment))
  })

  it.each(['Drawer', 'Section', 'Table'])(
    'T033 the %s row no longer waits for stage 5',
    name => {
      expect(mappingRow(name)).not.toMatch(/stage 5/)
    }
  )

  it('T033 the layout paragraph no longer waits for the Page template', () => {
    expect(mapping).not.toContain('until the Page template')
    expect(mapping).toContain(
      'Mobile below 768px or under `data-viewport="mobile"`'
    )
  })

  const notes = readDoc('../../../.tasks/lamb-notas-para-o-designer.md')
  const templateNotes = notes
    .slice(notes.indexOf('auditoria dos templates'))
    .split('\n')
    .filter(line => /^\| \d+ /.test(line))

  it('T034 the stage-5 designer notes start at item 90, in order', () => {
    const numbers = templateNotes.map(line =>
      Number(/^\| (\d+) /.exec(line)?.[1])
    )

    expect(numbers[0]).toBe(90)
    numbers.forEach((value, index) => expect(value).toBe(90 + index))
  })

  it.each([
    [
      'Doc S02 variables',
      [
        '`layout/padding/page-top`',
        '`page-x`',
        '`page-bottom`',
        '`layout/gap/header`',
        '`_deprecated/layout/padding/page-bottom`',
        '24/16/96'
      ]
    ],
    [
      'set description',
      ['set `13685:3211`', '40/40/48', '32/24/40', '24/16/32']
    ],
    ['title', ['28/36', '30/36', 'Mobile']],
    ['Mobile=True/False', ['`Mobile=True/False`', '`◆ Breakpoint`', '15/11']],
    ['96 and 12', ['96', 'gap 12', 'J1']],
    ['Tablet to Desktop', ['Tablet → Desktop', '1024', '08/12/2026']],
    ['Chips tabs', ['`◇ Chips tabs`', 'Mobile']],
    ['stat card 160', ['160', '`14101:299`', '`StatCard`', '08/12/2026']],
    ['stage 6', ['`14115:205`', '`14293:214`', 'etapa 6']],
    ['panel 768', ['`panel`', '768', 'todos os componentes']],
    ['Desktop 1024', ['Desktop', 'A partir de 1024']],
    ['rail CSS only', ['Trilho do SideMenu', 'Só por CSS']],
    ['FAB :has', ['`:has`', 'abas', 'chips']],
    ['Mobile end 24', ['Fim do Mobile sem FAB', '24']],
    ['Table priority', ['`priority: 2`', 'não rola na horizontal']],
    ['rail sub-items', ['sub-itens no trilho', '`aria-expanded`']],
    ['Modal Mobile', ['Modal `14219:381`, Mobile', 'Small']],
    ['Drawer Mobile order', ['Drawer `14118:1237`, Mobile', '‹ ›', 'posição']]
  ] as const)(
    'T034 the designer notes record the stage-5 note: %s',
    (_note, fragments) => {
      const row = templateNotes.find(line =>
        fragments.every(fragment => line.includes(fragment))
      )

      expect(row).toBeDefined()
    }
  )

  it('R204 the Section Tablet story forces tablet with the compact Filtros trigger', async () => {
    const stories = await exportsOf('organisms/Section')
    const block = storyBlock('organisms/Section', 'Tablet')

    expect(stories.Tablet).toBeDefined()
    expect(block).toContain('<div data-viewport="tablet">')
    expect(block).toMatch(
      /<Filter count=\{2\} key="filtros" variant="icon" \/>/
    )
    expect(block).not.toMatch(/<Filter [^>]*label=/)
  })

  it.each([
    [
      '109 Drawer Mobile header',
      '| 109 ',
      ['`14446:4553`', 'empilhada sob o título', '‹ › depois', '← ‹ › ⋮']
    ],
    [
      '111 Modal Mobile footer',
      '| 111 ',
      ['primário Medium em largura total no topo', 'terciário', 'Small']
    ],
    [
      '115 Section Tablet filters',
      '| 115 ',
      ['Section `14442:2683`, Tablet', 'Type=Icon', 'não muda', '09/12/2026']
    ],
    ['116 empty list', '| 116 ', ['lista vazia', 'total 0', 'paginador']]
  ] as const)(
    'R208 the designer notes record the re-audit: %s',
    (_note, start, fragments) => {
      const row = templateNotes.find(line => line.startsWith(start))

      fragments.forEach(fragment => expect(row).toContain(fragment))
    }
  )

  it('R209 note 112 says the Mobile search fills the bar; note 118 defers the people filter', () => {
    const search = templateNotes.find(line => line.startsWith('| 112 ')) ?? ''
    const people = templateNotes.find(line => line.startsWith('| 118 ')) ?? ''

    expect(search).toContain('mede a busca cheia')
    expect(search).not.toContain('não mede a busca')
    expect(people).toContain('task futura dos filtros')
  })

  it('R208 note 109 no longer says the Mobile Drawer hides the position', () => {
    const row = templateNotes.find(line => line.startsWith('| 109 ')) ?? ''

    expect(row).not.toContain('não mostra a posição')
  })
})
