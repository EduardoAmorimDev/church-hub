import type { Meta, StoryObj } from '@storybook/nextjs'
import { Step } from './Step'

export default {
  title: 'atoms/Step',
  component: Step,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14357-205&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `atom_core_step`: one step of the Stepper, a marker between 2px lines with the label 6px below. `state` done, current, upcoming or error; `size` medium (40px) or small (32px).'
      }
    }
  },
  args: { label: 'Etapa de exemplo', number: 2, state: 'upcoming' },
  argTypes: {
    state: {
      control: 'select',
      options: ['done', 'current', 'upcoming', 'error'],
      table: { defaultValue: { summary: 'upcoming' } }
    },
    size: {
      control: 'inline-radio',
      options: ['medium', 'small'],
      table: { defaultValue: { summary: 'medium' } }
    }
  }
} satisfies Meta<typeof Step>

type Story = StoryObj<typeof Step>

export const Done: Story = { args: { state: 'done' } }

export const Current: Story = { args: { state: 'current' } }

export const Upcoming: Story = {}

export const WithError: Story = { args: { state: 'error' } }

export const Small: Story = { args: { size: 'small', state: 'current' } }
