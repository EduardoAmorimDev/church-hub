import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MAX_REASON_LENGTH, RefuseRequest } from './RefuseRequest'
import { RequestsDrawer } from '../RequestsDrawer'

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  ...jest.requireActual('~/test/navigation').fakeNavigation
}))

import { setUrl } from '~/test/navigation'
import { FAKE_CHANGES, fakeRequest } from '~/test/requests'
import { fakeRequestsApi } from '~/test/requestsApi'
import type { ChangeRequest, RequestChange } from '~/types/requests'

const REASONS = [
  'O dado informado não existe',
  'Pedido duplicado',
  'Precisa falar com a secretaria'
]
// why: distinct first names, so the text shows whose it is.
const person = fakeRequest(1, {
  titulo: 'Fulana Exemplo',
  solicitante: { nome: 'Fulana Exemplo', propriaPessoa: true }
})
const group = fakeRequest(2, {
  tipo: 'gc',
  titulo: 'GC Exemplo 1',
  solicitante: { nome: 'Beltrana Exemplo', propriaPessoa: false },
  alteracoes: [FAKE_CHANGES.diaHorario]
})

function setup(
  request: ChangeRequest = person,
  changes: RequestChange[] = request.alteracoes
) {
  const onClose = jest.fn()
  const onConfirm = jest.fn()
  render(
    <RefuseRequest
      changes={changes}
      onClose={onClose}
      onConfirm={onConfirm}
      request={request}
      viewport="desktop"
    />
  )
  return { onClose, onConfirm, user: userEvent.setup() }
}

const field = () => screen.getByRole('textbox', { name: 'Motivo' })

/** why: the Modal draws its footer twice, one hidden by CSS at each width;
 * the first is the row of tablet and desktop. */
const footerButton = (name: string) => {
  const [button] = screen.getAllByRole('button', { name })
  if (!button) throw new Error(`no ${name}`)
  return button
}

const follows = (a: Element, b: Element) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)

describe('RefuseRequest', () => {
  it('CR46 shows the title, the text, the field and the two buttons', async () => {
    const { onClose, onConfirm, user } = setup()
    const dialog = screen.getByRole('dialog', {
      name: 'Recusar alteração de telefone?'
    })

    const text = within(dialog).getByText('Fulana vê o motivo no app.')
    expect(field()).toHaveAttribute('placeholder', 'Escreva o motivo')
    expect(dialog).not.toHaveTextContent('*')
    expect(screen.queryByText('Escreva o motivo')).toBeNull()
    expect(follows(footerButton('Cancelar'), footerButton('Recusar'))).toBe(
      true
    )
    const chip = within(dialog).getByRole('button', { name: REASONS[0] })
    expect(follows(text, field())).toBe(true)
    expect(follows(field(), chip)).toBe(true)
    expect(follows(chip, footerButton('Cancelar'))).toBe(true)

    await user.type(field(), '  O telefone é de outra pessoa ')
    await user.click(footerButton('Recusar'))
    expect(onConfirm).toHaveBeenCalledWith('O telefone é de outra pessoa')

    await user.click(footerButton('Cancelar'))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it.each(REASONS)('CR47 the chip "%s" fills the field', async reason => {
    const { user } = setup()
    await user.type(field(), 'texto anterior')

    await user.click(screen.getByRole('button', { name: reason }))

    expect(field()).toHaveValue(reason)
  })

  it.each([
    ['empty', ''],
    ['only spaces', '   ']
  ])(
    'CR48 %s sends nothing, shows the error and focuses the field',
    async (_case, text) => {
      const { onConfirm, user } = setup()
      if (text) await user.type(field(), text)

      await user.click(footerButton('Recusar'))

      expect(onConfirm).not.toHaveBeenCalled()
      expect(field()).toBeInvalid()
      expect(field()).toHaveAccessibleDescription('Escreva o motivo')
      expect(field()).toHaveFocus()
      expect(screen.queryByRole('alert')).toBeNull()

      await user.type(field(), 'a')
      expect(field()).toBeValid()
    }
  )

  it('CR73 several fields are counted, and a GC names who asked', () => {
    setup(group, [
      FAKE_CHANGES.telefone,
      FAKE_CHANGES.email,
      FAKE_CHANGES.endereco
    ])

    expect(
      screen.getByRole('dialog', { name: 'Recusar 3 alterações?' })
    ).toBeInTheDocument()
    expect(screen.getByText('Beltrana vê o motivo no app.')).toBeInTheDocument()
  })

  it('CR79 the field takes 280 characters and not 281', async () => {
    const { onConfirm, user } = setup()
    await user.click(field())
    await user.paste('a'.repeat(281))

    expect(MAX_REASON_LENGTH).toBe(280)
    expect(field()).toHaveValue('a'.repeat(280))
    await user.click(footerButton('Recusar'))
    expect(onConfirm).toHaveBeenCalledWith('a'.repeat(280))
  })
})

describe('RefuseRequest — on mobile', () => {
  afterEach(() => jest.restoreAllMocks())

  it('CR49 it is a bottom sheet with "Confirmar" over "Voltar", and no modal', async () => {
    setUrl('/home?drawer=requests')
    const api = fakeRequestsApi({ pending: [person] })
    jest.spyOn(global, 'fetch').mockImplementation(async (input, init) => {
      const answer = api.answer(input, init)
      if (!answer) throw new Error(`unexpected call ${String(input)}`)
      return answer
    })
    render(
      <div data-viewport="mobile">
        <RequestsDrawer role="admin" />
      </div>
    )
    const user = userEvent.setup()
    await user.click(
      await screen.findByRole('button', {
        name: 'Recusar telefone de Fulana Exemplo'
      })
    )

    const sheet = screen.getByRole('dialog', {
      name: 'Recusar alteração de telefone?'
    })
    expect(sheet.querySelector('[data-sheet-grab]')).not.toBeNull()
    expect(sheet).not.toHaveClass('max-w-140')
    const confirm = within(sheet).getByRole('button', { name: 'Confirmar' })
    const back = within(sheet).getByRole('button', { name: 'Voltar' })
    expect(confirm.nextElementSibling).toBe(back)
    expect(confirm.parentElement).toHaveClass('flex-col', '*:w-full')
    expect(within(sheet).queryByRole('button', { name: 'Recusar' })).toBeNull()
    expect(within(sheet).queryByRole('button', { name: 'Cancelar' })).toBeNull()

    await user.click(confirm)
    expect(within(sheet).getByRole('textbox')).toHaveFocus()
    await user.click(back)
    expect(
      screen.queryByRole('dialog', { name: /^Recusar alteração/ })
    ).toBeNull()
    act(() => screen.getByRole('button', { name: 'Fechar' }).click())
  })
})
