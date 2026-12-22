import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Cell } from './Cell'
import { Icon } from '../Icon'
import { Tag } from '../Tag'

// Tailwind emits no CSS under jsdom, so every visual assertion here checks the
// class tokens the component resolves to, never a computed style. Same approach
// as Checkbox.spec.tsx.
const containerOf = (element: HTMLElement) => element.parentElement

describe('Cell', () => {
  describe('dimensions (FR-003)', () => {
    it('renders a heading default cell 40px tall with 8px/12px padding', () => {
      render(<Cell heading label="Nome" type="default" />)
      const container = screen.getByText('Nome').closest('div')?.parentElement

      expect(container?.className).toContain('h-10')
      expect(container?.className).toContain('px-2')
      expect(container?.className).toContain('py-3')
    })

    it('renders a data default cell 56px tall with 4/8px padding', () => {
      render(<Cell label="Pessoa Exemplo A" type="default" />)
      const container = screen
        .getByText('Pessoa Exemplo A')
        .closest('div')?.parentElement

      expect(container).toHaveClass('h-14', 'px-2', 'py-1')
    })

    it.each([[true], [false]])(
      'A105 renders a check cell as a 32px box when heading=%s',
      heading => {
        const { container: host } = render(
          <Cell
            aria-label="Selecionar"
            checked={false}
            heading={heading}
            type="check"
          />
        )
        const cellRoot = host.firstElementChild

        expect(cellRoot).toHaveClass('size-8')
        expect(cellRoot).toContainElement(screen.getByRole('checkbox'))
      }
    )

    it('renders tag and action cells 56px tall', () => {
      const { rerender } = render(<Cell tag={<Tag>Ativo</Tag>} type="tag" />)
      expect(screen.getByText('Ativo').parentElement).toHaveClass('h-14')

      rerender(
        <Cell
          actions={[
            {
              'aria-label': 'Editar',
              icon: <Icon name="edit" />,
              onClick: () => {}
            }
          ]}
          type="action"
        />
      )
      const actionContainer =
        screen.getByRole('button').parentElement?.parentElement

      expect(actionContainer).toHaveClass('h-14')
    })
  })

  describe('typography and colour (FR-004)', () => {
    it('renders the heading label medium weight, 14px, text-secondary', () => {
      render(<Cell heading label="Cargo" type="default" />)

      expect(screen.getByText('Cargo')).toHaveClass(
        'font-medium',
        'text-size-50',
        'text-secondary'
      )
    })

    it('renders the primary line 14px text-primary and the secondary 12px text-secondary', () => {
      render(
        <Cell label="Pessoa Exemplo A" paragraph="Diaconia" type="default" />
      )

      expect(screen.getByText('Pessoa Exemplo A').className).toContain(
        'text-size-50'
      )
      expect(screen.getByText('Pessoa Exemplo A').className).toContain(
        'text-primary'
      )
      expect(screen.getByText('Diaconia').className).toContain('text-size-25')
      expect(screen.getByText('Diaconia').className).toContain('text-secondary')
    })
  })

  describe('optional secondary line (FR-005)', () => {
    it('renders nothing for the secondary line when paragraph is omitted', () => {
      render(<Cell label="Pessoa Exemplo A" type="default" />)
      const content = screen.getByText('Pessoa Exemplo A').parentElement

      expect(content?.childElementCount).toBe(1)
    })

    it('renders the secondary line when paragraph is provided', () => {
      render(
        <Cell label="Pessoa Exemplo A" paragraph="Diaconia" type="default" />
      )
      const content = screen.getByText('Pessoa Exemplo A').parentElement

      expect(content?.childElementCount).toBe(2)
    })
  })

  describe('truncation (FR-007)', () => {
    it('truncates the primary line and the heading label on one line', () => {
      const { rerender } = render(
        <Cell label="Pessoa Exemplo A" type="default" />
      )
      expect(screen.getByText('Pessoa Exemplo A').className).toContain(
        'truncate'
      )

      rerender(<Cell heading label="Cargo" type="default" />)
      expect(screen.getByText('Cargo').className).toContain('truncate')
    })
  })

  describe('composed components (FR-008)', () => {
    it('renders the checkbox at the 16px size with no label', () => {
      render(<Cell aria-label="Selecionar linha" checked type="check" />)
      const control = screen.getByRole('checkbox')

      expect(control.className).toContain('size-4')
      expect(screen.queryByText('Selecionar linha')).not.toBeInTheDocument()
      expect(control).toHaveAttribute('aria-label', 'Selecionar linha')
    })

    it('renders action buttons at the 32px size', () => {
      render(
        <Cell
          actions={[
            {
              'aria-label': 'Editar',
              icon: <Icon name="edit" />,
              onClick: () => {}
            }
          ]}
          type="action"
        />
      )

      expect(
        screen.getByRole('button', { name: 'Editar' }).className
      ).toContain('p-2')
    })

    it('forwards no size prop of its own — cell heights depend on the fixed sizes', () => {
      render(<Cell aria-label="Selecionar" checked={false} type="check" />)

      expect(screen.getByRole('checkbox').className).not.toContain('size-6')
      expect(screen.getByRole('checkbox').className).not.toContain('size-8')
    })
  })

  describe('icon slots (FR-009, FR-010)', () => {
    it('renders both header icon slots when supplied', () => {
      render(
        <Cell
          heading
          iconLeft={<Icon data-testid="left" name="swap_vert" />}
          iconRight={<Icon data-testid="right" name="more_vert" />}
          label="Nome"
          type="default"
        />
      )

      expect(screen.getByTestId('left')).toBeInTheDocument()
      expect(screen.getByTestId('right')).toBeInTheDocument()
    })

    it('omits each header icon slot independently', () => {
      render(
        <Cell
          heading
          iconRight={<Icon data-testid="right" name="more_vert" />}
          label="Nome"
          type="default"
        />
      )

      expect(screen.queryByTestId('left')).not.toBeInTheDocument()
      expect(screen.getByTestId('right')).toBeInTheDocument()
    })

    it('hides the tag cell icon slot unless supplied', () => {
      const { rerender } = render(<Cell tag={<Tag>Ativo</Tag>} type="tag" />)
      expect(screen.queryByTestId('tag-icon')).not.toBeInTheDocument()

      rerender(
        <Cell
          icon={<Icon data-testid="tag-icon" name="star" />}
          tag={<Tag>Ativo</Tag>}
          type="tag"
        />
      )
      expect(screen.getByTestId('tag-icon')).toBeInTheDocument()
    })
  })

  describe('interaction and defensive rendering', () => {
    it('reports checkbox toggles to the consumer', async () => {
      const user = userEvent.setup()
      const onCheckedChange = jest.fn()
      render(
        <Cell
          aria-label="Selecionar"
          checked={false}
          onCheckedChange={onCheckedChange}
          type="check"
        />
      )

      await user.click(screen.getByRole('checkbox'))

      expect(onCheckedChange).toHaveBeenCalledWith(true)
    })

    it('does not toggle a disabled check cell', async () => {
      const user = userEvent.setup()
      const onCheckedChange = jest.fn()
      render(
        <Cell
          aria-label="Selecionar"
          checked={false}
          disabled
          onCheckedChange={onCheckedChange}
          type="check"
        />
      )

      await user.click(screen.getByRole('checkbox'))

      expect(onCheckedChange).not.toHaveBeenCalled()
    })

    it('renders an action cell with an empty action list without throwing', () => {
      expect(() => render(<Cell actions={[]} type="action" />)).not.toThrow()
      expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })
  })

  describe('Lamb alignment (C35)', () => {
    it('default: label 500 14/16 text-primary, paragraph 400 12/16 text-secondary, gap 2', () => {
      render(
        <Cell label="Pessoa Exemplo A" paragraph="Diaconia" type="default" />
      )
      const label = screen.getByText('Pessoa Exemplo A')
      const paragraph = screen.getByText('Diaconia')

      expect(label).toHaveClass('font-medium', 'text-size-50', 'text-primary')
      expect(paragraph).toHaveClass(
        'font-normal',
        'text-size-25',
        'text-secondary'
      )
      expect(label.parentElement).toHaveClass('gap-0.5')
    })

    it('heading: label 500 14 text-secondary', () => {
      render(<Cell heading label="Cargo" type="default" />)

      expect(screen.getByText('Cargo')).toHaveClass(
        'font-medium',
        'text-size-50',
        'text-secondary'
      )
    })

    it('icon and avatar: a 20px icon before the text, and a small Avatar before the text', () => {
      const { unmount } = render(
        <Cell
          icon={<Icon data-testid="cell-icon" name="event" size="small" />}
          label="Culto de domingo"
          type="default"
        />
      )
      const icon = screen.getByTestId('cell-icon')

      expect(icon).toHaveClass('text-icon-20!')
      expect(
        icon.compareDocumentPosition(screen.getByText('Culto de domingo')) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
      unmount()

      render(<Cell label="Fulano Teste" paragraph="Visitante" type="avatar" />)
      const avatar = screen.getByRole('img', { hidden: true })

      expect(avatar).toHaveAttribute('aria-label', 'Fulano Teste')
      expect(avatar).toHaveClass('size-8')
      expect(avatar).toHaveTextContent('FT')
      expect(screen.getByText('Fulano Teste')).toHaveClass('text-primary')
      expect(screen.getByText('Visitante')).toHaveClass('text-secondary')
      expect(
        avatar.compareDocumentPosition(screen.getByText('Fulano Teste')) &
          Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
    })

    it('actions: IconButton transparent, neutral, small', () => {
      render(
        <Cell
          actions={[
            {
              'aria-label': 'Editar',
              icon: <Icon name="edit" />,
              onClick: () => {}
            }
          ]}
          type="action"
        />
      )
      const button = screen.getByRole('button', { name: 'Editar' })

      expect(button).toHaveClass(
        'size-10',
        'bg-transparent',
        'text-action',
        'not-disabled:hover:bg-action-subtle'
      )
      expect(button).not.toHaveClass('bg-neutral-alpha/10')
    })
  })

  it('ST25 the avatar cell shows the given initials instead of the label ones', () => {
    render(<Cell initials="@" label="convite@exemplo.com" type="avatar" />)

    expect(screen.getByRole('img', { hidden: true })).toHaveTextContent(/^@$/)
  })

  it('avatar group cell (C97)', () => {
    render(
      <Cell
        people={[
          { name: 'Pessoa A' },
          { name: 'Pessoa B' },
          { name: 'Pessoa C' },
          { name: 'Pessoa D' }
        ]}
        type="avatarGroup"
      />
    )
    const group = screen.getByRole('img', {
      name: 'Pessoa A, Pessoa B, Pessoa C, Pessoa D'
    })
    const items = Array.from(group.children)

    expect(items).toHaveLength(4)
    items.forEach(item => expect(item).toHaveClass('size-6'))
    expect(items[3]).toHaveTextContent(/^\+1$/)
    expect(containerOf(group)).toHaveClass('h-14', 'px-2', 'py-1')
  })

  describe('action menu', () => {
    it('an action with `menu` opens a floating menu with its items', async () => {
      const user = userEvent.setup()
      const onEdit = jest.fn()
      render(
        <Cell
          actions={[
            {
              'aria-label': 'Mais ações',
              icon: <Icon name="more_vert" />,
              menu: [
                { iconName: 'edit', label: 'Editar', onSelect: onEdit },
                { iconName: 'person_off', label: 'Inativar' }
              ]
            }
          ]}
          type="action"
        />
      )
      const trigger = screen.getByRole('button', { name: 'Mais ações' })

      expect(trigger).toHaveAttribute('aria-haspopup', 'menu')
      await user.click(trigger)
      const menu = screen.getByRole('menu', { name: 'Mais ações' })

      expect(menu).toHaveClass('fixed')
      expect(
        screen.getAllByRole('menuitem').map(item => item.textContent)
      ).toEqual(['editEditar', 'person_offInativar'])
      await user.click(screen.getByRole('menuitem', { name: /Editar/ }))
      expect(onEdit).toHaveBeenCalledTimes(1)
    })

    it('C19 Esc closes the floating menu and returns focus to its button', async () => {
      const user = userEvent.setup()
      render(
        <Cell
          actions={[
            {
              'aria-label': 'Mais ações',
              icon: <Icon name="more_vert" />,
              menu: [{ iconName: 'edit', label: 'Editar' }]
            }
          ]}
          type="action"
        />
      )
      const trigger = screen.getByRole('button', { name: 'Mais ações' })

      await user.click(trigger)
      expect(screen.getByRole('menu', { name: 'Mais ações' })).toHaveClass(
        'fixed'
      )
      await user.keyboard('{Escape}')

      expect(screen.queryByRole('menu')).not.toBeInTheDocument()
      expect(trigger).toHaveFocus()
    })
  })
  it('O050 the heading label is 14px medium text-secondary, 40px tall', () => {
    render(<Cell heading label="Cargo" type="default" />)
    const label = screen.getByText('Cargo')

    expect(label).toHaveClass('text-size-50', 'font-medium', 'text-secondary')
    expect(label).not.toHaveClass('text-size-25')
    expect(label.parentElement?.parentElement).toHaveClass('h-10')
  })

  it.each([
    ['default' as const, <Cell key="d" label="Rótulo" type="default" />],
    ['avatar' as const, <Cell key="a" label="Rótulo" type="avatar" />]
  ])('O051 a %s data cell is 56px with 4/8 padding', (_type, element) => {
    render(element)
    const container = screen.getByText('Rótulo').parentElement?.parentElement

    expect(container).toHaveClass('h-14', 'px-2', 'py-1')
    expect(container).not.toHaveClass('h-12')
    expect(container).not.toHaveClass('p-2')
  })

  it.each([
    [
      'default' as const,
      <Cell key="d" label="Rótulo" paragraph="Linha" type="default" />
    ],
    [
      'avatar' as const,
      <Cell key="a" label="Rótulo" paragraph="Linha" type="avatar" />
    ]
  ])('O051 a %s data cell with a paragraph is 64px', (_type, element) => {
    render(element)
    const container = screen.getByText('Rótulo').parentElement?.parentElement

    expect(container).toHaveClass('h-16', 'px-2', 'py-1')
    expect(container).not.toHaveClass('h-14')
  })
})
