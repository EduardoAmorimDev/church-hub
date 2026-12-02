import type { Meta, StoryObj } from '@storybook/nextjs'
import { PasswordStrength } from './PasswordStrength'

export default {
  title: 'molecules/PasswordStrength',
  component: PasswordStrength,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14250-753&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_core_password_strength`: three segments and the level text, announced when it changes. The level comes from the caller; the colour follows the text and never replaces it.'
      }
    }
  },
  decorators: [
    Story => (
      <div className="w-80">
        <Story />
      </div>
    )
  ],
  argTypes: {
    level: {
      control: 'inline-radio',
      options: ['empty', 'weak', 'medium', 'strong'],
      table: { defaultValue: { summary: 'empty' } }
    }
  }
} satisfies Meta<typeof PasswordStrength>

type Story = StoryObj<typeof PasswordStrength>

export const Empty: Story = {}

export const Weak: Story = { args: { level: 'weak' } }

export const Medium: Story = { args: { level: 'medium' } }

export const Strong: Story = { args: { level: 'strong' } }
