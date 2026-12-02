import type { Meta, StoryObj } from '@storybook/nextjs'
import { WeekNavigator } from './WeekNavigator'

export default {
  title: 'molecules/WeekNavigator',
  component: WeekNavigator,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14243-205&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_painel_week_navigator`: previous and next week around a fixed 184px label, read aloud when it changes. In the current week the next arrow is disabled; a past week adds "Esta semana".'
      }
    }
  },
  args: { label: 'Semana de 28/09 a 04/10' }
} satisfies Meta<typeof WeekNavigator>

type Story = StoryObj<typeof WeekNavigator>

export const Current: Story = {}

export const Past: Story = {
  args: { current: false, label: 'Semana de 21/09 a 27/09' }
}
