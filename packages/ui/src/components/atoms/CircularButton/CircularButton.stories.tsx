import type { Meta, StoryObj } from '@storybook/nextjs'
import { Icon } from '../Icon'
import { CircularButton, CircularButtonProps } from './CircularButton'

export default {
  title: 'atoms/CircularButton',
  component: CircularButton,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14291-723'
    },
    docs: {
      description: {
        component:
          'Figma `atom_core_circular_button`: 2 to 4 quick actions of the same weight on one object. Ghost (Secondary) for lookups, filled (Primary) for the one highlight, destructive always last.'
      }
    }
  },
  args: { icon: <Icon name="add" />, label: 'Rótulo', variant: 'filled' }
} as Meta<CircularButtonProps>

export const Default: StoryObj<CircularButtonProps> = {}

export const PersonActions: StoryObj<CircularButtonProps> = {
  render: () => (
    <div className="flex gap-2">
      <CircularButton
        icon={<Icon name="call" />}
        label="Ligar"
        variant="ghost"
      />
      <CircularButton
        icon={<Icon name="chat" />}
        label="WhatsApp"
        variant="ghost"
      />
      <CircularButton
        icon={<Icon name="mail" />}
        label="E-mail"
        variant="ghost"
      />
      <CircularButton
        color="destructive"
        icon={<Icon name="delete" />}
        label="Remover"
        variant="ghost"
      />
    </div>
  )
}

export const Disabled: StoryObj<CircularButtonProps> = {
  args: { disabled: true }
}
