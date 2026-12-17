import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Alert } from './Alert'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const rootOf = () => screen.getByTestId('alert')
const iconOf = () => rootOf().firstElementChild
const glyphOf = (element: HTMLElement) =>
  element.querySelector('.material-symbols-outlined')
const fillOf = (glyph: Element | null | undefined) =>
  glyph instanceof HTMLElement ? glyph.style.fontVariationSettings : ''

const noop = () => undefined

describe('Alert', () => {
  it('success alert (C20)', () => {
    render(<Alert data-testid="alert" title="Relatório enviado" />)

    expect(rootOf()).toHaveClass(
      'bg-positive-subtle',
      'border',
      'p-3',
      'gap-3',
      'rounded-10',
      'w-full',
      'max-w-112'
    )
  })

  it.each([
    ['success', 'text-positive'],
    ['warning', 'text-attention'],
    ['error', 'text-danger'],
    ['info', 'text-primary']
  ] as const)(
    'M032 the %s title is f2 (16/24, 500) in %s',
    (variant, color) => {
      render(<Alert title="Aviso" variant={variant} />)
      const title = screen.getByText('Aviso')

      expect(title).toHaveClass(
        'font-medium',
        'text-size-75',
        'font-sans',
        color
      )
      expect(title).not.toHaveClass('font-semibold')
    }
  )

  it('M033 the description is p2l (14/20) in text-secondary', () => {
    render(
      <Alert title="Relatório enviado">O líder da rede foi avisado.</Alert>
    )
    const description = screen.getByText('O líder da rede foi avisado.')

    expect(description).toHaveClass(
      'text-size-50',
      'leading-5',
      'font-normal',
      'text-secondary'
    )
    expect(description).not.toHaveClass('text-primary')
    expect(description.parentElement).toHaveClass('flex-col', 'gap-1')
  })

  it.each([
    ['success', 'border-green-17', 'bg-positive-subtle'],
    ['warning', 'border-yellow-17', 'bg-attention-subtle'],
    ['error', 'border-red-17', 'bg-danger-subtle'],
    ['info', 'border-default', 'bg-surface']
  ] as const)(
    'M034 the %s alert has a 1px %s border on %s',
    (variant, border, background) => {
      render(<Alert data-testid="alert" title="Aviso" variant={variant} />)

      expect(rootOf()).toHaveClass('border', border, background)
      expect(rootOf()).not.toHaveClass('bg-hover')
    }
  )

  it.each([
    ['success', 'check_circle', 'text-green-83'],
    ['warning', 'warning', 'text-yellow-83'],
    ['error', 'report', 'text-red-67'],
    ['info', 'circle', 'text-primary']
  ] as const)(
    'M035 the %s icon is the outlined 20px %s in %s',
    (variant, glyph, color) => {
      render(<Alert data-testid="alert" title="Aviso" variant={variant} />)

      expect(iconOf()).toHaveTextContent(glyph)
      expect(iconOf()).toHaveClass('text-icon-20!', color)
      expect(fillOf(iconOf())).toContain("'FILL' 0")
    }
  )

  it.each([
    ['success', 'Sucesso: '],
    ['info', 'Informação: '],
    ['error', 'Erro: '],
    ['warning', 'Atenção: ']
  ] as const)('hidden status word (C22): %s', (variant, word) => {
    render(<Alert title="Relatório enviado" variant={variant} />)
    const prefix = screen.getByText(word.trim())

    expect(prefix).toHaveClass('sr-only')
    expect(prefix.textContent).toBe(word)
    expect(prefix.parentElement).toHaveTextContent(`${word}Relatório enviado`)
    expect(prefix.parentElement?.firstChild).toBe(prefix)
  })

  it('M036 the close button is 34x34 with padding 8 and an 18px secondary close', async () => {
    const user = userEvent.setup()
    const onClose = jest.fn()
    const { rerender } = render(
      <Alert onClose={onClose} title="Relatório enviado" />
    )
    const close = screen.getByRole('button', { name: 'Fechar aviso' })

    expect(close).toHaveClass('size-8.5', 'p-2', 'text-secondary')
    expect(close).not.toHaveClass('size-8')
    expect(glyphOf(close)).toHaveTextContent('close')
    expect(glyphOf(close)).toHaveClass('text-icon-18!', 'text-current')
    await user.click(close)
    expect(onClose).toHaveBeenCalledTimes(1)

    rerender(
      <Alert
        closeLabel="Dispensar"
        onClose={onClose}
        title="Relatório enviado"
      />
    )
    expect(screen.getByRole('button', { name: 'Dispensar' })).toBeVisible()

    rerender(<Alert title="Relatório enviado" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('M071 layout="inline" puts the actions on the right, 16px from the text, up to 720px', () => {
    const { rerender } = render(
      <Alert
        actions={[{ label: 'Ver', onClick: noop }]}
        data-testid="alert"
        layout="inline"
        title="Relatório enviado"
      >
        O líder foi avisado.
      </Alert>
    )
    const actions = screen.getByRole('button', { name: 'Ver' }).parentElement
    const body = actions?.parentElement

    expect(rootOf()).toHaveClass('max-w-180', 'items-center')
    expect(body).toHaveClass('flex-row', 'gap-4')
    expect(actions?.previousElementSibling).toHaveClass('flex-1')
    expect(body?.lastElementChild).toBe(actions)

    rerender(
      <Alert
        actions={[{ label: 'Ver', onClick: noop }]}
        data-testid="alert"
        title="Relatório enviado"
      />
    )
    expect(rootOf()).toHaveClass('max-w-112')
    expect(rootOf()).not.toHaveClass('max-w-180')
    expect(
      screen.getByRole('button', { name: 'Ver' }).parentElement?.parentElement
    ).toHaveClass('flex-col', 'gap-3')
  })

  it('an action can be named apart from its visible label', () => {
    render(
      <Alert
        actions={[
          {
            'aria-label': 'Desfazer telefone de Pessoa Exemplo',
            label: 'Desfazer',
            onClick: noop
          },
          { label: 'Ver', onClick: noop }
        ]}
        title="Telefone aprovado"
      />
    )

    expect(
      screen.getByRole('button', {
        name: 'Desfazer telefone de Pessoa Exemplo'
      })
    ).toHaveTextContent(/^Desfazer$/)
    expect(screen.getByRole('button', { name: 'Ver' })).not.toHaveAttribute(
      'aria-label'
    )
  })

  it('M072 actions are 32px feedback buttons: Primary then Secondary, 8px apart, under the title', async () => {
    const user = userEvent.setup()
    const onPrimary = jest.fn()
    const onSecondary = jest.fn()
    render(
      <Alert
        actions={[
          { label: 'Ver relatório', onClick: onPrimary },
          { label: 'Depois', onClick: onSecondary }
        ]}
        data-testid="alert"
        title="Relatório enviado"
      />
    )
    const primary = screen.getByRole('button', { name: 'Ver relatório' })
    const secondary = screen.getByRole('button', { name: 'Depois' })
    const actions = primary.parentElement

    expect(primary).toHaveClass(
      'h-8',
      'px-3',
      'rounded-lg',
      'text-size-50',
      'font-medium',
      'bg-action-primary',
      'text-on-primary'
    )
    expect(secondary).toHaveClass(
      'h-8',
      'border',
      'border-control',
      'text-primary'
    )
    expect(secondary).not.toHaveClass('bg-action-primary')
    expect(actions).toHaveClass('flex', 'gap-2')
    expect(actions?.parentElement?.previousElementSibling).toBe(iconOf())
    expect(within(rootOf()).getAllByRole('button')).toHaveLength(2)

    await user.click(primary)
    await user.click(secondary)
    expect(onPrimary).toHaveBeenCalledTimes(1)
    expect(onSecondary).toHaveBeenCalledTimes(1)
  })

  it('live region (C26)', () => {
    const { rerender } = render(
      <Alert data-testid="alert" live title="Falhou" variant="error" />
    )
    expect(screen.getByRole('alert')).toBe(rootOf())

    for (const variant of ['success', 'info', 'warning'] as const) {
      rerender(
        <Alert data-testid="alert" live title="Aviso" variant={variant} />
      )
      expect(screen.getByRole('status')).toBe(rootOf())
    }

    rerender(<Alert data-testid="alert" title="Falhou" variant="error" />)
    expect(rootOf()).not.toHaveAttribute('role')
  })

  it('custom icon (C27)', () => {
    render(<Alert data-testid="alert" iconName="campaign" title="Novo culto" />)

    expect(iconOf()).toHaveTextContent('campaign')
    expect(rootOf()).not.toHaveTextContent('check_circle')
  })
})
