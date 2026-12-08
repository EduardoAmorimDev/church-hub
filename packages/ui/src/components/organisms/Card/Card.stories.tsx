import type { Meta, StoryObj } from '@storybook/nextjs'
import { Button } from '@church/ui/atoms/Button'
import { ListItem } from '@church/ui/molecules/ListItem'
import { List } from '@church/ui/organisms/List'
import { Card, CardProps } from '.'

// invariant: synthetic data only (constitution, Principle V).
const content = (
  <>
    <p className="text-size-75 text-primary m-0 font-medium">Grupo Exemplo</p>
    <p className="text-size-50 text-secondary m-0 leading-5">
      12 participantes nesta semana.
    </p>
    <Button color="neutral" size="small" variant="ghost">
      Ver grupo
    </Button>
  </>
)

export default {
  title: 'organisms/Card',
  component: Card,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14284-35108&m=dev'
    },
    docs: {
      description: {
        component:
          'The Lamb DS `Card` (`org_core_card`): a surface that groups related content. Outlined (border) or Filled (grey); the padding is Compact 12, Default 16 or Comfortable 24, and the children stretch in a 16px column.'
      }
    }
  },
  args: { children: content, padding: 'default', variant: 'outlined' },
  argTypes: {
    variant: { control: 'select', options: ['outlined', 'filled'] },
    padding: {
      control: 'select',
      options: ['compact', 'default', 'comfortable']
    },
    children: { control: false }
  }
} as Meta<CardProps>

export const OutlinedCompact: StoryObj<CardProps> = {
  args: { padding: 'compact' }
}

export const OutlinedDefault: StoryObj<CardProps> = {}

export const OutlinedComfortable: StoryObj<CardProps> = {
  args: { padding: 'comfortable' }
}

export const FilledCompact: StoryObj<CardProps> = {
  args: { padding: 'compact', variant: 'filled' }
}

export const FilledDefault: StoryObj<CardProps> = {
  args: { variant: 'filled' }
}

export const FilledComfortable: StoryObj<CardProps> = {
  args: { padding: 'comfortable', variant: 'filled' }
}

// invariant: Figma use case `14284:35661`, "Resumo com ação" (Outlined, Default).
export const SummaryWithAction: StoryObj<CardProps> = {}

// invariant: Figma use case `14284:35666`, "Lista dentro do card" (Compact +
// a Plain List in the slot).
export const ListInsideCard: StoryObj<CardProps> = {
  args: {
    children: (
      <List label="Participantes">
        {['A', 'B', 'C'].map(letter => (
          <ListItem
            key={letter}
            subtitle="Grupo Exemplo"
            title={`Pessoa Exemplo ${letter}`}
          />
        ))}
      </List>
    ),
    padding: 'compact'
  }
}

// hazard: Figma use case `14284:35671` still says "Filled Attention"; the
// status colours left the Card on 14/11, so it renders as Filled.
export const FixedNotice: StoryObj<CardProps> = {
  args: {
    children: (
      <p className="text-size-50 text-primary m-0 leading-5">
        As inscrições do retiro fecham na sexta-feira.
      </p>
    ),
    variant: 'filled'
  }
}
