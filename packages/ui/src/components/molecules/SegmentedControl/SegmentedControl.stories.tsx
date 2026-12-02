import type { Meta, StoryObj } from '@storybook/nextjs'
import { SegmentedControl } from './SegmentedControl'

export default {
  title: 'molecules/SegmentedControl',
  component: SegmentedControl,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14239-205&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_core_segmented_control`: 2 to 4 equal-width options on a bg/subtle rail; the chosen one is raised. A `role="radiogroup"` with arrow keys and a roving tabindex. Fewer or more options still render as given, but the design allows 2 to 4. Accepts `control`/`name`/`rules` from react-hook-form.'
      }
    }
  },
  args: {
    'aria-label': 'Período de exemplo',
    options: [
      { label: 'Dia', value: 'dia' },
      { label: 'Semana', value: 'semana' },
      { label: 'Mês', value: 'mes' }
    ]
  },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['medium', 'large'],
      table: { defaultValue: { summary: 'medium' } }
    }
  }
} satisfies Meta<typeof SegmentedControl>

type Story = StoryObj<typeof SegmentedControl>

export const Medium: Story = {}

export const Large: Story = { args: { size: 'large' } }

export const TwoOptions: Story = {
  args: {
    options: [
      { label: 'Lista', value: 'lista' },
      { label: 'Grade', value: 'grade' }
    ]
  }
}

export const FourOptions: Story = {
  args: {
    options: [
      { label: 'A', value: 'a' },
      { label: 'B', value: 'b' },
      { label: 'C', value: 'c' },
      { label: 'D', value: 'd' }
    ]
  }
}

export const WithCount: Story = {
  args: {
    options: [
      { label: 'Abertos', value: 'abertos', count: 3 },
      { label: 'Fechados', value: 'fechados' }
    ]
  }
}
