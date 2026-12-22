import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Button } from '@church/ui/atoms/Button'
import { LAYER } from '@church/ui/utils'
import { Modal, ModalProps } from '.'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the DOM semantics; computed px live in styles.spec.ts.
const TITLE = 'Editar Grupo Exemplo'

const renderModal = (props: Partial<ModalProps> = {}) =>
  render(<Modal onClose={jest.fn()} open title={TITLE} {...props} />)

const dialogOf = () => screen.getByRole('dialog', { name: TITLE })
const parentOf = (node: HTMLElement) => {
  const parent = node.parentElement
  if (!parent) throw new Error('no parent')
  return parent
}
const rootOf = () => parentOf(dialogOf())
const overlayOf = () => {
  const overlay = rootOf().firstElementChild
  if (!(overlay instanceof HTMLElement)) throw new Error('no overlay')
  return overlay
}
const titleOf = () => screen.getByRole('heading', { name: TITLE })
const headerOf = () => parentOf(parentOf(titleOf()))
const bodyOf = () => parentOf(screen.getByText('Corpo exemplo'))
const buttonOf = (name: string) => screen.getByRole('button', { name })
const footerOf = () => parentOf(buttonOf('Salvar'))

const actions = {
  primaryAction: { label: 'Salvar', onClick: jest.fn() },
  secondaryAction: { label: 'Cancelar', onClick: jest.fn() },
  tertiaryAction: { label: 'Limpar', onClick: jest.fn() }
}
const body = <p>Corpo exemplo</p>
const tabs = <div role="tablist">Abas exemplo</div>
const tabsOf = () => parentOf(screen.getByRole('tablist'))

// why: both built footers are in the DOM (R205); this stand-in sheet hides
// the one a browser hides at each width, so role queries and Tab see one.
// styles.spec.ts proves the compiled media conditions.
const PAINEL_SHEET = '.hidden { display: none; }'
const MOBILE_SHEET = `${PAINEL_SHEET}
.mobile-only\\:hidden { display: none; }
.mobile-only\\:flex { display: flex; }`
const widthSheet = document.createElement('style')

describe('Modal', () => {
  beforeEach(() => {
    widthSheet.textContent = PAINEL_SHEET
    document.head.append(widthSheet)
  })
  afterEach(() => widthSheet.remove())

  it('O059 the root covers the screen on the dialog layer, padded 24, over the scrim', () => {
    renderModal()

    expect(rootOf()).toHaveClass('fixed', 'inset-0', LAYER.dialog, 'p-6')
    expect(overlayOf()).toHaveClass('absolute', 'inset-0', 'bg-scrim')
    expect(overlayOf()).toHaveAttribute('aria-hidden', 'true')
    expect(rootOf()).toHaveClass('grid', 'place-items-center')
  })

  it('O059 the panel is rounded-2xl, bg-surface, deep high shadow; medium by default', () => {
    renderModal()

    expect(dialogOf()).toHaveClass(
      'rounded-2xl',
      'bg-surface',
      'shadow-elevation-deep-high-bottom',
      'max-w-140'
    )
  })

  it.each([
    ['medium', 'max-w-140'],
    ['large', 'max-w-180'],
    ['xLarge', 'max-w-240']
  ] as const)('O059 size %s caps the panel at %s', (size, expected) => {
    renderModal({ size })

    expect(dialogOf()).toHaveClass(expected)
    for (const other of ['max-w-140', 'max-w-180', 'max-w-240'])
      if (other !== expected) expect(dialogOf()).not.toHaveClass(other)
  })

  it('O060 the header is padded 24/16/16/24 with a 12px gap; h3 title, p2l description', () => {
    renderModal({ description: 'Descrição exemplo' })

    expect(headerOf()).toHaveClass('pt-6', 'pr-4', 'pb-4', 'pl-6', 'gap-3')
    expect(titleOf().tagName).toBe('H2')
    expect(titleOf()).toHaveClass(
      'font-semibold',
      'text-size-200',
      'text-primary'
    )
    const description = screen.getByText('Descrição exemplo')
    expect(description).toHaveClass(
      'text-size-50',
      'leading-5',
      'font-normal',
      'text-secondary'
    )
    expect(parentOf(description)).toHaveClass('flex-col', 'gap-1')
    expect(parentOf(description)).toBe(parentOf(titleOf()))
  })

  it('O060 the close is the ghost neutral small close button', () => {
    renderModal()
    const close = buttonOf('Fechar')

    expect(close).toHaveClass('size-10', 'bg-subtle', 'text-action')
    expect(close).not.toHaveClass('bg-transparent')
    expect(close).toHaveTextContent('close')
    expect(parentOf(close)).toBe(headerOf())
  })

  it('O061 tabs sit right below the header in a 40px band padded 24 sideways', () => {
    renderModal({ children: body, tabs })

    expect(tabsOf()).toHaveClass('h-10', 'px-6')
    expect(headerOf().nextElementSibling).toBe(tabsOf())
    expect(tabsOf().nextElementSibling).toBe(bodyOf())
  })

  it('O061 without tabs there is no band between header and body', () => {
    renderModal({ children: body })

    expect(headerOf().nextElementSibling).toBe(bodyOf())
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument()
  })

  it('O062 dividers is false by default: no lines', () => {
    renderModal({ children: body, ...actions })

    expect(headerOf()).not.toHaveClass('border-b')
    expect(footerOf()).not.toHaveClass('border-t')
  })

  it('O062 dividers draws border-default under the header and over the footer', () => {
    renderModal({ children: body, dividers: true, ...actions })

    expect(headerOf()).toHaveClass('border-b', 'border-default')
    expect(footerOf()).toHaveClass('border-t', 'border-default')
  })

  it('O062 with tabs the top divider moves under the tabs band', () => {
    renderModal({ children: body, dividers: true, tabs, ...actions })

    expect(tabsOf()).toHaveClass('border-b', 'border-default')
    expect(headerOf()).not.toHaveClass('border-b')
  })

  it('O063 the body is padded 16/24/24/24, 16px apart, and scrolls on its own', () => {
    renderModal({ children: body, ...actions })

    expect(bodyOf()).toHaveClass(
      'pt-4',
      'px-6',
      'pb-6',
      'gap-4',
      'overflow-y-auto',
      'scrollbar',
      'flex-1',
      'min-h-0'
    )
    expect(headerOf()).toHaveClass('shrink-0')
    expect(footerOf()).toHaveClass('shrink-0')
    expect(dialogOf()).toHaveClass('overflow-hidden', 'flex-col')
  })

  it('O064 the footer is padded 16/24/24/24 with tertiary, spacer, secondary, primary', () => {
    renderModal({ ...actions })
    const footer = footerOf()
    const [tertiary, spacer, secondary, primary] = Array.from(footer.children)

    expect(footer).toHaveClass('pt-4', 'px-6', 'pb-6', 'gap-2', 'flex')
    expect(tertiary).toBe(buttonOf('Limpar'))
    expect(spacer).toHaveClass('flex-1')
    expect(secondary).toBe(buttonOf('Cancelar'))
    expect(primary).toBe(buttonOf('Salvar'))
    expect(buttonOf('Limpar')).toHaveClass('h-10', 'bg-transparent')
    expect(buttonOf('Cancelar')).toHaveClass('h-10', 'bg-subtle')
    expect(buttonOf('Salvar')).toHaveClass('h-10', 'bg-action-primary')
  })

  it('ST53 the primary action is neutral by default and accent when asked', () => {
    const { rerender } = renderModal({ primaryAction: actions.primaryAction })
    expect(buttonOf('Salvar')).toHaveClass('bg-action-primary')

    rerender(
      <Modal
        open
        primaryAction={{ ...actions.primaryAction, color: 'accent' }}
        title={TITLE}
      />
    )
    expect(buttonOf('Salvar')).toHaveClass('bg-accent-solid')
  })

  it('O064 the actions call their handlers', async () => {
    const user = userEvent.setup()
    const onPrimary = jest.fn()
    const onSecondary = jest.fn()
    const onTertiary = jest.fn()
    renderModal({
      primaryAction: { label: 'Salvar', onClick: onPrimary },
      secondaryAction: { label: 'Cancelar', onClick: onSecondary },
      tertiaryAction: { label: 'Limpar', onClick: onTertiary }
    })

    await user.click(buttonOf('Salvar'))
    await user.click(buttonOf('Cancelar'))
    await user.click(buttonOf('Limpar'))
    expect(onPrimary).toHaveBeenCalledTimes(1)
    expect(onSecondary).toHaveBeenCalledTimes(1)
    expect(onTertiary).toHaveBeenCalledTimes(1)
  })

  it('O064 footer replaces the built footer', () => {
    renderModal({ ...actions, footer: <Button>Concluir</Button> })

    expect(buttonOf('Concluir')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Salvar' })).toBeNull()
  })

  it('O064 without actions or footer there is no footer', () => {
    renderModal({ children: body })

    expect(bodyOf().nextElementSibling).toBeNull()
  })

  it('O065 fullScreen fills the screen without radius or shadow', () => {
    renderModal({ size: 'fullScreen' })

    expect(rootOf()).toHaveClass('p-0')
    expect(rootOf()).not.toHaveClass('p-6')
    expect(dialogOf()).toHaveClass('h-full', 'w-full', 'rounded-none')
    expect(dialogOf()).toHaveClass('shadow-none')
    expect(dialogOf()).not.toHaveClass('rounded-2xl')
    expect(dialogOf()).not.toHaveClass('shadow-elevation-deep-high-bottom')
    expect(dialogOf()).not.toHaveClass('max-w-140')
  })

  it('O065 fullScreen header 8/16 gap 8 with an f1 title; tabs 16; body 16', () => {
    renderModal({ children: body, size: 'fullScreen', tabs })

    expect(headerOf()).toHaveClass('px-4', 'py-2', 'gap-2')
    expect(headerOf()).not.toHaveClass('pt-6')
    expect(titleOf()).toHaveClass('font-medium', 'text-size-100')
    expect(titleOf()).not.toHaveClass('text-size-200')
    expect(tabsOf()).toHaveClass('h-10', 'px-4')
    expect(tabsOf()).not.toHaveClass('px-6')
    expect(bodyOf()).toHaveClass('p-4')
    expect(bodyOf()).not.toHaveClass('px-6')
  })

  it('O065 fullScreen footer is a column: medium primary full width above the ghost secondary', () => {
    renderModal({
      primaryAction: actions.primaryAction,
      secondaryAction: actions.secondaryAction,
      size: 'fullScreen'
    })
    const footer = footerOf()

    expect(footer).toHaveClass('flex-col', 'pt-3', 'px-4', 'pb-6', 'gap-2')
    expect(footer).toHaveClass('*:w-full')
    expect(Array.from(footer.children)).toEqual([
      buttonOf('Salvar'),
      buttonOf('Cancelar')
    ])
    expect(buttonOf('Salvar')).toHaveClass('h-12', 'bg-action-primary')
    expect(buttonOf('Cancelar')).toHaveClass('h-12', 'bg-subtle')
  })

  it('O066 the panel is a labelled modal dialog, described only by a description', () => {
    const { unmount } = renderModal({ description: 'Descrição exemplo' })

    expect(dialogOf()).toHaveAttribute('aria-modal', 'true')
    expect(dialogOf()).toHaveAttribute('aria-labelledby', titleOf().id)
    expect(dialogOf()).toHaveAccessibleDescription('Descrição exemplo')
    unmount()

    renderModal()
    expect(dialogOf()).not.toHaveAttribute('aria-describedby')
  })

  it('O066 Esc, the close button and the scrim call onClose', async () => {
    const user = userEvent.setup()
    const onClose = jest.fn()
    renderModal({ onClose })
    await waitFor(() => expect(dialogOf()).toHaveFocus())

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
    await user.click(buttonOf('Fechar'))
    expect(onClose).toHaveBeenCalledTimes(2)
    await user.click(overlayOf())
    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it('O066 focus is trapped and returns to the trigger on close', async () => {
    const user = userEvent.setup()
    const Harness = () => {
      const [open, setOpen] = useState(false)
      return (
        <>
          <Button onClick={() => setOpen(true)}>Abrir modal</Button>
          <Modal
            onClose={() => setOpen(false)}
            open={open}
            primaryAction={{ label: 'Salvar' }}
            title={TITLE}
          />
        </>
      )
    }
    render(<Harness />)

    await user.click(buttonOf('Abrir modal'))
    await waitFor(() => expect(dialogOf()).toHaveFocus())
    await user.tab()
    expect(buttonOf('Fechar')).toHaveFocus()
    await user.tab()
    expect(buttonOf('Salvar')).toHaveFocus()
    await user.tab()
    expect(buttonOf('Fechar')).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(buttonOf('Abrir modal')).toHaveFocus()
  })

  it('L4A fullScreen puts the tertiary last, transparent medium full width', () => {
    renderModal({ ...actions, size: 'fullScreen' })

    expect(Array.from(footerOf().children)).toEqual([
      buttonOf('Salvar'),
      buttonOf('Cancelar'),
      buttonOf('Limpar')
    ])
    expect(buttonOf('Limpar')).toHaveClass('h-12', 'bg-transparent')
    expect(footerOf()).toHaveClass('*:w-full')
  })

  it('L4A closed renders nothing; first focus goes to the first body field', async () => {
    const { unmount } = renderModal({ open: false })
    expect(screen.queryByRole('dialog')).toBeNull()
    unmount()

    renderModal({
      children: (
        <>
          <input aria-label="Código" disabled />
          <input aria-label="Nome do grupo" />
        </>
      )
    })
    await waitFor(() =>
      expect(
        screen.getByRole('textbox', { name: 'Nome do grupo' })
      ).toHaveFocus()
    )
  })

  it.each(['medium', 'fullScreen'] as const)(
    'R103 the %s header centres title and close on the cross axis',
    size => {
      renderModal({ size })

      expect(headerOf()).toHaveClass('flex', 'items-center')
      expect(headerOf()).not.toHaveClass('items-start')
    }
  )
  it.each(['medium', 'large', 'xLarge'] as const)(
    'T023 Mobile: %s takes the full-screen frame, header, f1 title, body and column footer',
    size => {
      renderModal({ ...actions, children: body, size, tabs })

      expect(rootOf()).toHaveClass('p-6', 'mobile-only:p-0')
      expect(dialogOf()).toHaveClass(
        'mobile-only:h-full',
        'mobile-only:max-w-none',
        'mobile-only:rounded-none',
        'mobile-only:shadow-none'
      )
      expect(headerOf()).toHaveClass(
        'mobile-only:gap-2',
        'mobile-only:px-4',
        'mobile-only:py-2'
      )
      expect(titleOf()).toHaveClass(
        'mobile-only:text-size-100',
        'mobile-only:font-medium'
      )
      expect(tabsOf()).toHaveClass('mobile-only:px-4')
      expect(bodyOf()).toHaveClass('mobile-only:p-4')
      expect(footerOf()).toHaveClass(
        'mobile-only:flex-col',
        'mobile-only:pt-3',
        'mobile-only:px-4',
        'mobile-only:pb-6',
        'mobile-only:*:w-full'
      )
      expect(footerOf().querySelector('[aria-hidden="true"]')).toHaveClass(
        'mobile-only:hidden'
      )
    }
  )

  it('T023 fullScreen needs no Mobile override', () => {
    renderModal({ ...actions, children: body, size: 'fullScreen' })

    expect(dialogOf()).toHaveClass('h-full', 'rounded-none', 'shadow-none')
    expect(dialogOf()).not.toHaveClass('mobile-only:rounded-none')
  })

  it('R205 Painel: the footer row keeps tertiary, spacer, secondary, primary Small and hides below 768', () => {
    renderModal({ ...actions })
    const footer = footerOf()
    const [tertiary, spacer, secondary, primary] = Array.from(footer.children)

    expect(footer).toHaveClass('flex', 'mobile-only:hidden')
    expect(tertiary).toBe(buttonOf('Limpar'))
    expect(spacer).toHaveClass('flex-1')
    expect(secondary).toBe(buttonOf('Cancelar'))
    expect(primary).toBe(buttonOf('Salvar'))
    ;['Limpar', 'Cancelar', 'Salvar'].forEach(name =>
      expect(buttonOf(name)).toHaveClass('h-10')
    )
    expect(screen.getAllByRole('button', { name: 'Salvar' })).toHaveLength(1)
  })

  it('R205 Mobile: Medium primary, secondary and tertiary stacked full width', () => {
    widthSheet.textContent = MOBILE_SHEET
    renderModal({ ...actions, size: 'large' })
    const footer = footerOf()

    expect(footer).toHaveClass('hidden', 'mobile-only:flex', 'flex-col')
    expect(footer).toHaveClass('gap-2', 'pt-3', 'px-4', 'pb-6', '*:w-full')
    expect(Array.from(footer.children)).toEqual([
      buttonOf('Salvar'),
      buttonOf('Cancelar'),
      buttonOf('Limpar')
    ])
    expect(buttonOf('Salvar')).toHaveClass('h-12', 'bg-action-primary')
    expect(buttonOf('Cancelar')).toHaveClass('h-12', 'bg-subtle')
    expect(buttonOf('Limpar')).toHaveClass('h-12', 'bg-transparent')
    expect(screen.getAllByRole('button', { name: 'Salvar' })).toHaveLength(1)
  })

  it.each([
    ['Painel', PAINEL_SHEET, ['Fechar', 'Limpar', 'Cancelar', 'Salvar']],
    ['Mobile', MOBILE_SHEET, ['Fechar', 'Salvar', 'Cancelar', 'Limpar']]
  ])(
    'R205 %s: Tab follows the visual order of the shown footer',
    async (_width, sheet, order) => {
      const user = userEvent.setup()
      widthSheet.textContent = sheet
      renderModal({ ...actions })
      await waitFor(() => expect(dialogOf()).toHaveFocus())

      for (const name of order) {
        await user.tab()
        expect(buttonOf(name)).toHaveFocus()
      }
      await user.tab()
      expect(buttonOf('Fechar')).toHaveFocus()
    }
  )

  it('R205 a custom footer stays single; dividers line both built footers', () => {
    const { unmount } = renderModal({
      ...actions,
      footer: <Button>Concluir</Button>
    })
    expect(dialogOf().querySelectorAll('.mobile-only\\:flex')).toHaveLength(0)
    expect(buttonOf('Concluir').parentElement).not.toHaveClass(
      'mobile-only:hidden'
    )
    unmount()

    renderModal({ ...actions, dividers: true })
    const footers = dialogOf().querySelectorAll('.border-t')
    expect(footers).toHaveLength(2)
    footers.forEach(footer => expect(footer).toHaveClass('border-default'))
  })
})
