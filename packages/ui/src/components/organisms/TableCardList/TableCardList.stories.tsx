import type { Meta, StoryObj } from '@storybook/nextjs'
import { TableCardList, TableCardListProps } from '.'

// invariant: synthetic data only (constitution, Principle V).
const person = (id: string, title: string) => ({
  avatar: { alt: title, src: '' },
  badge: { children: 'Visitante' },
  id,
  menuItems: [{ label: 'Editar' }, { label: 'Arquivar' }],
  onClick: () => undefined,
  pairs: [
    { label: 'Telefone', value: '(00) 00000-0000' },
    { label: 'Grupo', value: 'Grupo Exemplo' }
  ],
  subtitle: 'Visitante desde 01/01/2000',
  title
})

export default {
  title: 'organisms/TableCardList',
  component: TableCardList,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14436-809&m=dev'
    },
    docs: {
      description: {
        component:
          'The Lamb DS `TableCardList` (`org_painel_table_card_list`): the table frame on mobile, a bordered list of `TableCard` items with a divider between neighbours. An empty list uses the Section empty state.'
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
    'aria-label': 'Visitantes da semana',
    items: [
      person('1', 'Pessoa Exemplo'),
      person('2', 'Pessoa Teste'),
      person('3', 'Pessoa Fictícia')
    ]
  }
} as Meta<TableCardListProps>

// invariant: Figma use cases `14438:13856` (visitors), `14438:13866`
// (selection) and `14438:13871` (loading), in this order.
export const Default: StoryObj<TableCardListProps> = {}

export const Selection: StoryObj<TableCardListProps> = {
  args: {
    items: [
      { ...person('1', 'Pessoa Exemplo'), selectable: true, selected: true },
      { ...person('2', 'Pessoa Teste'), selectable: true },
      { ...person('3', 'Pessoa Fictícia'), selectable: true }
    ]
  }
}

export const Loading: StoryObj<TableCardListProps> = {
  args: {
    items: [
      { ...person('1', 'Pessoa Exemplo'), loading: true },
      { ...person('2', 'Pessoa Teste'), loading: true }
    ]
  }
}
