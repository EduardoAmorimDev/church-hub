import type { Meta, StoryObj } from '@storybook/nextjs'
import { BulkActionBar, BulkBarAction } from './BulkActionBar'

const noop = () => undefined

const ACTIONS: BulkBarAction[] = [
  { label: 'Arquivar', iconName: 'archive', onClick: noop },
  { label: 'Exportar', iconName: 'download', onClick: noop },
  { label: 'Excluir', iconName: 'delete', color: 'destructive', onClick: noop }
]

export default {
  title: 'molecules/BulkActionBar',
  component: BulkActionBar,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14247-205&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_painel_bulk_action_bar`: the count, up to 4 `BulkAction`s (3 on the bar, the rest under "Mais") with destructive ones last, and "Limpar seleção". `size` medium is Desktop, small is Mobile (full width). With `count` 0 it renders nothing.'
      }
    }
  },
  args: {
    actions: ACTIONS,
    count: 3,
    label: '3 selecionados',
    onClear: noop
  }
} satisfies Meta<typeof BulkActionBar>

type Story = StoryObj<typeof BulkActionBar>

export const Desktop: Story = {}

export const Mobile: Story = { args: { size: 'small' } }

export const WithMore: Story = {
  args: {
    actions: [
      ...ACTIONS,
      { label: 'Mover', iconName: 'drive_file_move', onClick: noop }
    ]
  }
}

export const WithoutSelection: Story = { args: { count: 0, label: '' } }
