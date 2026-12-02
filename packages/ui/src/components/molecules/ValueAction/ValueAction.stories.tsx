import type { Meta, StoryObj } from '@storybook/nextjs'
import { ValueAction } from './ValueAction'

export default {
  title: 'molecules/ValueAction',
  component: ValueAction,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14250-205&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_core_value_action`: a value with show/hide and copy buttons. A masked value starts hidden; "Copiado" shows the green check for 2 s, and the caller raises the toast from `onCopy`.'
      }
    }
  },
  args: {
    label: 'CPF',
    value: '000.000.000-00',
    maskedValue: '•••.•••.•••-••'
  }
} satisfies Meta<typeof ValueAction>

type Story = StoryObj<typeof ValueAction>

export const Masked: Story = {}

export const CopyOnly: Story = { args: { mask: false } }

export const MaskOnly: Story = { args: { copy: false } }

export const ValueOnly: Story = { args: { copy: false, mask: false } }

export const Skeleton: Story = { args: { loading: true } }
