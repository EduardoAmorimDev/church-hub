import type { Meta, StoryObj } from '@storybook/nextjs'
import { StatCard } from '@church/ui/molecules/StatCard'
import { Section } from '@church/ui/organisms/Section'
import { PageBody, PageGrid } from './PageBody'
import { PageBodyProps } from './PageBody.types'

// invariant: synthetic data only (constitution, Principle V).
export default {
  title: 'organisms/PageBody',
  component: PageBody,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=13630-21130&m=dev'
    },
    docs: {
      description: {
        component:
          'The body of the Lamb `Page` template (`_org_painel_page_body`): up to 4 stat cards, 2×2 on Mobile and one row from 768px, then the sections, stretched to the end of the page. `PageGrid` puts two sections side by side from 1024px.'
      }
    }
  },
  args: {
    stats: (
      <>
        <StatCard label="Total de membros" value={128} />
        <StatCard label="Ativos" value={96} />
        <StatCard label="Inativos" value={32} />
      </>
    ),
    children: (
      <Section title="Membros">
        <p className="text-secondary">Conteúdo da seção</p>
      </Section>
    )
  }
} satisfies Meta<PageBodyProps>

type Story = StoryObj<PageBodyProps>

export const Default: Story = {}

export const PageGridStory: Story = {
  name: 'PageGrid',
  args: {
    children: (
      <PageGrid>
        <Section title="Aniversariantes">
          <p className="text-secondary">Conteúdo de exemplo</p>
        </Section>
        <Section title="Próximos eventos">
          <p className="text-secondary">Conteúdo de exemplo</p>
        </Section>
      </PageGrid>
    )
  }
}
