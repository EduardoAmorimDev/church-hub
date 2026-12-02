import type { Meta, StoryObj } from '@storybook/nextjs'
import { Stepper } from './Stepper'

export default {
  title: 'molecules/Stepper',
  component: Stepper,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14357-205&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_core_stepper`: the summary "Etapa n de total · rótulo" above an ordered list of 2 to 6 `Step`s. Steps before `current` are done, after it upcoming, and `errorSteps` are in error. `current` outside the range is clamped.'
      }
    }
  },
  args: {
    current: 2,
    steps: ['Etapa A', 'Etapa B', 'Etapa C', 'Etapa D']
  }
} satisfies Meta<typeof Stepper>

type Story = StoryObj<typeof Stepper>

export const Default: Story = {}

export const Small: Story = { args: { size: 'small' } }

export const WithErrorStep: Story = { args: { current: 3, errorSteps: [2] } }

export const WithoutSummary: Story = { args: { summary: false } }

export const TwoSteps: Story = {
  args: { current: 1, steps: ['Etapa A', 'Etapa B'] }
}

export const SixSteps: Story = {
  args: {
    current: 4,
    steps: ['Etapa A', 'Etapa B', 'Etapa C', 'Etapa D', 'Etapa E', 'Etapa F']
  }
}
