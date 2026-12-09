import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs'
import { Button } from '@church/ui/atoms/Button'
import { Icon } from '@church/ui/atoms/Icon'
import { IconButton } from '@church/ui/atoms/IconButton'
import { TextField } from '@church/ui/molecules/TextField'
import { Drawer } from './Drawer'
import { DrawerProps } from './Drawer.types'

// invariant: synthetic data only (constitution, Principle V).
const Render = (args: DrawerProps) => {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  if (args.mode === 'inline')
    return (
      <div className="flex h-160 gap-6">
        <p className="flex-1">Lista de pessoas</p>
        <Drawer {...args} open />
      </div>
    )
  return (
    <>
      <Button onClick={() => setOpen(true)}>Abrir detalhes</Button>
      <Drawer {...args} onClose={close} open={open} />
    </>
  )
}

export default {
  title: 'organisms/Drawer',
  component: Drawer,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14118-1237&m=dev'
    },
    docs: {
      description: {
        component:
          'The Lamb DS `Drawer` (`org_painel_drawer`, `14118:1237`): a side panel to view and edit a record without leaving the list, 1000px wide and never wider than the screen minus 320px from 1024px, 620px on Tablet (768 to 1023), 12px from the top, right and bottom; below 768px the modal is the whole page, with ← (`onBack`, else `onClose`) instead of ✕. `mode="modal"` (default) is a dialog with scrim, focus trap and Esc; `mode="inline"` sits in the layout for split views. `navigation` adds ‹ › and the position; the footer is only for a decision or a form.'
      }
    },
    layout: 'padded'
  },
  render: Render,
  args: {
    children: (
      <>
        <TextField label="Nome" />
        <TextField label="Telefone" />
      </>
    ),
    description: 'Membro desde 2020',
    divider: true,
    headerActions: (
      <IconButton aria-label="Editar" size="small" variant="transparent">
        <Icon name="edit" />
      </IconButton>
    ),
    mode: 'modal',
    title: 'Pessoa Exemplo'
  },
  argTypes: {
    mode: {
      control: 'select',
      options: ['modal', 'inline'],
      table: { defaultValue: { summary: 'modal' } }
    },
    divider: { table: { defaultValue: { summary: 'true' } } },
    open: { control: false },
    children: { control: false },
    footer: { control: false },
    headerActions: { control: false }
  }
} as Meta<DrawerProps>

export const Modal: StoryObj<DrawerProps> = {}

export const Inline: StoryObj<DrawerProps> = {
  args: { mode: 'inline' }
}

export const WithBack: StoryObj<DrawerProps> = {
  args: { headerActions: undefined, onBack: () => undefined }
}

// invariant: Figma use case `14301:5122`, "Drawer do membro" (‹ ›, Editar, ⋮).
export const MemberRecord: StoryObj<DrawerProps> = {
  args: {
    headerActions: (
      <>
        <Button color="neutral" size="small" variant="ghost">
          Editar
        </Button>
        <IconButton
          aria-label="Mais ações"
          color="neutral"
          size="small"
          variant="ghost"
        >
          <Icon name="more_vert" />
        </IconButton>
      </>
    ),
    navigation: {
      onNext: () => undefined,
      onPrevious: () => undefined,
      position: '3 de 120'
    }
  }
}

// invariant: the request wrapper `14144:1260` is the Figma footer with actions.
export const WithFooter: StoryObj<DrawerProps> = {
  args: {
    footer: (
      <>
        <Button color="neutral" size="small" variant="ghost">
          Recusar
        </Button>
        <Button color="neutral" size="small">
          Aprovar
        </Button>
      </>
    )
  }
}

// invariant: Figma use case `14447:12889`, "Detalhe no mobile": the page-wide
// drawer with ←, ‹ › and ⋮, forced to the Mobile frame.
export const MobileDetail: StoryObj<DrawerProps> = {
  args: {
    headerActions: (
      <IconButton
        aria-label="Mais ações"
        color="neutral"
        size="small"
        variant="transparent"
      >
        <Icon name="more_vert" />
      </IconButton>
    ),
    navigation: {
      onNext: () => undefined,
      onPrevious: () => undefined,
      position: '3 de 120'
    }
  },
  decorators: [
    Story => (
      <div data-viewport="mobile">
        <Story />
      </div>
    )
  ],
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14447-12889&m=dev'
    }
  }
}
