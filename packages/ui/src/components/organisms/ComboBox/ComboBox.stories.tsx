import type { Meta, StoryObj } from '@storybook/nextjs'
import { ComboBox } from './ComboBox'

const OPTIONS = [
  { label: 'Grupo Exemplo A', value: 'a' },
  { label: 'Grupo Exemplo B', value: 'b' },
  { label: 'Ação de Exemplo', value: 'c' },
  { label: 'Ministério Exemplo', value: 'd' },
  { label: 'Equipe Exemplo', value: 'e' }
]

export default {
  title: 'organisms/ComboBox',
  component: ComboBox,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14253-205&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_core_combobox`: multiple choice with search; the chosen items become chips in choice order. Enter marks or unmarks, Backspace on an empty search removes the last chip, Esc closes. In the App the list opens in a BottomSheet. Organism in code because it opens `organisms/BottomSheet`.'
      }
    }
  },
  args: { label: 'Grupos', options: OPTIONS }
} satisfies Meta<typeof ComboBox>

type Story = StoryObj<typeof ComboBox>

export const Empty: Story = {}

export const Filled: Story = { args: { defaultValue: ['a', 'c'] } }

export const Open: Story = {
  args: { defaultValue: ['a'] },
  play: async ({ canvasElement }) => {
    canvasElement.querySelector<HTMLElement>('[role=combobox]')?.click()
  }
}

export const Disabled: Story = { args: { defaultValue: ['a'], disabled: true } }

export const Skeleton: Story = { args: { loading: true } }

export const WithError: Story = {
  args: { helperText: 'Escolha ao menos um grupo.', state: 'error' }
}

export const App: Story = {
  render: args => (
    <div data-platform="app" data-viewport="mobile">
      <ComboBox {...args} />
    </div>
  )
}
