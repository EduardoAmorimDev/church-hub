import type { Meta, StoryObj } from '@storybook/nextjs'
import { HelperText, HelperTextProps } from './HelperText'

const meta: Meta<HelperTextProps> = {
  title: 'atoms/HelperText',
  component: HelperText,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=47-339&m=dev'
    },
    docs: { description: { component: 'The Lamb field helper text' } }
  },
  args: { children: 'Texto de apoio fictício', state: 'default' },
  argTypes: {
    state: {
      control: 'inline-radio',
      options: ['default', 'error', 'success']
    }
  }
}
export default meta

export const Default: StoryObj<HelperTextProps> = {}
export const Error: StoryObj<HelperTextProps> = {
  args: { children: 'Mensagem de erro fictícia', state: 'error' }
}
export const Success: StoryObj<HelperTextProps> = {
  args: { children: 'Mensagem de sucesso fictícia', state: 'success' }
}
