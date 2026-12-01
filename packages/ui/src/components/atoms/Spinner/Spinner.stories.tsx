import type { Meta, StoryObj } from '@storybook/nextjs'
import { Spinner, SpinnerProps } from './Spinner'

export default {
  title: 'atoms/Spinner',
  component: Spinner,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14165-207'
    },
    docs: {
      description: {
        component:
          'The Lamb DS `Spinner`. It has no Figma node: the Lamb artifact created it for Dialog and Toggle. It follows the surrounding font size and colour.'
      }
    }
  },
  args: {
    label: undefined
  },
  argTypes: {
    label: {
      control: 'text',
      description:
        'Accessible name; set only when nothing else announces the pending state'
    }
  }
} as Meta<SpinnerProps>

export const Default: StoryObj<SpinnerProps> = {
  render: args => (
    <span className="text-size-300 text-primary">
      <Spinner {...args} />
    </span>
  )
}

export const WithLabel: StoryObj<SpinnerProps> = {
  args: { label: 'Salvando…' },
  render: args => (
    <span className="text-size-75 text-secondary inline-flex items-center gap-2">
      <Spinner {...args} />
      Salvando…
    </span>
  )
}

export const SizesAndColors: StoryObj<SpinnerProps> = {
  render: () => (
    <div className="flex items-center gap-4">
      <Spinner size="small" />
      <Spinner color="accent" size="medium" />
      <span className="bg-action-primary rounded-lg p-2">
        <Spinner color="inverse" size="large" />
      </span>
    </div>
  )
}
