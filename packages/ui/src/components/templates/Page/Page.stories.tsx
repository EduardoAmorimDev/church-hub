import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs'
import { Button } from '@church/ui/atoms/Button'
import { Chip } from '@church/ui/atoms/Chip'
import { FloatingButton } from '@church/ui/atoms/FloatingButton'
import { Icon } from '@church/ui/atoms/Icon'
import type { NavItemProps } from '@church/ui/atoms/NavItem'
import { StatCard } from '@church/ui/molecules/StatCard'
import { PageHeader } from '@church/ui/organisms/PageHeader'
import { PageBody } from '@church/ui/organisms/PageBody'
import { Section } from '@church/ui/organisms/Section'
import { Page } from './Page'
import { PageProps } from './Page.types'

// invariant: synthetic data only (constitution, Principle V).
type ExampleProps = PageProps & { fab?: boolean; list?: boolean }

const Example = ({ fab = false, list = false, ...args }: ExampleProps) => {
  const [current, setCurrent] = useState('membros')
  const item = (id: string) => ({
    activated: current === id,
    onClick: () => setCurrent(id)
  })
  const items: NavItemProps[] = [
    { iconName: 'home', label: 'Início', ...item('inicio') },
    {
      iconName: 'group',
      label: 'Pessoas',
      subItems: [
        { label: 'Membros', ...item('membros') },
        { label: 'Visitantes', ...item('visitantes') },
        { label: 'GCs', ...item('gcs') }
      ]
    },
    { iconName: 'campaign', label: 'Comunicação', count: 3, ...item('avisos') },
    { iconName: 'bar_chart', label: 'Gestão', ...item('gestao') }
  ]
  const footerItems: NavItemProps[] = [
    { iconName: 'settings', label: 'Configurações', ...item('config') }
  ]

  return (
    <div className="h-screen">
      <Page
        {...args}
        header={
          <PageHeader
            actions={<Button size="small">Adicionar membro</Button>}
            breadcrumb={[
              { label: 'Início', href: '#' },
              { label: 'Pessoas', href: '#' },
              { label: 'Membros' }
            ]}
            chips={
              <>
                <Chip selected>Todos</Chip>
                <Chip>Ativos</Chip>
                <Chip>Novos</Chip>
              </>
            }
            description="Quem faz parte da igreja"
            title="Membros"
          />
        }
        nav={{
          footerItems,
          items,
          user: { name: 'Pessoa Exemplo', role: 'Função Exemplo' }
        }}
      >
        <PageBody
          stats={
            <>
              <StatCard iconName="group" label="Membros ativos" value={128} />
              <StatCard iconName="person_add" label="Novos" value={12} />
              <StatCard iconName="waving_hand" label="Visitantes" value={34} />
            </>
          }
        >
          {list ? (
            <Section title="Membros">
              <p className="text-secondary">Lista de exemplo</p>
            </Section>
          ) : (
            <p className="text-secondary">Conteúdo da página</p>
          )}
        </PageBody>
        {fab && <FloatingButton icon={<Icon name="add" />} label="Adicionar" />}
      </Page>
    </div>
  )
}

export default {
  title: 'templates/Page',
  component: Page,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=13685-3211&m=dev'
    },
    docs: {
      description: {
        component:
          'The Lamb DS `Page` template for data-viewing screens of the backoffice: the `SideMenu` (`nav`), the `PageHeader` (`header`) and the `PageBody` (`stats` grid + content) inside a `<main>` up to 1440px, with a "Pular para o conteúdo" skip link. Below 768px the SideMenu gives way to a top bar and the `MenuDrawer`, from 768 to 1023 it is a 64px rail and from 1024 it opens, in CSS only; `responsive={false}` keeps the SideMenu. `PageBody` comes from `@church/ui/organisms/PageBody`.'
      }
    },
    layout: 'fullscreen'
  },
  render: args => <Example {...args} />,
  args: {
    responsive: true,
    skipLinkLabel: 'Pular para o conteúdo'
  }
} satisfies Meta<PageProps>

type Story = StoryObj<PageProps>

export const Default: Story = {}

export const NotResponsive: Story = {
  args: { responsive: false }
}

export const Desktop: Story = {
  decorators: [
    Story => (
      <div data-viewport="desktop">
        <Story />
      </div>
    )
  ]
}

export const Tablet: Story = {
  decorators: [
    Story => (
      <div data-viewport="tablet">
        <Story />
      </div>
    )
  ]
}

export const Mobile: Story = {
  decorators: [
    Story => (
      <div data-viewport="mobile">
        <Story />
      </div>
    )
  ],
  render: args => <Example {...args} fab />
}

export const ListPage: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Figma use case "Página de lista" (`14301:10865`): the template with stat cards (at most 4, a usage rule) and one section.'
      }
    }
  },
  render: args => <Example {...args} list />
}
