import type { Meta, StoryObj } from '@storybook/nextjs'
import { KeyValue, KeyValueList } from './KeyValue'

export default {
  title: 'molecules/KeyValue',
  component: KeyValue,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14285-1166&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_core_key_value`: a `<dt>`/`<dd>` pair. `density` Compact (default) or Default (12/0 padding, p1, divider), `layout` horizontal or vertical. `KeyValueList` is the `<dl>`; its last pair has no divider. The value takes any node, such as a `ValueAction`.'
      }
    }
  },
  args: { label: 'Rótulo de exemplo', value: 'Valor de exemplo' },
  argTypes: {
    density: {
      control: 'inline-radio',
      options: ['compact', 'default'],
      table: { defaultValue: { summary: 'compact' } }
    },
    layout: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
      table: { defaultValue: { summary: 'horizontal' } }
    },
    iconName: { control: 'text' }
  }
} satisfies Meta<typeof KeyValue>

type Story = StoryObj<typeof KeyValue>

export const CompactHorizontal: Story = {}

export const CompactVertical: Story = { args: { layout: 'vertical' } }

export const DefaultHorizontal: Story = { args: { density: 'default' } }

export const DefaultVertical: Story = {
  args: { density: 'default', layout: 'vertical' }
}

export const WithIcon: Story = { args: { iconName: 'event' } }

export const Skeleton: Story = { args: { loading: true } }

export const List: Story = {
  render: () => (
    <KeyValueList>
      <KeyValue density="default" label="Nome" value="Pessoa Exemplo" />
      <KeyValue density="default" label="CPF" value="000.000.000-00" />
      <KeyValue density="default" label="E-mail" value="pessoa@exemplo.com" />
    </KeyValueList>
  )
}
