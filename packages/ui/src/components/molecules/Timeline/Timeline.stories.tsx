import type { Meta, StoryObj } from '@storybook/nextjs'
import { Timeline, TimelineEntry } from './Timeline'

const entry = (index: number): TimelineEntry => ({
  id: `evento-${index}`,
  title: `Evento de exemplo ${index}`,
  detail: 'Detalhe de exemplo',
  meta: `há ${index} dias`
})

const entries = (count: number) =>
  Array.from({ length: count }, (_, index) => entry(index + 1))

export default {
  title: 'molecules/Timeline',
  component: Timeline,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14254-205&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_core_timeline`: an ordered list of `TimelineItem`s on one continuous rail, in the order received (newest first is the caller\'s). Above 5 items it shows the first 5 and "Ver todos (N)".'
      }
    }
  },
  args: { items: entries(3) }
} satisfies Meta<typeof Timeline>

type Story = StoryObj<typeof Timeline>

export const Default: Story = {}

export const WithCurrent: Story = {
  args: { items: [{ ...entry(1), current: true }, entry(2), entry(3)] }
}

export const FiveItems: Story = { args: { items: entries(5) } }

export const MoreThanFive: Story = { args: { items: entries(8) } }

export const Skeleton: Story = {
  args: { items: entries(3).map(item => ({ ...item, loading: true })) }
}
