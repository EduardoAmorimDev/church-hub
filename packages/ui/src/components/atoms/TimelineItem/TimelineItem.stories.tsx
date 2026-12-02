import type { Meta, StoryObj } from '@storybook/nextjs'
import { Badge } from '../Badge'
import { TimelineItem } from './TimelineItem'

export default {
  title: 'atoms/TimelineItem',
  component: TimelineItem,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14254-205&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `atom_core_timeline_item`: one event of the Timeline, a 12px node on a 2px rail and the title, detail and meta. `current` fills the node; with `href` or `onClick` the item is a link or button with hover and focus.'
      }
    }
  },
  args: {
    title: 'Evento de exemplo',
    detail: 'Detalhe de exemplo',
    meta: 'há 2 dias'
  }
} satisfies Meta<typeof TimelineItem>

type Story = StoryObj<typeof TimelineItem>

export const Default: Story = {}

export const Current: Story = { args: { current: true } }

export const WithBadge: Story = { args: { badge: <Badge>Novo</Badge> } }

export const AsLink: Story = { args: { href: '#evento' } }

export const Skeleton: Story = { args: { loading: true } }
