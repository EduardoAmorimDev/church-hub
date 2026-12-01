import type { Meta, StoryObj } from '@storybook/nextjs'
import { Filter, FilterProps } from './Filter'

export default {
  title: 'atoms/Filter',
  component: Filter,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14421-205'
    },
    docs: {
      description: {
        component:
          'Figma `atom_core_filter`: the filter trigger of list bars. Up to 3 filters shown as `label`; with more, the 2 main ones as `label` and the rest in the `icon` button. Below 768px only `iconOnly`, beside the search.'
      }
    }
  },
  args: { label: 'Status:', value: 'Todos', variant: 'label' }
} as Meta<FilterProps>

export const Label: StoryObj<FilterProps> = {}

export const LabelOpen: StoryObj<FilterProps> = {
  args: { open: true, value: 'Ativo +1' }
}

export const Icon: StoryObj<FilterProps> = {
  args: { count: 1, variant: 'icon' }
}

export const IconOnly: StoryObj<FilterProps> = {
  args: { count: 2, variant: 'iconOnly' }
}

export const Disabled: StoryObj<FilterProps> = {
  args: { disabled: true }
}
