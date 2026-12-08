import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs'
import { Button } from '@church/ui/atoms/Button'
import { TextField } from '@church/ui/molecules/TextField'
import { Dialog } from './Dialog'
import { DialogProps } from './Dialog.types'

// invariant: synthetic data only (constitution, Principle V).
const Render = (args: DialogProps) => {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Abrir diálogo</Button>
      <Dialog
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

export default {
  title: 'organisms/Dialog',
  component: Dialog,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14178-662&m=dev'
    },
    docs: {
      description: {
        component:
          'The Lamb DS `Dialog`: a centred modal to confirm an action, fill a short form or show a blocking notice. Focus is trapped, Esc and the scrim ask to close, focus returns to the trigger. Below 960px the actions stack full width, primary last; it never turns into a bottom sheet. Figma `org_core_dialog` (`14178:662`): Status Neutral, Danger (`destructive`), Positive, Warning (`attention`) and Info; Positive and Info take a single action. `iconName` swaps the status glyph (`⇄ Icon`); without `color` there is no icon.'
      }
    }
  },
  render: Render,
  args: {
    color: 'destructive',
    description:
      'Ela sai das listas de presença e dos relatórios. Você pode reativar depois em Pessoas.',
    dismissible: true,
    loading: false,
    open: false,
    primaryAction: { label: 'Inativar membro' },
    secondaryAction: { label: 'Cancelar' },
    size: 'small',
    title: 'Inativar Pessoa Exemplo?'
  },
  argTypes: {
    color: {
      control: 'select',
      options: [
        undefined,
        'neutral',
        'destructive',
        'positive',
        'attention',
        'info'
      ]
    },
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
      table: { defaultValue: { summary: 'small' } }
    },
    dismissible: { table: { defaultValue: { summary: 'true' } } },
    loading: { table: { defaultValue: { summary: 'false' } } },
    open: { control: false },
    footer: { control: false },
    children: { control: false }
  }
} as Meta<DialogProps>

// invariant: Figma use case `14301:1757`, "Confirmar exclusão" (Danger, Small).
export const Confirmation: StoryObj<DialogProps> = {}

export const Form: StoryObj<DialogProps> = {
  args: {
    children: (
      <>
        <TextField label="Nome" />
        <TextField label="Telefone" />
      </>
    ),
    color: undefined,
    description: undefined,
    primaryAction: { label: 'Adicionar' },
    size: 'medium',
    title: 'Adicionar visitante'
  }
}

export const Loading: StoryObj<DialogProps> = {
  args: { loading: true }
}

export const Informative: StoryObj<DialogProps> = {
  args: {
    color: 'positive',
    description: 'O relatório da semana foi enviado aos líderes.',
    primaryAction: { label: 'Entendi' },
    secondaryAction: undefined,
    title: 'Relatório enviado'
  }
}

export const Neutral: StoryObj<DialogProps> = {
  args: {
    color: 'info',
    description: 'As alterações feitas nesta tela serão perdidas.',
    primaryAction: { label: 'Sair sem salvar' },
    title: 'Sair sem salvar?'
  }
}

export const Attention: StoryObj<DialogProps> = {
  args: {
    color: 'attention',
    description: 'O Grupo Exemplo ficará sem líder até você escolher outro.',
    primaryAction: { label: 'Remover líder' },
    title: 'Remover o líder do grupo?'
  }
}

export const Info: StoryObj<DialogProps> = {
  args: {
    color: 'neutral',
    description: 'A importação continua em segundo plano.',
    primaryAction: { label: 'Entendi' },
    secondaryAction: undefined,
    title: 'Importação iniciada'
  }
}

export const Medium: StoryObj<DialogProps> = {
  args: { size: 'medium' }
}

export const Large: StoryObj<DialogProps> = {
  args: { size: 'large' }
}

// invariant: Figma `⇄ Icon` (14178:662): the glyph changes, the status stays.
export const CustomIcon: StoryObj<DialogProps> = {
  args: {
    color: 'positive',
    description: 'O culto de domingo foi adicionado à agenda.',
    iconName: 'event',
    primaryAction: { label: 'Entendi' },
    secondaryAction: undefined,
    title: 'Evento criado'
  }
}
