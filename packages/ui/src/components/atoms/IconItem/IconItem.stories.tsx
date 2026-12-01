import type { Meta, StoryObj } from '@storybook/nextjs'
import { Icon } from '../Icon'
import { IconItem, IconItemProps } from './IconItem'

export default {
  title: 'atoms/IconItem',
  component: IconItem,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14287-1015'
    },
    docs: {
      description: {
        component:
          'Figma `atom_core_icon_item`: a 16px icon with a short label, for side-by-side facts without a field label. Up to 3 in a row, in the order when, where, how many.'
      }
    }
  },
  args: {
    icon: <Icon name="schedule" />,
    children: 'Terça, 19h30'
  }
} as Meta<IconItemProps>

export const Default: StoryObj<IconItemProps> = {}

export const NextMeeting: StoryObj<IconItemProps> = {
  render: () => (
    <span className="inline-flex flex-wrap gap-4">
      <IconItem icon={<Icon name="schedule" />}>Terça, 19h30</IconItem>
      <IconItem icon={<Icon name="location_on" />}>Centro</IconItem>
      <IconItem icon={<Icon name="group" />}>14 pessoas</IconItem>
    </span>
  )
}
