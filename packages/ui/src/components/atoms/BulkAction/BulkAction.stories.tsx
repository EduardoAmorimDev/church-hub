import type { Meta, StoryObj } from '@storybook/nextjs'
import { BulkAction } from './BulkAction'

export default {
  title: 'atoms/BulkAction',
  component: BulkAction,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14247-205&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `atom_painel_bulk_action`: one action of the BulkActionBar, in text/inverse on the dark bar. `color="destructive"` is Figma Danger; an icon-only action needs `aria-label`; `chevron` marks the "Mais" menu.'
      }
    }
  },
  decorators: [
    Story => (
      <div className="bg-neutral-999 inline-flex rounded-2xl p-2">
        <Story />
      </div>
    )
  ],
  args: { label: 'Arquivar', iconName: 'archive' }
} satisfies Meta<typeof BulkAction>

type Story = StoryObj<typeof BulkAction>

export const Neutral: Story = {}

export const Destructive: Story = {
  args: { color: 'destructive', iconName: 'delete', label: 'Excluir' }
}

export const Disabled: Story = { args: { disabled: true } }

export const IconOnly: Story = {
  args: { 'aria-label': 'Limpar seleção', iconName: 'close', label: undefined }
}

export const WithChevron: Story = {
  args: { chevron: true, iconName: undefined, label: 'Mais' }
}
