import type { Meta, StoryObj } from '@storybook/nextjs'
import { Icon } from '../Icon'
import { FloatingButton, FloatingButtonProps } from './FloatingButton'

export default {
  title: 'atoms/FloatingButton',
  component: FloatingButton,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14238-2541'
    },
    docs: {
      description: {
        component:
          'Figma `atom_core_fab`: the one main action of a scrolling screen on mobile. Fixed 16px from the right and 24px from the bottom; hidden from the 960px Painel up. Extended is the Painel mobile default, Icon only the App default.'
      }
    },
    viewport: { defaultViewport: 'mobile1' }
  },
  args: { icon: <Icon name="add" />, label: 'Adicionar' }
} as Meta<FloatingButtonProps>

export const IconOnly: StoryObj<FloatingButtonProps> = {}

export const Extended: StoryObj<FloatingButtonProps> = {
  args: { extended: true }
}

export const Disabled: StoryObj<FloatingButtonProps> = {
  args: { disabled: true, extended: true }
}
