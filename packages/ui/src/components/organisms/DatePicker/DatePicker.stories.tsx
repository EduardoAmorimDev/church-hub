import type { Meta, StoryObj } from '@storybook/nextjs'
import { useState } from 'react'
import { DatePicker } from './DatePicker'
import type {
  DatePickerProps,
  DatePickerRangeProps,
  DatePickerSingleProps,
  DateRange,
  ISODate
} from './DatePicker.types'

const SingleDemo = (args: DatePickerSingleProps) => {
  const [value, setValue] = useState<ISODate | null>(args.value ?? null)
  return <DatePicker {...args} onChange={setValue} value={value} />
}

const RangeDemo = (args: DatePickerRangeProps) => {
  const [value, setValue] = useState<DateRange | null>(args.value ?? null)
  return <DatePicker {...args} onChange={setValue} value={value} />
}

export default {
  title: 'organisms/DatePicker',
  component: DatePicker,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14179-966&m=dev'
    },
    docs: {
      description: {
        component:
          'The Lamb DS `DatePicker`: a pt-BR month calendar (Sunday first) for one date or a range. Values are local `YYYY-MM-DD` strings (`ISODate`). Days are 44px in every viewport; a range is a draft until "Aplicar". Figma `org_core_date_picker` (`14179:966`); the Popover container is the `DateField`.'
      }
    }
  },
  argTypes: {
    min: { control: 'text' },
    max: { control: 'text' },
    initialMonth: { control: 'text' }
  }
} as Meta<DatePickerProps>

export const Single: StoryObj<DatePickerSingleProps> = {
  args: { shortcuts: ['today', 'yesterday'] },
  render: args => <SingleDemo {...args} />
}

export const Range: StoryObj<DatePickerRangeProps> = {
  args: { mode: 'range' },
  render: args => <RangeDemo {...args} />
}

export const RangeWithShortcuts: StoryObj<DatePickerRangeProps> = {
  args: { mode: 'range', shortcuts: ['today', 'yesterday'] },
  render: args => <RangeDemo {...args} />
}

export const BlockedDays: StoryObj<DatePickerSingleProps> = {
  args: {
    disabledDates: iso =>
      new Date(`${iso}T12:00`).getDay() === 0 ? 'Domingo é dia de culto' : false
  },
  render: args => <SingleDemo {...args} />
}

export const App: StoryObj<DatePickerSingleProps> = {
  decorators: [
    Story => (
      <div data-viewport="mobile">
        <Story />
      </div>
    )
  ],
  render: args => <SingleDemo {...args} />
}
