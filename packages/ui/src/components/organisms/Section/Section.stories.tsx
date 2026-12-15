import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/nextjs'
import { Button } from '@church/ui/atoms/Button'
import { Filter } from '@church/ui/atoms/Filter'
import { FilterChip } from '@church/ui/atoms/FilterChip'
import { Icon } from '@church/ui/atoms/Icon'
import { SearchField } from '@church/ui/molecules/SearchField'
import { Paginator } from '@church/ui/molecules/Paginator'
import { Section } from './Section'
import { SectionProps } from './Section.types'

// invariant: synthetic data only (constitution, Principle V).
const PaginatorFooter = () => {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  return (
    <Paginator
      className="flex-1"
      onPageChange={setPage}
      onPageSizeChange={setPageSize}
      page={page}
      pageSize={pageSize}
      totalItems={1234}
    />
  )
}

export default {
  title: 'organisms/Section',
  component: Section,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14442-2683&m=dev'
    },
    docs: {
      description: {
        component:
          'The Lamb DS `Section` (`org_painel_section`, `14442:2683`): a bordered backoffice card with a header (title, description, actions), a bar (search and `Filter` atoms), a free body and an optional footer, 16px apart with no divider. `simple` drops the bar; `state` swaps body and footer for an empty, loading or error state. Below 768px it drops its frame (no padding, border, radius or fill) and stacks its header; below 1024 the search fills the bar. Do not use it as a page template.'
      }
    },
    layout: 'padded'
  },
  args: {
    actions: (
      <>
        <Button
          color="neutral"
          size="small"
          startIcon={<Icon name="upload" />}
          variant="ghost"
        >
          Importar
        </Button>
        <Button color="neutral" size="small" startIcon={<Icon name="add" />}>
          Novo membro
        </Button>
      </>
    ),
    children: <p className="text-secondary m-0">Conteúdo da seção</p>,
    description: '1.234 pessoas cadastradas',
    filters: [
      <Filter key="situacao" label="Situação" value="Ativo" />,
      <Filter key="gc" label="GC" value="Todos" />,
      <Filter count={2} key="filtros" variant="icon" />
    ],
    footer: <PaginatorFooter />,
    footerType: 'paginator',
    headingLevel: 2,
    search: <SearchField placeholder="Buscar membro" size="small" />,
    simple: false,
    state: 'default',
    title: 'Membros'
  },
  argTypes: {
    footerType: {
      control: 'select',
      options: ['button', 'paginator'],
      table: { defaultValue: { summary: 'button' } }
    },
    state: {
      control: 'select',
      options: ['default', 'empty', 'loading', 'error'],
      table: { defaultValue: { summary: 'default' } }
    },
    headingLevel: {
      control: 'select',
      options: [2, 3],
      table: { defaultValue: { summary: '2' } }
    },
    actions: { control: false },
    children: { control: false },
    chips: { control: false },
    filters: { control: false },
    footer: { control: false },
    search: { control: false }
  }
} as Meta<SectionProps>

// invariant: Figma use case `14301:7151`, "Seção de dados".
export const Default: StoryObj<SectionProps> = {}

export const Simple: StoryObj<SectionProps> = {
  args: { simple: true }
}

export const ButtonFooter: StoryObj<SectionProps> = {
  args: {
    footer: (
      <Button color="neutral" size="medium" variant="ghost">
        Ver todos
      </Button>
    ),
    footerType: 'button'
  }
}

export const TitleHidden: StoryObj<SectionProps> = {
  args: {
    actions: undefined,
    description: undefined,
    titleHidden: true
  }
}

export const Empty: StoryObj<SectionProps> = {
  args: {
    empty: {
      description: 'Cadastre a primeira pessoa para começar.',
      title: 'Nenhum membro cadastrado'
    },
    state: 'empty'
  }
}

export const Loading: StoryObj<SectionProps> = {
  args: { loadingLabel: 'Carregando membros…', state: 'loading' }
}

export const ErrorState: StoryObj<SectionProps> = {
  args: {
    error: {
      description: 'Tente de novo em instantes.',
      title: 'Não foi possível carregar os membros'
    },
    state: 'error'
  }
}

// invariant: Figma `_org_painel_section_header` `◇ Sub filters`: the active
// filters as chips, 12px below the bar.
export const WithChips: StoryObj<SectionProps> = {
  args: {
    chips: [
      <FilterChip
        key="situacao"
        label="Situação"
        onRemove={() => undefined}
        value="Ativo"
      />,
      <FilterChip
        key="gc"
        label="GC"
        onRemove={() => undefined}
        value="GC Exemplo"
      />
    ]
  }
}

// why: Figma Tablet body (14444:3016) shows only the compact "Filtros"
// trigger (`atom_core_filter` Type=Icon); the Section does not change, the
// screen passes it from 768 to 1023 (user decision, 2026-12-09).
export const Tablet: StoryObj<SectionProps> = {
  args: {
    filters: [<Filter count={2} key="filtros" variant="icon" />]
  },
  decorators: [
    Story => (
      <div data-viewport="tablet">
        <Story />
      </div>
    )
  ]
}

export const Mobile: StoryObj<SectionProps> = {
  decorators: [
    Story => (
      <div data-viewport="mobile">
        <Story />
      </div>
    )
  ]
}
