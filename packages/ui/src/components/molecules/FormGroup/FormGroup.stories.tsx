import type { Meta, StoryObj } from '@storybook/nextjs'
import { TextField } from '@church/ui/molecules/TextField'
import { FormGroup } from './FormGroup'

export default {
  title: 'molecules/FormGroup',
  component: FormGroup,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14251-1243&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_core_form_group`: an f1 title 16px above the fields, in two columns in Painel desktop and one in mobile and App. A `role="group"` named by its title.'
      }
    }
  },
  args: {
    title: 'Dados de exemplo',
    children: (
      <>
        <TextField label="Nome" placeholder="Pessoa Exemplo" />
        <TextField label="E-mail" placeholder="pessoa@exemplo.com" />
        <TextField label="Telefone" placeholder="(00) 00000-0000" />
        <TextField label="CPF" placeholder="000.000.000-00" />
      </>
    )
  }
} satisfies Meta<typeof FormGroup>

type Story = StoryObj<typeof FormGroup>

export const Desktop: Story = {
  render: args => (
    <div data-viewport="desktop">
      <FormGroup {...args} />
    </div>
  )
}

export const Mobile: Story = {
  render: args => (
    <div data-viewport="mobile">
      <FormGroup {...args} />
    </div>
  )
}

export const App: Story = {
  render: args => (
    <div data-platform="app">
      <FormGroup {...args} />
    </div>
  )
}

export const SingleField: Story = {
  args: { children: <TextField label="Nome" placeholder="Pessoa Exemplo" /> }
}
