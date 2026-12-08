import type { Meta, StoryObj } from '@storybook/nextjs'
import { TableCard, TableCardProps } from '.'

// invariant: synthetic data only (constitution, Principle V).
export default {
  title: 'molecules/TableCard',
  component: TableCard,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14436-715&m=dev'
    },
    docs: {
      description: {
        component:
          'The Lamb DS `TableCard` (`mol_painel_table_card`): the table row on mobile. Identity, status and up to 3 label/value pairs, one contextual action and a kebab. In selection mode a checkbox takes the avatar place and the kebab hides. It lives inside the `TableCardList`.'
      }
    }
  },
  decorators: [
    Story => (
      <div className="max-w-90">
        <Story />
      </div>
    )
  ],
  args: {
    avatar: { alt: 'Pessoa Exemplo', src: '' },
    badge: { children: 'Visitante' },
    menuItems: [
      { iconName: 'edit', label: 'Editar' },
      { color: 'destructive', iconName: 'delete', label: 'Arquivar' }
    ],
    onClick: () => undefined,
    pairs: [
      { label: 'Telefone', value: '(00) 00000-0000' },
      { label: 'Grupo', value: 'Grupo Exemplo' },
      { label: 'Primeira visita', value: '01/01/2000' }
    ],
    subtitle: 'Visitante desde 01/01/2000',
    title: 'Pessoa Exemplo'
  }
} as Meta<TableCardProps>

export const Default: StoryObj<TableCardProps> = {}

// invariant: Figma use case `14438:13861`, a late group with "Cobrar líder".
export const WithAction: StoryObj<TableCardProps> = {
  args: {
    action: { label: 'Cobrar líder', onClick: () => undefined },
    avatar: undefined,
    badge: { children: 'Atrasado' },
    subtitle: 'Líder: Pessoa Exemplo',
    title: 'Grupo Exemplo'
  }
}

export const Selection: StoryObj<TableCardProps> = {
  args: { selectable: true }
}

export const Loading: StoryObj<TableCardProps> = {
  args: { loading: true }
}

export const Minimal: StoryObj<TableCardProps> = {
  args: { avatar: undefined, badge: undefined, subtitle: undefined }
}

export const Selected: StoryObj<TableCardProps> = {
  args: { selectable: true, selected: true }
}
