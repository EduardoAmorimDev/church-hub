import type { Meta, StoryObj } from '@storybook/nextjs'
import { useState } from 'react'
import { DayPicker, DayPickerProps } from './DayPicker'

const ChosenDemo = (args: DayPickerProps) => {
  const [value, setValue] = useState<string | null>(null)
  return <DayPicker {...args} onChange={setValue} value={value} />
}

export default {
  title: 'molecules/DayPicker',
  component: DayPicker,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14243-741&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_core_day_picker`: a strip of 7 (Sunday to Saturday) or 5 (Monday to Friday) days. Today has a ring, the chosen day is filled. `header` adds the month with arrows that change the week. `events` marks days with a commitment with the `◇ Event` dot (`, com compromisso` in the day name).'
      }
    }
  },
  args: { days: 7, header: false },
  argTypes: {
    days: {
      control: 'inline-radio',
      options: [7, 5],
      table: { defaultValue: { summary: '7' } }
    }
  }
} satisfies Meta<typeof DayPicker>

type Story = StoryObj<typeof DayPicker>

export const SevenDays: Story = {}

export const FiveDays: Story = { args: { days: 5 } }

export const WithHeader: Story = { args: { header: true } }

export const WithEvents: Story = {
  args: {
    events: ['2026-11-16', '2026-11-19'],
    header: true,
    week: '2026-11-18'
  }
}

export const Chosen: Story = { render: args => <ChosenDemo {...args} /> }

export const App: Story = {
  args: { header: true },
  render: args => (
    <div data-platform="app">
      <DayPicker {...args} />
    </div>
  )
}
