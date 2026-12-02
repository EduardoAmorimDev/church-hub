import type { Meta, StoryObj } from '@storybook/nextjs'
import { StatCard, StatCardProps } from './StatCard'

export default {
  title: 'molecules/StatCard',
  component: StatCard,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=13619-2134&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_painel_stat_card`: a dashboard total (Number style), with optional trend, help and `SubInfo` breakdown (code only). `href` makes it a link, `onClick` a button (`pressed` = State Active), `muted` and `loading` are the Muted and Skeleton states. Numbers are formatted in pt-BR.'
      }
    }
  },
  args: {
    help: 'Pessoas com presença nos últimos 90 dias',
    iconName: 'group',
    label: 'Membros ativos',
    size: 'medium',
    subs: [
      { iconName: 'person_add', label: 'novos', value: 12 },
      { iconName: 'waving_hand', label: 'visitantes', value: 34 }
    ],
    trend: '+12 este mês',
    value: 1284
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['small', 'medium'],
      table: { defaultValue: { summary: 'medium' } }
    },
    value: { control: 'text' },
    format: { control: 'object' },
    iconName: { control: 'text' }
  }
} as Meta<StatCardProps>

export const Default: StoryObj<StatCardProps> = {}

export const Small: StoryObj<StatCardProps> = {
  args: { size: 'small', subs: [] }
}

export const Currency: StoryObj<StatCardProps> = {
  args: {
    format: { currency: 'BRL', style: 'currency' },
    help: undefined,
    iconName: 'payments',
    label: 'Total de exemplo',
    subs: [],
    trend: undefined,
    value: 2115
  }
}

export const MissingValue: StoryObj<StatCardProps> = {
  args: { subs: [], trend: undefined, value: '—' }
}

export const Loading: StoryObj<StatCardProps> = {
  args: { loading: true, subs: [], trend: undefined }
}

export const Clickable: StoryObj<StatCardProps> = {
  args: {
    help: undefined,
    onClick: () => undefined,
    subs: [],
    trend: undefined
  }
}

export const Active: StoryObj<StatCardProps> = {
  args: {
    help: undefined,
    onClick: () => undefined,
    pressed: true,
    subs: [],
    trend: undefined
  }
}

export const Muted: StoryObj<StatCardProps> = {
  args: { help: undefined, muted: true, subs: [], trend: undefined }
}
