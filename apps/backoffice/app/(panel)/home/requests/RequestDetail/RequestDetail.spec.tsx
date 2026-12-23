import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RequestsDrawer } from '../RequestsDrawer'
import type { ChangeRequest, RequestField } from '~/types/requests'

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  ...jest.requireActual('~/test/navigation').fakeNavigation
}))

jest.mock('@church/ui/molecules/Toast', () => ({
  ...jest.requireActual('@church/ui/molecules/Toast'),
  toast: {
    success: jest.fn(jest.requireActual('~/test/toast').openAtOnce),
    error: jest.fn(),
    dismiss: jest.fn()
  }
}))

import { toast } from '@church/ui/molecules/Toast'
import { resetRequestHolds } from '~/lib/requestsStore'
import { currentHref, setUrl } from '~/test/navigation'
import { FAKE_CHANGES, fakeRequest, fakeRequestDetail } from '~/test/requests'
import {
  decisionOf,
  fakeRequestsApi,
  json,
  noContent,
  type FakeRequestsApi
} from '~/test/requestsApi'

const NOW = new Date('2026-12-15T15:00:00Z')
const THREE: RequestField[] = ['telefone', 'dataNascimento', 'endereco']
const LABELS = ['Telefone', 'Nascimento', 'Endereço']

const PENDING: ChangeRequest[] = [
  fakeRequest(1),
  fakeRequest(2, { alteracoes: [FAKE_CHANGES.profissao] }),
  fakeRequest(3, { alteracoes: THREE.map(field => FAKE_CHANGES[field]) }),
  fakeRequest(4)
]

let api: FakeRequestsApi
const scrolled = jest.fn<void, [Element]>()

beforeAll(() => {
  // why: jsdom has no layout, so it does not implement scrollIntoView.
  Element.prototype.scrollIntoView = function scrollIntoView() {
    scrolled(this)
  }
})

beforeEach(() => {
  jest.useFakeTimers({ now: NOW })
  jest.clearAllMocks()
  api = fakeRequestsApi({ pending: PENDING })
  jest.spyOn(global, 'fetch').mockImplementation(async (input, init) => {
    const answer = api.answer(input, init)
    if (!answer) throw new Error(`unexpected call ${String(input)}`)
    return answer
  })
})

afterEach(() => {
  act(() => resetRequestHolds())
  jest.clearAllTimers()
  jest.useRealTimers()
  jest.restoreAllMocks()
})

const advance = (ms: number) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(ms)
  })

async function setup(id: string | null = 'sol-fake-03') {
  setUrl(`/home?drawer=requests${id ? `&detail=${id}` : ''}`)
  render(<RequestsDrawer role="admin" />)
  await advance(0)
  return userEvent.setup({ advanceTimers: ms => jest.advanceTimersByTime(ms) })
}

const detail = () =>
  screen.getByRole('dialog', { name: 'Detalhes da solicitação' })
const inDetail = () => within(detail())
const button = (name: string | RegExp) =>
  inDetail().getByRole('button', { name })
const blockOf = (field: RequestField) => {
  const block = detail().querySelector(`[data-field="${field}"]`)
  if (!(block instanceof HTMLElement)) throw new Error(`no block ${field}`)
  return block
}
const boxOf = (label: string) =>
  inDetail().getByRole('checkbox', { name: `${label} de Pessoa Exemplo 03` })
// why: an icon's glyph is its ligature name in an aria-hidden node, which
// `textContent` would read as part of the label.
const labelOf = (element: HTMLElement) =>
  [...element.childNodes]
    .filter(
      node =>
        !(
          node instanceof Element && node.getAttribute('aria-hidden') === 'true'
        )
    )
    .map(node => node.textContent)
    .join('')
const footerTexts = () => {
  const footer = button(/^Recusar/).parentElement
  if (!footer) throw new Error('no footer')
  return within(footer).getAllByRole('button').map(labelOf)
}
const valueOf = (label: string) =>
  inDetail().getByText(label).nextElementSibling
const detailParam = () =>
  new URL(currentHref(), 'http://localhost').searchParams.get('detail')
const follows = (a: Element, b: Element) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)

const successToast = () => {
  const call = jest.mocked(toast.success).mock.calls.at(-1)?.[0]
  if (!call) throw new Error('no success toast')
  return call
}

const bodies = () => api.posts().map(({ body }) => JSON.parse(body ?? 'null'))

async function giveReason(user: ReturnType<typeof userEvent.setup>) {
  const modal = screen.getByRole('dialog', { name: /^Recusar/ })
  await user.click(
    within(modal).getByRole('button', { name: 'Pedido duplicado' })
  )
  // why: the Modal draws its footer twice, one hidden by CSS at each width.
  const [confirm] = within(modal).getAllByRole('button', { name: 'Recusar' })
  if (!confirm) throw new Error('no confirm button')
  await user.click(confirm)
  await advance(0)
}

describe('RequestDetail — navigation', () => {
  it('CR35 "Revisar 3 campos" swaps the content of the same drawer, and Voltar comes back', async () => {
    const user = await setup(null)
    const panel = screen.getByRole('dialog', { name: 'Solicitações' })
    await user.click(
      within(panel).getByRole('button', { name: /^Revisar 3 campos/ })
    )
    await advance(0)

    expect(detail()).toBe(panel)
    expect(currentHref()).toBe('/home?drawer=requests&detail=sol-fake-03')
    expect(inDetail().getByText('3 de 4')).toBeInTheDocument()
    for (const name of [
      'Voltar',
      'Solicitação anterior',
      'Próxima solicitação',
      'Fechar'
    ])
      expect(button(name)).toBeInTheDocument()
    expect(panel.contains(document.activeElement)).toBe(true)

    await user.click(button('Voltar'))
    await advance(0)

    expect(currentHref()).toBe('/home?drawer=requests')
    expect(screen.getByRole('dialog', { name: 'Solicitações' })).toBe(panel)
    expect(
      within(panel).getByRole('button', { name: /^Revisar 3 campos/ })
    ).toHaveFocus()
  })

  it('CR44 ‹ › walk the list in its order and stop at both ends', async () => {
    const user = await setup('sol-fake-01')
    const visited = [detailParam()]
    expect(inDetail().getByText('1 de 4')).toBeInTheDocument()
    expect(button('Solicitação anterior')).toBeDisabled()

    for (let step = 0; step < 3; step++) {
      await user.click(button('Próxima solicitação'))
      await advance(0)
      visited.push(detailParam())
    }

    expect(visited).toEqual([1, 2, 3, 4].map(n => `sol-fake-0${n}`))
    expect(inDetail().getByText('4 de 4')).toBeInTheDocument()
    expect(button('Próxima solicitação')).toBeDisabled()
    expect(button('Solicitação anterior')).toBeEnabled()
  })

  it('CR45 a request that does not exist goes back to the list, with the toast', async () => {
    await setup('sol-fake-99')
    await advance(0)

    expect(currentHref()).toBe('/home?drawer=requests')
    expect(screen.getByText('Pendentes · 4')).toBeInTheDocument()
    expect(toast.error).toHaveBeenCalledTimes(1)
    expect(toast.error).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Solicitação não encontrada.' })
    )
  })

  it('CR70 shows a spinner while it loads', async () => {
    api.routes.detail = () => new Promise<Response>(() => {})
    await setup()

    expect(
      inDetail().getByRole('status', { name: /Carregando/ })
    ).toBeInTheDocument()
    expect(inDetail().queryByRole('button', { name: /Aprovar/ })).toBeNull()
  })

  it('CR70 an error can be retried, and only the detail is read again', async () => {
    const works = api.routes.detail
    api.routes.detail = () => json({}, 500)
    const user = await setup()

    expect(
      inDetail().getByRole('heading', { name: 'Não foi possível carregar' })
    ).toBeInTheDocument()
    api.routes.detail = works
    await user.click(button('Tentar novamente'))
    await advance(0)

    expect(api.details()).toHaveLength(2)
    expect(api.lists('pending')).toHaveLength(1)
    expect(api.lists('decided')).toHaveLength(1)
    expect(
      inDetail().getByRole('heading', { name: 'Pessoa Exemplo 03' })
    ).toBeInTheDocument()
  })
})

describe('RequestDetail — the content', () => {
  it('CR36 identifies the request above the changes', async () => {
    api.routes.detail = () =>
      json({
        data: fakeRequestDetail(3, {
          ...PENDING[2],
          enviadaEm: '2026-12-13T00:14:00.000Z'
        })
      })
    await setup()

    const name = inDetail().getByRole('heading', { name: 'Pessoa Exemplo 03' })
    expect(inDetail().getByText('P0')).toBeInTheDocument()
    expect(inDetail().getByText('Pendente')).toBeInTheDocument()
    expect(inDetail().getByText('Membro · GC Exemplo 1')).toBeInTheDocument()
    expect(valueOf('Tipo')).toHaveTextContent('Alteração de perfil')
    expect(valueOf('Enviada em')).toHaveTextContent('12/12/2026 às 21h14')
    expect(valueOf('Origem')).toHaveTextContent('App IBFC')
    expect(
      follows(name, inDetail().getByRole('heading', { name: 'Alterações' }))
    ).toBe(true)
  })

  it('CR36 a GC is an "Edição de GC", and without subtitulo there is no line', async () => {
    api.routes.detail = () =>
      json({
        data: fakeRequestDetail(2, {
          tipo: 'gc',
          titulo: 'GC Exemplo 1',
          alteracoes: [FAKE_CHANGES.diaHorario],
          subtitulo: null
        })
      })
    await setup('sol-fake-02')

    expect(valueOf('Tipo')).toHaveTextContent('Edição de GC')
    expect(inDetail().queryByText(/^Membro/)).toBeNull()
  })

  it('CR94 the identity is a framed panel beside the attributes', async () => {
    await setup()
    const identity = inDetail().getByRole('region', { name: 'Identificação' })
    const [person, attributes] = identity.children

    expect(identity).toHaveClass(
      'border',
      'border-default',
      'tablet-up:grid-cols-11'
    )
    expect(person).toContainElement(inDetail().getByText('P0'))
    expect(person).toContainElement(
      inDetail().getByRole('heading', { name: 'Pessoa Exemplo 03' })
    )
    expect(inDetail().getByText('Pendente')).toHaveClass('text-green-67')
    expect(attributes?.tagName).toBe('DL')
    expect(attributes).toHaveClass('flex-col')
    for (const label of ['Tipo', 'Enviada em', 'Origem']) {
      const pair = inDetail().getByText(label).parentElement
      expect(pair?.parentElement).toBe(attributes)
      expect(pair).toHaveClass('flex')
      expect(pair).not.toHaveClass('flex-col')
      expect(pair?.lastElementChild?.tagName).toBe('DD')
    }
  })

  it('CR94 each block has the checkbox alone, then the tag with the field icon', async () => {
    await setup()
    const block = blockOf('endereco')
    const tag = within(block).getByText('Endereço')

    expect(tag.querySelector('.material-symbols-outlined')).toHaveTextContent(
      'home'
    )
    expect(tag.closest('label')).toBeNull()
    expect(follows(boxOf('Endereço'), tag)).toBe(true)
    expect(follows(tag, within(block).getByText('Atual'))).toBe(true)
    expect(button(/^Recusar/).parentElement).toHaveClass('justify-center')
  })

  it.each([
    ['gc', 'rounded-10'],
    ['perfil', 'rounded-full']
  ] as const)('CR94 the avatar of %s is %s', async (tipo, shape) => {
    api.routes.detail = () => json({ data: fakeRequestDetail(3, { tipo }) })
    await setup()
    expect(inDetail().getByText('P0').parentElement).toHaveClass(shape)
  })

  it('CR37 a chip scrolls to its block and outlines it for 1 s, keeping the marks', async () => {
    const user = await setup()
    const title = inDetail().getByRole('heading', { name: 'Alterações' })
    expect(title.nextElementSibling).toHaveTextContent(/^3$/)
    const chips = LABELS.map(label => button(label))
    expect(follows(title, chips[0] ?? title)).toBe(true)
    expect(follows(chips[2] ?? title, blockOf('telefone'))).toBe(true)
    expect(
      [...detail().querySelectorAll<HTMLElement>('[data-field]')].map(
        block => block.dataset.field
      )
    ).toEqual(THREE)

    await user.click(button('Endereço'))

    expect(scrolled).toHaveBeenCalledTimes(1)
    expect(scrolled).toHaveBeenCalledWith(blockOf('endereco'))
    expect(blockOf('endereco')).toHaveClass('border-accent-solid')
    expect(blockOf('telefone')).not.toHaveClass('border-accent-solid')
    LABELS.forEach(label => expect(boxOf(label)).toBeChecked())

    await advance(999)
    expect(blockOf('endereco')).toHaveClass('border-accent-solid')
    await advance(1)
    expect(blockOf('endereco')).not.toHaveClass('border-accent-solid')
  })

  it('CR38 every field starts marked; unmarked, it fades and says so', async () => {
    const user = await setup()
    LABELS.forEach(label => expect(boxOf(label)).toBeChecked())
    expect(inDetail().queryByText('· não será aprovado')).toBeNull()

    await user.click(boxOf('Nascimento'))

    const block = blockOf('dataNascimento')
    expect(boxOf('Nascimento')).not.toBeChecked()
    expect(block).toHaveClass('opacity-55')
    expect(within(block).getByText('· não será aprovado')).toBeInTheDocument()
    expect(boxOf('Nascimento')).toHaveAccessibleDescription(
      '· não será aprovado'
    )
    expect(blockOf('telefone')).not.toHaveClass('opacity-55')
  })

  it('CR83 the chip of a marked field has check, of an unmarked one close', async () => {
    const user = await setup()
    const iconOf = (label: string) =>
      button(label).querySelector('.material-symbols-outlined')?.textContent
    expect(LABELS.map(iconOf)).toEqual(['check', 'check', 'check'])

    await user.click(boxOf('Telefone'))

    expect(LABELS.map(iconOf)).toEqual(['close', 'check', 'check'])
  })

  it('CR39 the primary button follows the marks, after "Recusar tudo"', async () => {
    const user = await setup()
    expect(footerTexts()).toEqual(['Recusar tudo', 'Aprovar 3 alterações'])

    await user.click(boxOf('Telefone'))
    expect(footerTexts()).toEqual(['Recusar tudo', 'Aprovar 2 de 3'])

    await user.click(boxOf('Nascimento'))
    await user.click(boxOf('Endereço'))
    expect(footerTexts()).toEqual(['Recusar tudo', 'Marque um campo'])
    expect(button('Marque um campo')).toBeDisabled()
    expect(button('Recusar tudo')).toBeEnabled()
    // why: fixed, outside the area that scrolls (Screens, 829:66371).
    expect(
      inDetail()
        .getByRole('group', { name: 'Conteúdo' })
        .contains(button('Recusar tudo'))
    ).toBe(false)
  })

  it('CR42 one field has no checkbox, and the notice is above the two buttons', async () => {
    const user = await setup('sol-fake-02')

    expect(inDetail().queryByRole('checkbox')).toBeNull()
    expect(footerTexts()).toEqual(['Recusar', 'Aprovar'])
    const notice = inDetail().getByText(
      'A pessoa recebe um aviso no app com o resultado.'
    )
    expect(follows(notice, button('Recusar'))).toBe(true)

    await user.click(button('Aprovar'))
    await advance(4000)
    expect(bodies()).toEqual([
      { camposAprovados: ['profissao'], camposRecusados: [], motivo: null }
    ])
  })
})

describe('RequestDetail — deciding', () => {
  it('CR40 with one unmarked it asks for the reason and sends one decision', async () => {
    const user = await setup()
    await user.click(boxOf('Endereço'))
    await user.click(button('Aprovar 2 de 3'))

    expect(
      screen.getByRole('dialog', { name: 'Recusar alteração de endereço?' })
    ).toBeInTheDocument()
    expect(detail()).toBeInTheDocument()
    await giveReason(user)
    await advance(4000)

    expect(api.posts().map(({ url }) => url.pathname)).toEqual([
      '/api/requests/sol-fake-03/decision'
    ])
    expect(bodies()).toEqual([
      {
        camposAprovados: ['telefone', 'dataNascimento'],
        camposRecusados: ['endereco'],
        motivo: 'Pedido duplicado'
      }
    ])
  })

  it('CR41 "Recusar tudo" refuses every field with one reason, in one call', async () => {
    const user = await setup()
    await user.click(button('Recusar tudo'))
    expect(
      screen.getByRole('dialog', { name: 'Recusar 3 alterações?' })
    ).toBeInTheDocument()
    await giveReason(user)
    await advance(4000)

    expect(bodies()).toEqual([
      {
        camposAprovados: [],
        camposRecusados: THREE,
        motivo: 'Pedido duplicado'
      }
    ])
  })

  it('CR43 after deciding it moves to the next pending one, with the toast', async () => {
    const user = await setup()
    await user.click(boxOf('Endereço'))
    await user.click(button('Aprovar 2 de 3'))
    await giveReason(user)

    expect(detailParam()).toBe('sol-fake-04')
    expect(
      inDetail().getByRole('heading', { name: 'Pessoa Exemplo 04' })
    ).toBeInTheDocument()
    expect(inDetail().getByText('3 de 3')).toBeInTheDocument()
    expect(detail().contains(document.activeElement)).toBe(true)
    expect(successToast()).toMatchObject({
      title: 'Pessoa Exemplo 03: 2 aprovados, 1 recusado',
      autoClose: 4000,
      action: { label: 'Desfazer' }
    })
    expect(api.posts()).toHaveLength(0)
  })

  it('CR80 deciding the last pending one goes back to the list', async () => {
    api = fakeRequestsApi({ pending: PENDING.slice(0, 1) })
    const user = await setup('sol-fake-01')
    await user.click(button('Aprovar'))
    await advance(0)

    expect(currentHref()).toBe('/home?drawer=requests')
    expect(screen.getByText('Pendentes · 0')).toBeInTheDocument()
  })

  it('CR80 deciding the one at the end goes back to the list, even with earlier ones', async () => {
    const user = await setup('sol-fake-04')
    await user.click(button('Aprovar'))
    await advance(0)

    expect(currentHref()).toBe('/home?drawer=requests')
    expect(screen.getByText('Pendentes · 3')).toBeInTheDocument()
  })

  it.each([
    ['approving', /^Aprovar/, 'Não foi possível aprovar. Tente de novo.'],
    ['refusing', /^Recusar/, 'Não foi possível recusar. Tente de novo.']
  ])(
    'CR96 a 500 %s in the detail gives the request back, with the toast',
    async (_case, name, title) => {
      api.routes.decision = () => json({}, 500)
      const user = await setup('sol-fake-01')
      await user.click(button(name))
      if (screen.queryByRole('dialog', { name: /^Recusar/ }))
        await giveReason(user)
      await advance(4000)

      expect(toast.error).toHaveBeenCalledTimes(1)
      expect(toast.error).toHaveBeenCalledWith(
        expect.objectContaining({ title })
      )
      await user.click(button('Voltar'))
      await advance(0)
      expect(screen.getByText('Pendentes · 4')).toBeInTheDocument()
    }
  )

  it('CR81 "Desfazer" gives the request back without moving the drawer', async () => {
    const user = await setup()
    await user.click(button('Aprovar 3 alterações'))
    await advance(0)
    expect(inDetail().getByText('3 de 3')).toBeInTheDocument()

    act(() => successToast().action?.onClick())

    expect(detailParam()).toBe('sol-fake-04')
    expect(inDetail().getByText('4 de 4')).toBeInTheDocument()
    await advance(10_000)
    expect(api.posts()).toHaveLength(0)
    await user.click(button('Voltar'))
    await advance(0)
    expect(screen.getByText('Pendentes · 4')).toBeInTheDocument()
    expect(screen.getByText('Pessoa Exemplo 03')).toBeInTheDocument()
  })
})

describe('RequestDetail — already decided', () => {
  const decidedWith = (
    extra: Parameters<typeof decisionOf>[0],
    changes = THREE.map(field => FAKE_CHANGES[field])
  ) => {
    api.routes.detail = () =>
      json({
        data: fakeRequestDetail(11, {
          alteracoes: changes,
          decisao: decisionOf({
            decididaPor: 'Admin Exemplo',
            decididaEm: '2026-12-13T00:14:00.000Z',
            ...extra
          })
        })
      })
  }

  it.each([
    ['aprovada', 'Aprovada', THREE, null],
    ['recusada', 'Recusada', [], 'Pedido duplicado'],
    ['parcial', 'Aprovada em parte', THREE.slice(0, 2), 'Pedido duplicado']
  ] as const)(
    'CR71 %s shows the seal, who decided, when and the reason if any',
    async (resultado, seal, approved, motivo) => {
      decidedWith({ resultado, camposAprovados: [...approved], motivo })
      await setup('sol-fake-11')

      expect(inDetail().getByText(seal)).toBeInTheDocument()
      expect(inDetail().queryByText('Pendente')).toBeNull()
      expect(valueOf('Decidida por')).toHaveTextContent('Admin Exemplo')
      expect(valueOf('Decidida em')).toHaveTextContent('12/12/2026 às 21h14')
      if (motivo) expect(valueOf('Motivo')).toHaveTextContent(motivo)
      else expect(inDetail().queryByText('Motivo')).toBeNull()
      expect(inDetail().queryByRole('checkbox')).toBeNull()
      expect(inDetail().queryByText('· não será aprovado')).toBeNull()
      expect(
        inDetail().queryByRole('button', { name: /Aprovar|Recusar/ })
      ).toBeNull()
    }
  )

  const speaking = [
    FAKE_CHANGES.estadoCivil,
    { ...FAKE_CHANGES.telefone, alteradoNoPainelEm: '2026-12-09T13:00:00.000Z' }
  ]
  const BOND = 'Aprovar cria o vínculo nos dois cadastros.'
  const CONFLICT = /foi alterado no Painel em 09\/12/

  it('CR91 neither the bond note nor the conflict alert, which speak of approving', async () => {
    decidedWith({ camposAprovados: ['estadoCivil', 'telefone'] }, speaking)
    await setup('sol-fake-11')

    expect(inDetail().getByText(/com Pessoa Exemplo 22/)).toBeInTheDocument()
    expect(inDetail().queryByText(BOND)).toBeNull()
    expect(inDetail().queryByText(CONFLICT)).toBeNull()
  })

  it('CR91 while pending both are there', async () => {
    api.routes.detail = () =>
      json({ data: fakeRequestDetail(3, { alteracoes: speaking }) })
    await setup()

    expect(within(blockOf('estadoCivil')).getByText(BOND)).toBeInTheDocument()
    expect(within(blockOf('telefone')).getByText(CONFLICT)).toBeInTheDocument()
  })

  it('a 204 while the list is open never shows an empty detail', async () => {
    api.routes.detail = () => noContent()
    await setup('sol-fake-03')

    expect(
      screen.queryByRole('dialog', { name: 'Detalhes da solicitação' })
    ).toBeNull()
  })
})
