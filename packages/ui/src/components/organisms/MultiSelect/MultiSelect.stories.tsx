import type { Meta, StoryObj } from '@storybook/nextjs'
import { MultiSelect } from './MultiSelect'

const OPTIONS = [
  { label: 'Status A', value: 'a' },
  { label: 'Status B', value: 'b' },
  { label: 'Status C', value: 'c' }
]

const MANY = Array.from({ length: 12 }, (_, index) => ({
  label: `Opção de exemplo ${index + 1}`,
  value: String(index + 1)
}))

export default {
  title: 'organisms/MultiSelect',
  component: MultiSelect,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14248-1255&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_core_multi_select`: a ghost trigger ("Status (2)") with a popover of Checkbox rows; "Limpar" only with a choice; chosen options come first on reopen; a search above 10 options. `variant="list"` embeds the options (inside a modal). In the App the options open in a BottomSheet and apply on "Ver resultados". Organism in code because it opens `organisms/BottomSheet`.'
      }
    }
  },
  args: { label: 'Status', options: OPTIONS }
} satisfies Meta<typeof MultiSelect>

type Story = StoryObj<typeof MultiSelect>

export const Empty: Story = {}

export const Active: Story = { args: { defaultValue: ['a', 'c'] } }

export const List: Story = { args: { variant: 'list', defaultValue: ['b'] } }

export const WithSearch: Story = { args: { options: MANY } }

export const App: Story = {
  render: args => (
    <div data-platform="app" data-viewport="mobile">
      <MultiSelect {...args} />
    </div>
  )
}
