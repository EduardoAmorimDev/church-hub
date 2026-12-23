import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ToastContainer, toast } from '@church/ui/molecules/Toast'
import { finishToastExits } from '~/test/toast'
import { NudgeHost } from './NudgeHost'
import {
  onNudgesSent,
  openNudge,
  resetNudges,
  submitNudge
} from '~/lib/nudgeStore'
import { farol, semear, vidaNova } from '~/test/nudge'

// why: full replacement — navigate wraps window.location; not available in jsdom test environment.
jest.mock('~/lib/navigate', () => ({ navigate: jest.fn() }))

const created = () =>
  new Response(JSON.stringify({ data: { idCobranca: 'cob-fake' } }), {
    status: 201,
    headers: { 'Content-Type': 'application/json' }
  })
const status = (code: number) =>
  new Response(code === 204 ? null : JSON.stringify({ message: 'boom' }), {
    status: code
  })

const nudgeCalls = () =>
  jest
    .mocked(global.fetch)
    .mock.calls.filter(([input]) => String(input) === '/api/nudges')

const nudgeBodies = () =>
  nudgeCalls().map(([, init]) => JSON.parse(String(init?.body)) as unknown)

/** why: the DS Modal renders the footer twice (split and full-screen), CSS picks one. */
const button = (name: string) => screen.getAllByRole('button', { name })[0]

function setup() {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
  render(
    <>
      <NudgeHost />
      <ToastContainer />
    </>
  )
  return user
}

/** why: react-toastify removes a toast on animationend, which jsdom never fires. */
function toastSpies() {
  const success = jest.spyOn(toast, 'success')
  const dismiss = jest.spyOn(toast, 'dismiss')
  const successId = () => success.mock.calls[0]?.[0].id
  return { success, dismiss, successId }
}

async function elapse(ms: number) {
  finishToastExits()
  await act(async () => {
    jest.advanceTimersByTime(ms)
  })
  finishToastExits()
}

beforeEach(() => {
  jest.useFakeTimers()
})

afterEach(() => {
  act(() => resetNudges())
  jest.clearAllTimers()
  jest.useRealTimers()
  jest.restoreAllMocks()
})

describe('NudgeHost — send with Desfazer', () => {
  it('C13 closes the modal, toasts with Desfazer and sends nothing for 3999ms', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async () => created())
    const user = setup()
    act(() => openNudge({ mode: 'single', targets: [farol] }))

    await user.click(button('Enviar cobrança'))

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(
      await screen.findByText('Cobrança enviada para Fulano de Teste.')
    ).toBeVisible()
    expect(screen.getByRole('button', { name: 'Desfazer' })).toBeVisible()
    await elapse(3999)
    expect(global.fetch).not.toHaveBeenCalled()
  })

  it.each([
    [[farol, semear, vidaNova], '3 líderes cobrados'],
    [[farol], '1 líder cobrado']
  ])('C14 batch toast for %#', async (targets, title) => {
    jest.spyOn(global, 'fetch').mockImplementation(async () => created())
    const user = setup()
    act(() => openNudge({ mode: 'batch', targets }))

    const count = targets.length
    await user.click(
      button(`Enviar ${count} ${count === 1 ? 'cobrança' : 'cobranças'}`)
    )

    expect(await screen.findByText(title)).toBeVisible()
  })

  it('C15 Desfazer inside the window cancels the send and closes the toast', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async () => created())
    const { dismiss, successId } = toastSpies()
    const user = setup()
    act(() => openNudge({ mode: 'single', targets: [farol] }))
    await user.click(button('Enviar cobrança'))

    await elapse(2000)
    await user.click(await screen.findByRole('button', { name: 'Desfazer' }))
    await elapse(10000)

    expect(global.fetch).not.toHaveBeenCalled()
    expect(successId()).toBeDefined()
    expect(dismiss).toHaveBeenCalledWith(successId())
  })

  it('C16 N9 at 4000ms closes the toast and posts one nudge per checked GC', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async () => created())
    const { dismiss, successId } = toastSpies()
    const user = setup()
    act(() => openNudge({ mode: 'batch', targets: [farol, vidaNova] }))
    await user.click(button('Enviar 2 cobranças'))
    await screen.findByText('2 líderes cobrados')

    await elapse(3999)
    expect(dismiss).not.toHaveBeenCalled()
    await elapse(1)
    expect(dismiss).toHaveBeenCalledWith(successId())

    await waitFor(() => expect(nudgeBodies()).toHaveLength(2))
    expect(nudgeBodies()).toEqual([
      {
        groupId: 'gc-fake-vida-nova',
        recipientIds: ['lider-fake-beltrana', 'lider-fake-sicrano'],
        message:
          'Oi, Beltrana e Sicrano! O relatório do GC Vida Nova de sábado (03/10) ainda não chegou. Consegue enviar até amanhã?'
      },
      {
        groupId: 'gc-fake-farol',
        recipientIds: ['lider-fake-fulano'],
        message:
          'Oi, Fulano! O relatório do GC Farol de terça (06/10) ainda não chegou. Consegue enviar até amanhã?'
      }
    ])
    nudgeCalls().forEach(([, init]) => expect(init?.method).toBe('POST'))
    const urls = jest.mocked(global.fetch).mock.calls.map(([u]) => String(u))
    expect(urls.some(url => url.includes('em-massa'))).toBe(false)
  })
})

describe('NudgeHost — a GC with two leaders', () => {
  it('N11 names every leader checked in the toast', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async () => created())
    const user = setup()
    act(() => openNudge({ mode: 'single', targets: [vidaNova] }))
    await user.click(button('Enviar cobrança'))

    expect(
      await screen.findByText(
        'Cobrança enviada para Beltrana Fictícia e Sicrano Fictício.'
      )
    ).toBeVisible()
  })

  it('N9 N11 N12 one leader left out gets nothing, and a failure keeps it so', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async () => status(500))
    const user = setup()
    act(() => openNudge({ mode: 'single', targets: [vidaNova] }))
    const field = screen.getByRole('textbox', { name: /Mensagem/ })
    await user.clear(field)
    await user.type(field, 'Texto editado')
    await user.click(
      screen.getByRole('checkbox', { name: 'Beltrana Fictícia' })
    )
    await user.click(button('Enviar cobrança'))

    expect(
      await screen.findByText('Cobrança enviada para Sicrano Fictício.')
    ).toBeVisible()
    await elapse(4000)
    await screen.findByRole('dialog', {
      name: 'Cobrar relatório · GC Vida Nova'
    })
    expect(nudgeBodies()).toEqual([
      {
        groupId: 'gc-fake-vida-nova',
        recipientIds: ['lider-fake-sicrano'],
        message: 'Texto editado'
      }
    ])
    expect(
      screen.getByRole('checkbox', { name: 'Beltrana Fictícia' })
    ).not.toBeChecked()
    expect(
      screen.getByRole('checkbox', { name: 'Sicrano Fictício' })
    ).toBeChecked()
    expect(screen.getByRole('textbox', { name: /Mensagem/ })).toHaveValue(
      'Texto editado'
    )
  })
})

describe('NudgeHost — failures reopen the modal', () => {
  it.each([500, 204, 'network'] as const)(
    'C19 a %s reopens the single modal with the alert and the edited text',
    async failure => {
      jest.spyOn(global, 'fetch').mockImplementation(async () => {
        if (failure === 'network') throw new TypeError('Failed to fetch')
        return status(failure)
      })
      const user = setup()
      act(() => openNudge({ mode: 'single', targets: [farol] }))
      const field = screen.getByRole('textbox', { name: /Mensagem/ })
      await user.clear(field)
      await user.type(field, 'Texto editado')
      await user.click(button('Enviar cobrança'))

      await elapse(4000)

      const dialog = await screen.findByRole('dialog', {
        name: 'Cobrar relatório · GC Farol'
      })
      expect(
        within(dialog).getByText(
          'Não foi possível enviar a cobrança. Tente de novo.'
        )
      ).toBeVisible()
      expect(
        within(dialog).getByRole('textbox', { name: /Mensagem/ })
      ).toHaveValue('Texto editado')
      expect(
        within(dialog).getByRole('checkbox', { name: 'Fulano de Teste' })
      ).toBeChecked()
      expect(
        screen.queryByRole('alert', { name: /Algo deu errado/ })
      ).toBeNull()

      jest.mocked(global.fetch).mockClear()
      const { success } = toastSpies()
      await user.click(button('Enviar cobrança'))
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(success).toHaveBeenCalledTimes(1)
      expect(global.fetch).not.toHaveBeenCalled()
    }
  )

  it('C20 a partial batch failure reopens with only the failed GCs', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async (_input, init) => {
      const body = JSON.parse(String(init?.body)) as { groupId: string }
      return body.groupId === 'gc-fake-semear' ? created() : status(500)
    })
    const user = setup()
    act(() => openNudge({ mode: 'batch', targets: [farol, semear, vidaNova] }))
    const field = screen.getByRole('textbox', { name: /Mensagem/ })
    await user.clear(field)
    await user.type(field, 'Oi, {{primeiro nome do líder}')
    await user.click(button('Enviar 3 cobranças'))
    await elapse(4000)

    const dialog = await screen.findByRole('dialog', { name: 'Cobrar 2 GCs' })
    expect(
      within(dialog).getByText(
        'Não foi possível enviar 2 cobranças. Tente de novo.'
      )
    ).toBeVisible()
    const boxes = within(dialog).getAllByRole('checkbox')
    expect(boxes.map(box => box.getAttribute('aria-label'))).toEqual([
      'GC Vida Nova',
      'GC Farol'
    ])
    boxes.forEach(box => expect(box).toBeChecked())
    expect(
      within(dialog).getByRole('textbox', { name: /Mensagem/ })
    ).toHaveValue('Oi, {primeiro nome do líder}')

    jest.mocked(global.fetch).mockClear()
    await user.click(button('Enviar 2 cobranças'))
    await elapse(4000)
    await waitFor(() => expect(nudgeBodies()).toHaveLength(2))
    expect(nudgeBodies()).toEqual([
      {
        groupId: 'gc-fake-vida-nova',
        recipientIds: ['lider-fake-beltrana', 'lider-fake-sicrano'],
        message: 'Oi, Beltrana e Sicrano'
      },
      {
        groupId: 'gc-fake-farol',
        recipientIds: ['lider-fake-fulano'],
        message: 'Oi, Fulano'
      }
    ])
  })
})

describe('NudgeHost — a GC nudged minutes ago (429)', () => {
  const answerBy = (codes: Record<string, number>) =>
    jest.spyOn(global, 'fetch').mockImplementation(async (_input, init) => {
      const { groupId } = JSON.parse(String(init?.body)) as { groupId: string }
      const code = codes[groupId] ?? 201
      return code === 201 ? created() : status(code)
    })

  it('says so, reads the list again and offers no retry', async () => {
    answerBy({ 'gc-fake-farol': 429 })
    const info = jest.spyOn(toast, 'info')
    const error = jest.spyOn(toast, 'error')
    const reread = jest.fn()
    const unsubscribe = onNudgesSent(reread)
    const user = setup()
    act(() => openNudge({ mode: 'single', targets: [farol] }))
    await user.click(button('Enviar cobrança'))
    await elapse(4000)

    await waitFor(() =>
      expect(info).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'O GC Farol acabou de ser cobrado.',
          description: 'Espere alguns minutos para cobrar de novo.'
        })
      )
    )
    expect(reread).toHaveBeenCalledTimes(1)
    expect(error).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).toBeNull()
    unsubscribe()
  })

  it('in a batch reopens only with what really failed', async () => {
    answerBy({
      'gc-fake-farol': 429,
      'gc-fake-semear': 429,
      'gc-fake-vida-nova': 500
    })
    const info = jest.spyOn(toast, 'info')
    const user = setup()
    act(() => openNudge({ mode: 'batch', targets: [farol, semear, vidaNova] }))
    await user.click(button('Enviar 3 cobranças'))
    await elapse(4000)

    const dialog = await screen.findByRole('dialog', { name: 'Cobrar 1 GC' })
    expect(within(dialog).getAllByRole('checkbox')).toHaveLength(1)
    expect(
      within(dialog).getByRole('checkbox', { name: 'GC Vida Nova' })
    ).toBeChecked()
    expect(info).toHaveBeenCalledWith(
      expect.objectContaining({ title: '2 GCs acabaram de ser cobrados.' })
    )
  })
})

describe('NudgeHost — N37: a failure while another modal is open', () => {
  async function failFarolBehindVidaNova() {
    jest.spyOn(global, 'fetch').mockImplementation(async () => status(500))
    const error = jest.spyOn(toast, 'error')
    const user = setup()
    act(() => openNudge({ mode: 'single', targets: [farol] }))
    await user.click(button('Enviar cobrança'))
    act(() => openNudge({ mode: 'single', targets: [vidaNova] }))
    const field = screen.getByRole('textbox', { name: /Mensagem/ })
    await user.clear(field)
    await user.type(field, 'Texto digitado')
    await elapse(4000)
    await waitFor(() => expect(error).toHaveBeenCalledTimes(1))
    return { error, user }
  }
  const expectModalUntouched = () => {
    expect(
      screen.getByRole('dialog', { name: 'Cobrar relatório · GC Vida Nova' })
    ).toBeVisible()
    expect(screen.getByRole('textbox', { name: /Mensagem/ })).toHaveValue(
      'Texto digitado'
    )
  }

  it('N37 keeps the modal and its text, and says which GC failed', async () => {
    const { error } = await failFarolBehindVidaNova()

    expectModalUntouched()
    expect(error).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Não foi possível enviar a cobrança do GC Farol.',
        action: expect.objectContaining({ label: 'Tentar novamente' })
      })
    )
  })

  it('N37 "Tentar novamente" sends the same nudge again and keeps the modal', async () => {
    const { user } = await failFarolBehindVidaNova()
    const first = nudgeBodies()
    expect(first).toHaveLength(1)
    jest.mocked(global.fetch).mockImplementation(async () => created())

    await user.click(await screen.findByText('Tentar novamente'))
    expectModalUntouched()
    expect(nudgeCalls()).toHaveLength(1)
    await elapse(4000)

    await waitFor(() => expect(nudgeCalls()).toHaveLength(2))
    expect(nudgeBodies()[1]).toEqual(first[0])
    expectModalUntouched()
  })

  it('N37 retries what failed in a batch while the list is still being read', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async (_input, init) => {
      const body = JSON.parse(String(init?.body)) as { groupId: string }
      return body.groupId === 'gc-fake-semear' ? created() : status(500)
    })
    const unsubscribe = onNudgesSent(() => new Promise(() => undefined))
    const user = setup()
    act(() => openNudge({ mode: 'batch', targets: [farol, semear] }))
    await user.click(button('Enviar 2 cobranças'))
    act(() => openNudge({ mode: 'single', targets: [vidaNova] }))
    await elapse(4000)

    await user.click(await screen.findByText('Tentar novamente'))
    await elapse(4000)

    await waitFor(() => expect(nudgeBodies()).toHaveLength(3))
    expect(nudgeBodies().slice(0, 2)).toContainEqual(nudgeBodies()[2])
    expect(nudgeBodies()[2]).toMatchObject({ groupId: 'gc-fake-farol' })
    unsubscribe()
  })

  it('N37 a GC nudged again by hand drops its failure toast and its retry', async () => {
    const { error } = await failFarolBehindVidaNova()
    const failure = error.mock.calls[0]?.[0]
    const dismiss = jest.spyOn(toast, 'dismiss')
    jest.mocked(global.fetch).mockImplementation(async () => created())

    act(() =>
      submitNudge({
        mode: 'single',
        targets: [farol],
        recipientIds: null,
        message: 'Mensagem fictícia'
      })
    )
    expect(dismiss).toHaveBeenCalledWith(failure?.id)
    act(() => failure?.action?.onClick())
    await elapse(4000)

    await waitFor(() => expect(nudgeCalls()).toHaveLength(2))
  })

  it.each([
    ['single', 'Enviar cobrança', 0],
    ['batch', 'Enviar 2 cobranças', 1]
  ] as const)(
    'N37 a retry with the same GC in the open %s modal nudges it once',
    async (mode, confirm, others) => {
      const { error, user } = await failFarolBehindVidaNova()
      const retry = error.mock.calls[0]?.[0].action?.onClick
      jest.mocked(global.fetch).mockClear()
      jest.mocked(global.fetch).mockImplementation(async () => created())
      act(() =>
        openNudge({
          mode,
          targets: mode === 'single' ? [farol] : [farol, semear]
        })
      )

      act(() => retry?.())
      await user.click(button(confirm))
      await elapse(4000)

      await waitFor(() => expect(nudgeCalls()).toHaveLength(1 + others))
      expect(
        nudgeBodies().filter(body =>
          JSON.stringify(body).includes('gc-fake-farol')
        )
      ).toHaveLength(1)
    }
  )

  it.each([
    ['single', 'Enviar cobrança', 0],
    ['batch', 'Enviar 2 cobranças', 1]
  ] as const)(
    'N37 a %s modal left open while the retry was accepted does not nudge the GC again',
    async (mode, confirm, others) => {
      const { error, user } = await failFarolBehindVidaNova()
      const info = jest.spyOn(toast, 'info')
      const retry = error.mock.calls[0]?.[0].action?.onClick
      const open = () =>
        act(() =>
          openNudge({
            mode,
            targets: mode === 'single' ? [farol] : [farol, semear]
          })
        )
      jest.mocked(global.fetch).mockClear()
      jest.mocked(global.fetch).mockImplementation(async () => created())
      open()
      act(() => retry?.())
      await elapse(4000)
      await waitFor(() => expect(nudgeCalls()).toHaveLength(1))

      await user.click(button(confirm))
      await elapse(4000)

      expect(nudgeCalls()).toHaveLength(1 + others)
      if (mode === 'single')
        expect(info).toHaveBeenCalledWith(
          expect.objectContaining({
            title: 'Estas cobranças já foram enviadas.'
          })
        )

      // invariant: a modal opened after the nudge may nudge again (RN-23).
      open()
      await user.click(button(confirm))
      await elapse(4000)
      await waitFor(() => expect(nudgeCalls()).toHaveLength(2 + 2 * others))
    }
  )

  it('N37 a second click on the retry does not send twice', async () => {
    const { error } = await failFarolBehindVidaNova()
    const retry = error.mock.calls[0]?.[0].action?.onClick
    jest.mocked(global.fetch).mockImplementation(async () => created())

    act(() => {
      retry?.()
      retry?.()
    })
    await elapse(4000)

    await waitFor(() => expect(nudgeCalls()).toHaveLength(2))
  })
})

describe('NudgeHost — accessibility', () => {
  it('C25 announces the send toast politely with a focusable Desfazer', async () => {
    jest.spyOn(global, 'fetch').mockImplementation(async () => created())
    const user = setup()
    act(() => openNudge({ mode: 'single', targets: [farol] }))
    await user.click(button('Enviar cobrança'))

    const text = await screen.findByText(
      'Cobrança enviada para Fulano de Teste.'
    )
    expect(text.closest('[role="status"]')).not.toBeNull()
    const undo = screen.getByRole('button', { name: 'Desfazer' })
    undo.focus()
    expect(undo).toHaveFocus()
  })

  it('C26 focuses the message on open and returns focus to the opener', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
    render(
      <>
        <button
          type="button"
          onClick={() => openNudge({ mode: 'single', targets: [farol] })}
        >
          Cobrar
        </button>
        <NudgeHost />
      </>
    )
    const opener = screen.getByRole('button', { name: 'Cobrar' })

    await user.click(opener)
    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: /Mensagem/ })).toHaveFocus()
    )
    await user.click(button('Cancelar'))

    await waitFor(() => expect(opener).toHaveFocus())
  })
})
