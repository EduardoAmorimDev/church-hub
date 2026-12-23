import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NudgeHost } from '~/app/(panel)/NudgeHost'
import { closeNudge, openNudge } from '~/lib/nudgeStore'
import { NUDGED } from '~/test/home'
import { farol, semear, vidaNova } from '~/test/nudge'

import type { NudgeTarget } from '~/types/nudge'

// why: full replacement — navigate wraps window.location; not available in jsdom test environment.
jest.mock('~/lib/navigate', () => ({ navigate: jest.fn() }))

const SINGLE_TEXT =
  'Oi, Fulano! O relatório do GC Farol de terça (06/10) ainda não chegou. Consegue enviar até amanhã?'

function openSingle() {
  render(<NudgeHost />)
  act(() => openNudge({ mode: 'single', targets: [farol] }))
}

function openBatch() {
  render(<NudgeHost />)
  act(() =>
    openNudge({
      mode: 'batch',
      targets: [farol, vidaNova, semear]
    })
  )
}

/** why: the DS Modal renders the footer twice (split and full-screen), CSS picks one. */
const buttons = (name: string) => screen.getAllByRole('button', { name })

const message = () =>
  screen.getByRole('textbox', { name: /Mensagem/ }) as HTMLTextAreaElement

const isBefore = (first: Element, second: Element) =>
  Boolean(
    first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING
  )

beforeEach(() => {
  jest.spyOn(global, 'fetch')
})

afterEach(() => {
  act(() => closeNudge())
  jest.restoreAllMocks()
})

describe('NudgeModal — single GC', () => {
  it('C1 opens a dialog titled "Cobrar relatório · GC Farol" with Fechar', () => {
    openSingle()

    const dialog = screen.getByRole('dialog', {
      name: 'Cobrar relatório · GC Farol'
    })
    expect(within(dialog).getByRole('button', { name: 'Fechar' })).toBeVisible()
  })

  it('C2 lists the leader as a checked recipient named after them', () => {
    openSingle()

    const recipient = screen.getByRole('checkbox', { name: 'Fulano de Teste' })
    expect(recipient).toBeChecked()
    const group = screen.getByRole('group', { name: 'Para' })
    expect(group).toContainElement(recipient)
    expect(within(group).getByText('Fulano de Teste')).toBeVisible()
  })

  it('C3 unchecking the recipient disables "Enviar cobrança"', async () => {
    const user = userEvent.setup()
    openSingle()
    buttons('Enviar cobrança').forEach(send => expect(send).toBeEnabled())

    await user.click(screen.getByRole('checkbox', { name: 'Fulano de Teste' }))

    buttons('Enviar cobrança').forEach(send => expect(send).toBeDisabled())
  })

  it('N13 prefills the message, caps it at 280 and shows counter and helper', () => {
    openSingle()

    expect(message()).toHaveValue(SINGLE_TEXT)
    expect(message()).toHaveAttribute('maxLength', '280')
    expect(screen.getByText(`${SINGLE_TEXT.length}/280`)).toBeVisible()
    expect(
      screen.getByText('Vai como notificação no app do líder.')
    ).toBeVisible()
  })

  it('C5 a blank message disables "Enviar cobrança", which carries the send icon', async () => {
    const user = userEvent.setup()
    openSingle()
    buttons('Enviar cobrança').forEach(send =>
      expect(send).toHaveTextContent('send')
    )

    await user.clear(message())
    await user.type(message(), '   ')

    buttons('Enviar cobrança').forEach(send => expect(send).toBeDisabled())
  })

  it.each(['Cancelar', 'Fechar', 'Escape'])(
    'C6 %s closes without any request and discards the text',
    async how => {
      const user = userEvent.setup()
      openSingle()
      await user.type(message(), ' extra')

      if (how === 'Escape') await user.keyboard('{Escape}')
      else await user.click(buttons(how)[0])

      expect(screen.queryByRole('dialog')).toBeNull()
      expect(global.fetch).not.toHaveBeenCalled()
      act(() => openNudge({ mode: 'single', targets: [farol] }))
      expect(message()).toHaveValue(SINGLE_TEXT)
    }
  )

  it('C24 is the DS medium modal (560px panel)', () => {
    openSingle()

    const panel = screen.getByRole('dialog')
    expect(
      panel.closest('.max-w-140') ?? panel.querySelector('.max-w-140')
    ).not.toBeNull()
  })
})

describe('NudgeModal — a GC with two leaders', () => {
  const openVidaNova = (extra: Partial<NudgeTarget> = {}) => {
    render(<NudgeHost />)
    act(() =>
      openNudge({ mode: 'single', targets: [{ ...vidaNova, ...extra }] })
    )
  }

  it('N6 lists both leaders checked, and sends while one is left', async () => {
    const user = userEvent.setup()
    openVidaNova()
    const group = screen.getByRole('group', { name: 'Para' })
    const boxes = within(group).getAllByRole('checkbox')

    expect(boxes).toHaveLength(2)
    boxes.forEach(box => expect(box).toBeChecked())
    expect(within(group).getByText('Beltrana Fictícia')).toBeVisible()
    expect(within(group).getByText('Sicrano Fictício')).toBeVisible()
    expect(isBefore(group, message())).toBe(true)

    await user.click(screen.getByRole('checkbox', { name: 'Sicrano Fictício' }))
    buttons('Enviar cobrança').forEach(send => expect(send).toBeEnabled())
    await user.click(
      screen.getByRole('checkbox', { name: 'Beltrana Fictícia' })
    )
    buttons('Enviar cobrança').forEach(send => expect(send).toBeDisabled())
  })

  it('N13 greets both by first name', () => {
    openVidaNova()

    expect(message()).toHaveValue(
      'Oi, Beltrana e Sicrano! O relatório do GC Vida Nova de sábado (03/10) ainda não chegou. Consegue enviar até amanhã?'
    )
  })

  it('N20 warns who nudged it today and when, above "Para", and still sends', () => {
    openVidaNova({ nudgedToday: NUDGED })

    const alert = screen.getByText('Cobrado hoje por Mentor Fictício às 14:32')
    expect(alert.closest('.bg-attention-subtle')).not.toBeNull()
    expect(isBefore(alert, screen.getByRole('group', { name: 'Para' }))).toBe(
      true
    )
    buttons('Enviar cobrança').forEach(send => expect(send).toBeEnabled())
  })

  it('N20 warns nothing for a GC not nudged today', () => {
    openVidaNova()

    expect(screen.queryByText(/Cobrado hoje/)).toBeNull()
  })
})

describe('NudgeModal — the measures of the design', () => {
  it('N27 sets the blocks 16 apart, the recipients 8 and the GCs 12', () => {
    openSingle()
    const recipients = screen.getByRole('group', { name: 'Para' })
    expect(recipients).toHaveClass('gap-2')
    expect(recipients.parentElement).toHaveClass('gap-4')

    act(() => openNudge({ mode: 'batch', targets: [farol, semear] }))
    expect(screen.getByRole('group', { name: 'GCs' })).toHaveClass('gap-3')
  })

  it('N28 pads the preview 12 with a 10 radius', () => {
    openBatch()

    expect(screen.getByRole('region', { name: 'Prévia' })).toHaveClass(
      'p-3',
      'rounded-10'
    )
  })

  it('N29 names the variables group without a visible title', () => {
    openBatch()

    expect(screen.getByRole('group', { name: 'Variáveis' })).toBeInTheDocument()
    expect(screen.getByText('Variáveis')).toHaveClass('sr-only')
  })

  it('N15 stacks GCs, message, variables and preview in this order', () => {
    openBatch()
    const blocks = [
      screen.getByRole('group', { name: 'GCs' }),
      message(),
      screen.getByRole('group', { name: 'Variáveis' }),
      screen.getByRole('region', { name: 'Prévia' })
    ]

    blocks.slice(1).forEach((block, index) => {
      const previous = blocks[index]
      expect(previous && isBefore(previous, block)).toBe(true)
    })
  })
})

describe('NudgeModal — batch', () => {
  it('C7 counts the GCs: "Cobrar 3 GCs" with 3 checkboxes', () => {
    openBatch()

    expect(screen.getByRole('dialog', { name: 'Cobrar 3 GCs' })).toBeVisible()
    expect(
      within(screen.getByRole('group', { name: 'GCs' })).getAllByRole(
        'checkbox'
      )
    ).toHaveLength(3)
  })

  it('N8 lists every GC checked, latest first, with label and late days', () => {
    openBatch()

    const boxes = within(
      screen.getByRole('group', { name: 'GCs' })
    ).getAllByRole('checkbox')
    expect(boxes).toHaveLength(3)
    boxes.forEach(box => expect(box).toBeChecked())
    expect(
      screen.getByText(
        'Atrasado há 4 dias · Beltrana Fictícia e Sicrano Fictício'
      )
    ).toBeVisible()
    expect(
      screen.getByText('Atrasado há 2 dias · Ciclano Exemplo')
    ).toBeVisible()
    expect(
      screen.getByText('Atrasado há 1 dia · Fulano de Teste')
    ).toBeVisible()
    expect(boxes.map(box => box.getAttribute('aria-label'))).toEqual([
      'GC Vida Nova',
      'GC Semear',
      'GC Farol'
    ])
    expect(
      boxes.map(box => {
        const row = box.closest('label')
        return row ? within(row).getByText(/^GC /).textContent : null
      })
    ).toEqual(['GC Vida Nova', 'GC Semear', 'GC Farol'])
  })

  it('N15 offers the four variables in order and inserts one at the cursor', async () => {
    const user = userEvent.setup()
    openBatch()
    expect(
      screen.getByText('As variáveis são trocadas pelos dados de cada GC.')
    ).toBeVisible()
    const variables = screen.getByRole('group', { name: 'Variáveis' })
    expect(
      within(variables)
        .getAllByRole('button')
        .map(button => button.textContent)
    ).toEqual([
      '{primeiro nome do líder}',
      '{GC}',
      '{dia da reunião}',
      '{data}'
    ])

    await user.clear(message())
    await user.type(message(), 'Oi, !')
    message().setSelectionRange(4, 4)
    await user.click(
      within(variables).getByRole('button', {
        name: '{primeiro nome do líder}'
      })
    )

    expect(message()).toHaveValue('Oi, {primeiro nome do líder}!')
  })

  it('C10 previews the first checked GC and follows edits and unchecks', async () => {
    const user = userEvent.setup()
    openBatch()
    const preview = () => screen.queryByRole('region', { name: 'Prévia' })

    expect(preview()).toHaveTextContent('Prévia para o GC Vida Nova')
    expect(preview()).toHaveTextContent(
      'Oi, Beltrana e Sicrano! O relatório do GC Vida Nova de sábado (03/10) ainda não chegou.'
    )

    await user.click(screen.getByRole('checkbox', { name: 'GC Vida Nova' }))
    expect(preview()).toHaveTextContent('Prévia para o GC Semear')

    await user.clear(message())
    await user.type(message(), 'Olá {{GC}')
    expect(preview()).toHaveTextContent('Olá Semear')

    await user.click(screen.getByRole('checkbox', { name: 'GC Semear' }))
    await user.click(screen.getByRole('checkbox', { name: 'GC Farol' }))
    expect(preview()).toBeNull()
  })

  it('C11 the primary counts the checked GCs and disables at 0 or blank', async () => {
    const user = userEvent.setup()
    openBatch()

    buttons('Enviar 3 cobranças').forEach(b => expect(b).toBeEnabled())
    await user.click(screen.getByRole('checkbox', { name: 'GC Semear' }))
    buttons('Enviar 2 cobranças').forEach(b => expect(b).toBeEnabled())
    await user.click(screen.getByRole('checkbox', { name: 'GC Farol' }))
    buttons('Enviar 1 cobrança').forEach(b => expect(b).toBeEnabled())

    await user.clear(message())
    buttons('Enviar 1 cobrança').forEach(b => expect(b).toBeDisabled())

    await user.type(message(), 'Oi')
    await user.click(screen.getByRole('checkbox', { name: 'GC Vida Nova' }))
    buttons('Enviar 0 cobranças').forEach(b => expect(b).toBeDisabled())
  })

  it('C27 names each GC checkbox after its label', () => {
    openBatch()

    expect(screen.getByRole('checkbox', { name: 'GC Vida Nova' })).toBeVisible()
    expect(screen.getByRole('checkbox', { name: 'GC Semear' })).toBeVisible()
    expect(screen.getByRole('checkbox', { name: 'GC Farol' })).toBeVisible()
  })
})

describe('NudgeModal — the counter', () => {
  it('counts a variable inserted by its chip', async () => {
    openBatch()
    await userEvent.clear(message())
    await userEvent.click(screen.getByRole('button', { name: '{GC}' }))

    expect(message()).toHaveValue('{GC}')
    expect(screen.getByText('4/280')).toBeVisible()
  })
})
