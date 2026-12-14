import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NudgeHost } from '../NudgeHost'
import { closeNudge, openNudge } from '~/lib/nudgeStore'
import { farol, semear, semRelatorio, vidaNova } from '~/test/nudge'

// why: full replacement — navigate wraps window.location; not available in jsdom test environment.
jest.mock('~/lib/navigate', () => ({ navigate: jest.fn() }))

const SINGLE_TEXT =
  'Oi, Fulano! O relatório do GC Farol ainda não chegou. Consegue enviar até amanhã?'

function openSingle() {
  render(<NudgeHost />)
  act(() => openNudge({ mode: 'single', targets: [farol] }))
}

function openBatch() {
  render(<NudgeHost />)
  act(() =>
    openNudge({
      mode: 'batch',
      targets: [farol, semRelatorio, vidaNova, semear]
    })
  )
}

/** why: the DS Modal renders the footer twice (split and full-screen), CSS picks one. */
const buttons = (name: string) => screen.getAllByRole('button', { name })

const message = () =>
  screen.getByRole('textbox', { name: /Mensagem/ }) as HTMLTextAreaElement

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

  it('C4 prefills the message, caps it at 280 and shows counter and helper', () => {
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

describe('NudgeModal — batch', () => {
  it('C7 counts only GCs with a report: "Cobrar 3 GCs" with 3 checkboxes', () => {
    openBatch()

    expect(screen.getByRole('dialog', { name: 'Cobrar 3 GCs' })).toBeVisible()
    expect(
      within(screen.getByRole('group', { name: 'GCs' })).getAllByRole(
        'checkbox'
      )
    ).toHaveLength(3)
  })

  it('C8 lists every GC checked, latest first, with label and late days', () => {
    openBatch()

    const boxes = within(
      screen.getByRole('group', { name: 'GCs' })
    ).getAllByRole('checkbox')
    expect(boxes).toHaveLength(3)
    boxes.forEach(box => expect(box).toBeChecked())
    expect(
      screen.getByText('Atrasado há 4 dias · Beltrana Fictícia')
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

  it('C9 offers the two variables and inserts one at the cursor', async () => {
    const user = userEvent.setup()
    openBatch()
    expect(
      screen.getByText('As variáveis são trocadas pelos dados de cada GC.')
    ).toBeVisible()
    const variables = screen.getByRole('group', { name: 'Variáveis' })

    await user.clear(message())
    await user.type(message(), 'Oi, !')
    message().setSelectionRange(4, 4)
    await user.click(
      within(variables).getByRole('button', {
        name: '{primeiro nome do líder}'
      })
    )

    expect(message()).toHaveValue('Oi, {primeiro nome do líder}!')
    expect(
      within(variables).getByRole('button', { name: '{GC}' })
    ).toBeVisible()
  })

  it('C10 previews the first checked GC and follows edits and unchecks', async () => {
    const user = userEvent.setup()
    openBatch()
    const preview = () => screen.queryByRole('region', { name: 'Prévia' })

    expect(preview()).toHaveTextContent('Prévia para o GC Vida Nova')
    expect(preview()).toHaveTextContent(
      'Oi, Beltrana! O relatório do GC Vida Nova ainda não chegou.'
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
