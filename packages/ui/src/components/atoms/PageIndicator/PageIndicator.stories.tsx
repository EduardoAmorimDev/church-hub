import type { Meta, StoryObj } from '@storybook/nextjs'
import { PageIndicator, PageIndicatorProps } from './PageIndicator'

export default {
  title: 'atoms/PageIndicator',
  component: PageIndicator,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14287-1018'
    },
    docs: {
      description: {
        component:
          'Figma `atom_core_page_indicator`: dots for the position in a short sequence (onboarding, carousel, gallery). Combine with swipe and next buttons; the dots are not clickable.'
      }
    }
  },
  args: { color: 'accent', count: 4, current: 0 },
  argTypes: {
    count: { control: { type: 'select' }, options: [2, 3, 4, 5, 6] }
  }
} as Meta<PageIndicatorProps>

export const Default: StoryObj<PageIndicatorProps> = {}

export const Neutral: StoryObj<PageIndicatorProps> = {
  args: { color: 'neutral', current: 2 }
}

export const Inverse: StoryObj<PageIndicatorProps> = {
  args: { color: 'inverse', current: 1 },
  render: args => (
    <div className="bg-neutral-999 rounded-xl p-4">
      <PageIndicator {...args} />
    </div>
  )
}
