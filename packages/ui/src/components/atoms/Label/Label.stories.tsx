import type { Meta, StoryObj } from '@storybook/nextjs'
import { Label, LabelProps } from './Label'

const meta: Meta<LabelProps> = {
  title: 'atoms/Label',
  component: Label,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=47-339&m=dev'
    },
    docs: { description: { component: 'The Lamb field label' } }
  },
  args: { children: 'Nome fictício', optional: false, size: 'medium' },
  argTypes: {
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    state: {
      control: 'inline-radio',
      options: ['default', 'error', 'success', 'disabled']
    }
  }
}
export default meta

export const Default: StoryObj<LabelProps> = {}
export const Small: StoryObj<LabelProps> = { args: { size: 'small' } }
export const Large: StoryObj<LabelProps> = { args: { size: 'large' } }
export const Optional: StoryObj<LabelProps> = { args: { optional: true } }
export const WithTooltip: StoryObj<LabelProps> = {
  args: { optional: true, tooltip: 'Ajuda fictícia' }
}
export const Error: StoryObj<LabelProps> = { args: { state: 'error' } }
export const Success: StoryObj<LabelProps> = { args: { state: 'success' } }
export const Disabled: StoryObj<LabelProps> = {
  args: { optional: true, state: 'disabled', tooltip: 'Ajuda fictícia' }
}
