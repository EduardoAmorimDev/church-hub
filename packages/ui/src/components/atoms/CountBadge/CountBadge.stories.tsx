import type { Meta, StoryObj } from '@storybook/nextjs'
import { CountBadge, CountBadgeProps } from './CountBadge'

export default {
  title: 'atoms/CountBadge',
  component: CountBadge,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14165-205'
    },
    docs: {
      description: {
        component:
          'Figma `atom_core_count_badge`: a round counter beside a label (tab, menu item, segmented control). Up to 99, then 99+; it disappears at zero.'
      }
    }
  },
  args: {
    count: 12,
    max: 99
  },
  argTypes: {
    count: { control: 'number', description: 'The number to show' },
    max: {
      control: 'number',
      description: 'Above it the badge shows `max+`',
      table: { defaultValue: { summary: '99' } }
    },
    label: {
      control: 'text',
      description: 'Replaces the default "N novos" read by assistive technology'
    }
  }
} as Meta<CountBadgeProps>

export const Default: StoryObj<CountBadgeProps> = {}

export const OverMax: StoryObj<CountBadgeProps> = {
  args: { count: 150 }
}
