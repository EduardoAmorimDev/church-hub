import type { Meta, StoryObj } from '@storybook/nextjs'
import { useState } from 'react'
import { Tabs } from './Tabs'
import { TabsProps } from './Tabs.types'

export default {
  title: 'molecules/Tabs',
  component: Tabs,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14225-205&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_core_tabs` (type Linha). With `href` each tab is a link and the current page carries `aria-current="page"`; with `value`, `onChange` and `panelId` the tabs are a WAI-ARIA `tablist` (arrows, Home, End). `count` adds a `CountBadge`.'
      }
    }
  },
  args: {
    label: 'Seções de pessoas',
    items: [
      { label: 'Membros', href: '/people', current: true },
      { label: 'Visitantes', href: '/people?tab=visitors', count: 3 },
      { label: 'Grupos de Crescimento', href: '/people?tab=groups' },
      { label: 'Ministérios', href: '/people?tab=ministries', disabled: true }
    ]
  }
} as Meta<TabsProps>

export const Default: StoryObj<TabsProps> = {}

const PANEL_TABS = [
  { label: 'Resumo', value: 'resumo', panelId: 'painel-resumo' },
  { label: 'Presenças', value: 'presencas', panelId: 'painel-presencas' },
  { label: 'Notas', value: 'notas', panelId: 'painel-notas', count: 2 }
]

export const Tablist: StoryObj<TabsProps> = {
  render: () => {
    const Panels = () => {
      const [value, setValue] = useState('resumo')
      return (
        <div className="flex flex-col gap-4">
          <Tabs
            items={PANEL_TABS}
            label="Seções do relatório"
            onChange={setValue}
            value={value}
          />
          {PANEL_TABS.map(tab => (
            <div hidden={tab.value !== value} id={tab.panelId} key={tab.value}>
              {`Conteúdo de exemplo: ${tab.label}`}
            </div>
          ))}
        </div>
      )
    }
    return <Panels />
  }
}
