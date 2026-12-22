import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs'
import { Button } from '@church/ui/atoms/Button'
import { Tabs } from '@church/ui/molecules/Tabs'
import { TextField } from '@church/ui/molecules/TextField'
import { Modal } from './Modal'
import { ModalProps } from './Modal.types'

// invariant: synthetic data only (constitution, Principle V).
const Render = (args: ModalProps) => {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Abrir modal</Button>
      <Modal
        {...args}
        onClose={close}
        open={open}
        primaryAction={
          args.primaryAction && { ...args.primaryAction, onClick: close }
        }
        secondaryAction={
          args.secondaryAction && { ...args.secondaryAction, onClick: close }
        }
      />
    </>
  )
}

const TabsRow = () => {
  const [value, setValue] = useState('dados')
  return (
    <Tabs
      items={[
        { label: 'Dados', panelId: 'modal-dados', value: 'dados' },
        { label: 'Endereço', panelId: 'modal-endereco', value: 'endereco' }
      ]}
      label="Seções do formulário"
      onChange={setValue}
      value={value}
    />
  )
}

const form = (
  <>
    <TextField label="Nome" placeholder="Pessoa Exemplo" />
    <TextField label="Telefone" placeholder="(00) 00000-0000" />
  </>
)

export default {
  title: 'organisms/Modal',
  component: Modal,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14219-381&m=dev'
    },
    docs: {
      description: {
        component:
          'The Lamb DS `Modal` (`org_core_modal`): a container over the page for free content and short forms, with header, optional tabs, a scrolling body and up to three actions. Messages and confirmations use the `Dialog`. Esc, Fechar and the scrim ask to close; focus returns to the trigger.'
      }
    }
  },
  render: Render,
  args: {
    children: form,
    description: 'Os dados ficam visíveis para a liderança do grupo.',
    dividers: false,
    open: false,
    primaryAction: { label: 'Salvar' },
    secondaryAction: { label: 'Cancelar' },
    size: 'medium',
    title: 'Editar Grupo Exemplo'
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['medium', 'large', 'xLarge', 'fullScreen'],
      table: { defaultValue: { summary: 'medium' } }
    },
    dividers: { table: { defaultValue: { summary: 'false' } } },
    open: { control: false },
    tabs: { control: false },
    footer: { control: false },
    children: { control: false }
  }
} as Meta<ModalProps>

// invariant: Figma use case `14301:3414`, "Formulário curto" (Medium).
export const Medium: StoryObj<ModalProps> = {}

export const Large: StoryObj<ModalProps> = { args: { size: 'large' } }

export const ExtraLarge: StoryObj<ModalProps> = { args: { size: 'xLarge' } }

export const FullScreen: StoryObj<ModalProps> = {
  args: { size: 'fullScreen' }
}

export const WithTabsAndDividers: StoryObj<ModalProps> = {
  args: { dividers: true, tabs: <TabsRow /> }
}

export const AccentAction: StoryObj<ModalProps> = {
  args: { primaryAction: { color: 'accent', label: 'Desativar acesso' } }
}

export const ThreeActions: StoryObj<ModalProps> = {
  args: { tertiaryAction: { label: 'Limpar' } }
}

export const Mobile: StoryObj<ModalProps> = {
  decorators: [
    Story => (
      <div data-viewport="mobile">
        <Story />
      </div>
    )
  ]
}
