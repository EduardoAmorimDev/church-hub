import type { Meta, StoryObj } from '@storybook/nextjs'
import { ActionCard, ActionCardList } from './ActionCard'

export default {
  title: 'molecules/ActionCard',
  component: ActionCard,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14291-328&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_core_action_card`: a card that is the label of its control (Checkbox medium, Radio medium or Toggle small). `ActionCardList` stacks or lines up the cards and, with `cardControl="radio"`, is a radiogroup. Accepts `control`/`name`/`rules` from react-hook-form.'
      }
    }
  },
  args: {
    control: 'checkbox',
    description: 'Descrição de exemplo do cartão',
    title: 'Opção de exemplo'
  },
  argTypes: {
    control: {
      control: 'select',
      options: ['checkbox', 'radio', 'toggle'],
      table: { defaultValue: { summary: 'checkbox' } }
    },
    iconName: { control: 'text' }
  }
} satisfies Meta<typeof ActionCard>

type Story = StoryObj<typeof ActionCard>

export const Checkbox: Story = {}

export const Radio: Story = { args: { control: 'radio' } }

export const Toggle: Story = { args: { control: 'toggle' } }

export const Selected: Story = { args: { defaultChecked: true } }

export const Disabled: Story = { args: { disabled: true } }

export const DisabledSelected: Story = {
  args: { checked: true, disabled: true }
}

export const WithIcon: Story = { args: { iconName: 'notifications' } }

export const WithoutDescription: Story = { args: { description: undefined } }

export const ListVertical: Story = {
  render: () => (
    <ActionCardList aria-label="Lista de exemplo" defaultValue={['a']}>
      <ActionCard description="Descrição A" title="Opção A" value="a" />
      <ActionCard description="Descrição B" title="Opção B" value="b" />
      <ActionCard description="Descrição C" title="Opção C" value="c" />
    </ActionCardList>
  )
}

export const ListHorizontalRadio: Story = {
  render: () => (
    <ActionCardList
      aria-label="Plano de exemplo"
      cardControl="radio"
      defaultValue="mensal"
      direction="horizontal"
    >
      <ActionCard description="Cobrança mensal" title="Mensal" value="mensal" />
      <ActionCard description="Cobrança anual" title="Anual" value="anual" />
    </ActionCardList>
  )
}

export const ListToggle: Story = {
  render: () => (
    <ActionCardList aria-label="Avisos de exemplo" cardControl="toggle">
      <ActionCard iconName="mail" title="Avisos por e-mail" value="email" />
      <ActionCard iconName="sms" title="Avisos por SMS" value="sms" />
    </ActionCardList>
  )
}
