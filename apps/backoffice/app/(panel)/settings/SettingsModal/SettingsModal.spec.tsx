import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from '@church/ui/molecules/Toast'
import { HttpError } from '~/lib/http'
import { useSettingsUrl } from '~/lib/settingsUrl'
import { currentHref, setUrl } from '~/test/navigation'
import type { PanelAccess, PanelInvite, PanelUser } from '~/types/settings'
import { SettingsModal } from './SettingsModal'

jest.mock('next/navigation', () => ({
  ...jest.requireActual('next/navigation'),
  ...jest.requireActual('~/test/navigation').fakeNavigation
}))

jest.mock('~/services/settings', () => ({
  ...jest.requireActual('~/services/settings'),
  settingsService: {
    getProfile: jest.fn(),
    updateProfile: jest.fn(),
    changePassword: jest.fn(),
    getAccess: jest.fn(),
    updateAccess: jest.fn(),
    deactivate: jest.fn(),
    invite: jest.fn(),
    resendInvite: jest.fn(),
    revokeInvite: jest.fn()
  }
}))

// why: full replacement — the service only passes the call on.
jest.mock('~/services/groups', () => ({ groupsService: { list: jest.fn() } }))

jest.mock('@church/ui/molecules/Toast', () => ({
  ...jest.requireActual('@church/ui/molecules/Toast'),
  toast: { success: jest.fn(), error: jest.fn() }
}))

import { groupsService } from '~/services/groups'
import { settingsService } from '~/services/settings'

const api = jest.mocked(settingsService)
const listGroups = jest.mocked(groupsService.list)

// invariant: synthetic data only (constitution, Principle V).
const PROFILE = {
  name: 'Pessoa Exemplo 1',
  phone: '11900000001',
  email: 'pessoa1@example.test'
}
const person = (n: number, extra: Partial<PanelUser> = {}): PanelUser => ({
  id: `usuario-${n}`,
  name: `Pessoa Exemplo ${n}`,
  email: `pessoa${n}@example.test`,
  roles: ['secretaria'],
  groupIds: [],
  isSelf: false,
  ...extra
})
const SELF = person(1, { roles: ['admin'], isSelf: true })
const MENTOR = person(2, {
  name: 'Ângela Exemplo',
  roles: ['admin', 'mentor'],
  groupIds: ['gc-2', 'gc-3']
})
const NEW_MENTOR = person(3, { roles: ['mentor'] })
const ONE_GROUP = person(4, { roles: ['mentor'], groupIds: ['gc-1'] })
const PENDING: PanelInvite = {
  id: 'convite-1',
  email: 'convite1@example.test',
  roles: ['mentor'],
  status: 'pending'
}
const EXPIRED: PanelInvite = {
  id: 'convite-2',
  email: 'convite2@example.test',
  roles: ['secretaria'],
  status: 'expired'
}
const ACCESS: PanelAccess = {
  users: [MENTOR, SELF, NEW_MENTOR, ONE_GROUP],
  invites: [PENDING, EXPIRED]
}
const GROUPS = [
  { id: 'gc-1', nome: 'GC Alfa', rede: 'Rede Exemplo' },
  { id: 'gc-2', nome: 'GC Delta', rede: 'Rede Exemplo' },
  { id: 'gc-3', nome: 'GC Beta', rede: 'Rede Exemplo' }
]

const FAILURE = new HttpError(500, {})
const refusal = (status: number, error: string, message: string) =>
  new HttpError(status, { error, message })

// why: `motion` reads the reduced-motion preference through matchMedia, which
// jsdom does not provide.
beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string): MediaQueryList => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false
    })
  })
})

beforeEach(() => {
  jest.clearAllMocks()
  for (const mock of Object.values(api)) mock.mockReset()
  listGroups.mockReset()
  api.getProfile.mockResolvedValue(PROFILE)
  api.updateProfile.mockImplementation(async input => input)
  api.changePassword.mockResolvedValue(undefined)
  api.getAccess.mockResolvedValue(ACCESS)
  api.updateAccess.mockResolvedValue(MENTOR)
  api.deactivate.mockResolvedValue({})
  api.invite.mockResolvedValue(PENDING)
  api.resendInvite.mockResolvedValue(PENDING)
  api.revokeInvite.mockResolvedValue({})
  listGroups.mockResolvedValue(GROUPS)
})

function Host({ isAdmin }: { isAdmin: boolean }) {
  const { state, go } = useSettingsUrl()
  return state.step ? (
    <SettingsModal go={go} id={state.id} isAdmin={isAdmin} step={state.step} />
  ) : null
}

function open(step: string, { isAdmin = true } = {}) {
  setUrl(`/people?tab=visitors&settings=${step}`)
  render(<Host isAdmin={isAdmin} />)
  return userEvent.setup()
}

const modal = () => screen.getByRole('dialog', { name: 'Configurações' })
// why: the Modal draws its footer twice, as a row and as the mobile stack, and
// CSS shows one; the last match is a footer action whenever there is one.
const button = (name: string) => {
  const found = within(modal()).getAllByRole('button', { name }).at(-1)
  if (!found) throw new Error(`no button ${name}`)
  return found
}
const focused = () =>
  document.activeElement instanceof HTMLElement ? document.activeElement : null
const scrim = () => {
  const found = modal().previousElementSibling
  if (!found) throw new Error('no scrim')
  return found
}
const field = (name: string) => within(modal()).getByLabelText(name)
const step = () =>
  new URL(currentHref(), 'http://localhost').searchParams.get('settings')
const question = () =>
  screen.queryByRole('alertdialog', { name: 'Descartar alterações?' }) ??
  screen.queryByRole('dialog', { name: 'Descartar alterações?' })
const table = () => within(modal()).getByRole('table')
const row = (text: string) => {
  const found = within(table())
    .getAllByRole('row')
    .find(item => within(item).queryByText(text))
  if (!found) throw new Error(`no row for ${text}`)
  return found
}
type User = ReturnType<typeof userEvent.setup>
const menuOf = async (user: User, text: string) => {
  await user.click(
    within(row(text)).getByRole('button', { name: `Mais ações de ${text}` })
  )
  return screen.getAllByRole('menuitem')
}
const listed = () => within(modal()).findByRole('table')
const ready = async () => {
  await listed()
  await waitFor(() => expect(row(SELF.name)).toBeInTheDocument())
}
const profileReady = () => within(modal()).findByLabelText('Nome')
/** A promise settled by hand, to look at the screen while a call runs. */
function pending<T>() {
  let resolve: (value: T) => void = () => undefined
  const promise = new Promise<T>(done => {
    resolve = done
  })
  return { promise, resolve }
}

describe('SettingsModal — slice 1: open', () => {
  it('ST3 an administrator gets the two tabs, in order', async () => {
    open('profile')
    await profileReady()

    expect(screen.getAllByRole('tab').map(tab => tab.textContent)).toEqual([
      'Meu perfil',
      'Usuários e acessos'
    ])
    expect(
      screen.getByRole('tabpanel', { name: 'Meu perfil' })
    ).toBeInTheDocument()
    expect(modal()).toHaveClass('max-w-180')
  })

  it('ST3 anyone else gets the profile without tabs', async () => {
    open('profile', { isAdmin: false })
    await profileReady()

    expect(screen.queryByRole('tab')).toBeNull()
    expect(screen.queryByRole('tabpanel')).toBeNull()
    expect(modal()).toHaveClass('max-w-140')
  })

  it.each(['users', 'invite', 'edit&settings-id=usuario-2'])(
    'ST4 %s shows the profile to who is not an administrator',
    async asked => {
      open(asked, { isAdmin: false })

      expect(await profileReady()).toBeInTheDocument()
      expect(api.getAccess).not.toHaveBeenCalled()
    }
  )

  it.each(['Fechar no rodapé', 'X', 'Esc', 'Fora'])(
    'ST5 %s closes and keeps the page as it was',
    async way => {
      const user = open('profile')
      await profileReady()

      const [first, last] = within(modal()).getAllByRole('button', {
        name: /^Fechar/
      })
      if (way === 'Esc') await user.keyboard('{Escape}')
      else if (way === 'Fora') await user.click(scrim())
      else await user.click((way === 'X' ? first : last) ?? modal())

      expect(currentHref()).toBe('/people?tab=visitors')
      expect(screen.queryByRole('dialog')).toBeNull()
    }
  )
})

describe('SettingsModal — slice 2: my profile', () => {
  it('ST8 shows the fields filled in, the texts and the footer', async () => {
    open('profile')

    expect(await profileReady()).toHaveValue(PROFILE.name)
    expect(field('Telefone')).toHaveValue('(11) 90000-0001')
    expect(field('E-mail')).toHaveValue(PROFILE.email)
    expect(field('E-mail')).toHaveAccessibleDescription(
      'É o e-mail de entrada no Painel.'
    )
    expect(
      within(modal()).getByRole('heading', { name: 'Senha' })
    ).toBeInTheDocument()
    expect(
      within(modal()).getByText('Troque a senha de entrada no Painel.')
    ).toBeInTheDocument()
    expect(button('Alterar senha')).toBeEnabled()
    await waitFor(() => expect(button('Salvar')).toBeEnabled())
  })

  it('ST9 while it loads, says so and keeps Salvar disabled', async () => {
    api.getProfile.mockReturnValue(new Promise(() => undefined))
    open('profile')

    expect(
      await within(modal()).findByRole('status', {
        name: 'Carregando perfil…'
      })
    ).toBeInTheDocument()
    expect(button('Salvar')).toBeDisabled()
  })

  it('ST10 a failed load offers to try again', async () => {
    api.getProfile.mockRejectedValueOnce(FAILURE)
    const user = open('profile')

    expect(
      await within(modal()).findByText(
        'Não foi possível carregar o seu perfil.'
      )
    ).toBeInTheDocument()
    expect(button('Salvar')).toBeDisabled()
    await user.click(button('Tentar de novo'))
    expect(await profileReady()).toHaveValue(PROFILE.name)
  })

  it('ST11 invalid values stay in the form with their messages', async () => {
    const user = open('profile')
    await user.clear(await profileReady())
    await user.clear(field('Telefone'))
    await user.type(field('Telefone'), '123')
    await user.clear(field('E-mail'))
    await user.click(button('Salvar'))

    expect(
      await within(modal()).findByText('Informe o nome.')
    ).toBeInTheDocument()
    expect(
      within(modal()).getByText('Informe DDD e número.')
    ).toBeInTheDocument()
    expect(
      within(modal()).getByText('Informe um e-mail válido.')
    ).toBeInTheDocument()
    expect(api.updateProfile).not.toHaveBeenCalled()
  })

  it('ST12 Enter saves only the digits, toasts and closes', async () => {
    const user = open('profile')
    await user.clear(await profileReady())
    await user.type(field('Nome'), 'Pessoa Nova Exemplo{Enter}')

    await waitFor(() =>
      expect(api.updateProfile).toHaveBeenCalledWith({
        ...PROFILE,
        name: 'Pessoa Nova Exemplo'
      })
    )
    await waitFor(() => expect(step()).toBeNull())
    expect(toast.success).toHaveBeenCalledWith({ title: 'Perfil atualizado.' })
    expect(question()).toBeNull()
  })

  it('ST13 an e-mail in use shows in the field and keeps the values', async () => {
    api.updateProfile.mockRejectedValue(
      refusal(409, 'EmailEmUsoException', 'Este e-mail já está em uso.')
    )
    const user = open('profile')
    await user.type(await profileReady(), ' B')
    await user.click(button('Salvar'))

    await waitFor(() =>
      expect(field('E-mail')).toHaveAccessibleDescription(
        expect.stringContaining('Este e-mail já está em uso.')
      )
    )
    expect(field('Nome')).toHaveValue(`${PROFILE.name} B`)
    expect(step()).toBe('profile')
  })

  it('ST14 any other failure shows in the modal, without a toast', async () => {
    api.updateProfile.mockRejectedValue(FAILURE)
    const user = open('profile')
    await user.type(await profileReady(), ' B')
    await user.click(button('Salvar'))

    expect(
      await within(modal()).findByText(
        'Não foi possível salvar. Tente de novo.'
      )
    ).toBeInTheDocument()
    expect(field('Nome')).toHaveValue(`${PROFILE.name} B`)
    expect(toast.success).not.toHaveBeenCalled()
  })

  it.each([
    ['Esc', null],
    ['X', null],
    ['Fora', null],
    ['Usuários e acessos', 'users'],
    ['Alterar senha', 'password']
  ])('ST15 leaving through %s asks first', async (way, target) => {
    const user = open('profile')
    await user.type(await profileReady(), ' B')
    const leave = async () => {
      if (way === 'Esc') await user.keyboard('{Escape}')
      else if (way === 'Fora') await user.click(scrim())
      else if (way === 'X')
        await user.click(
          within(modal()).getAllByRole('button', { name: 'Fechar' })[0] ??
            modal()
        )
      else if (way === 'Alterar senha') await user.click(button(way))
      else await user.click(screen.getByRole('tab', { name: way }))
    }

    await leave()
    expect(question()).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Continuar editando' }))
    expect(question()).toBeNull()
    expect(field('Nome')).toHaveValue(`${PROFILE.name} B`)
    expect(modal()).toContainElement(focused())

    await leave()
    await user.click(screen.getByRole('button', { name: 'Descartar' }))
    expect(step()).toBe(target)
  })
})

describe('SettingsModal — slice 3: password', () => {
  const fill = async (user: User, next = 'nova-fake-2', again = next) => {
    await user.type(field('Senha atual'), 'atual-fake-1')
    await user.type(field('Nova senha'), next)
    await user.type(field('Confirmar nova senha'), again)
  }

  it.each(['Voltar', 'Cancelar'])(
    'ST16 shows the step, and %s goes back to the profile',
    async back => {
      const user = open('profile')
      await profileReady()
      await user.click(button('Alterar senha'))

      expect(
        within(modal()).getByRole('heading', { name: 'Alterar senha' })
      ).toBeInTheDocument()
      expect(field('Senha atual')).toHaveAttribute(
        'placeholder',
        'Sua senha atual'
      )
      expect(field('Nova senha')).toHaveAttribute(
        'placeholder',
        'Mínimo de 8 caracteres'
      )
      expect(field('Nova senha')).toHaveAccessibleDescription(
        'Mínimo de 8 caracteres, com letra e número.'
      )
      expect(field('Confirmar nova senha')).toHaveAttribute(
        'placeholder',
        'Repita a nova senha'
      )
      expect(field('Senha atual')).toHaveFocus()
      await user.click(button(back))
      expect(await profileReady()).toBeInTheDocument()
    }
  )

  it('ST17 the rules show in the fields and nothing is sent', async () => {
    const user = open('password')
    await user.type(field('Nova senha'), 'abc')
    await user.click(button('Alterar senha'))

    for (const message of [
      'Informe a sua senha atual.',
      'A senha precisa ter 8 caracteres ou mais.',
      'As senhas não conferem.'
    ])
      expect(await within(modal()).findByText(message)).toBeInTheDocument()
    expect(api.changePassword).not.toHaveBeenCalled()
  })

  it('ST18 a wrong current password shows in its field', async () => {
    api.changePassword.mockRejectedValue(
      refusal(422, 'SenhaAtualIncorretaException', 'A senha atual não confere.')
    )
    const user = open('password')
    await fill(user)
    await user.click(button('Alterar senha'))

    await waitFor(() =>
      expect(field('Senha atual')).toHaveAccessibleDescription(
        'A senha atual não confere.'
      )
    )
    expect(step()).toBe('password')
  })

  it('ST19 a changed password goes back to the profile with a toast', async () => {
    const user = open('password')
    await fill(user)
    await user.keyboard('{Enter}')

    await waitFor(() => expect(step()).toBe('profile'))
    expect(api.changePassword).toHaveBeenCalledWith({
      currentPassword: 'atual-fake-1',
      newPassword: 'nova-fake-2'
    })
    expect(toast.success).toHaveBeenCalledWith({ title: 'Senha alterada.' })
  })

  it.each([
    [FAILURE, 'Não foi possível alterar a senha. Tente de novo.'],
    [
      refusal(
        423,
        'CredencialBloqueadaException',
        'Muitas tentativas. Aguarde.'
      ),
      'Muitas tentativas. Aguarde.'
    ]
  ])('ST20 %s shows in the modal', async (error, message) => {
    api.changePassword.mockRejectedValue(error)
    const user = open('password')
    await fill(user)
    await user.click(button('Alterar senha'))

    expect(await within(modal()).findByText(message)).toBeInTheDocument()
    expect(toast.success).not.toHaveBeenCalled()
  })
})

describe('SettingsModal — slice 4: users and invites', () => {
  it('ST22 the search, Convidar, the five columns and one Fechar', async () => {
    open('users')
    await ready()

    expect(
      within(modal()).getByPlaceholderText('Nome ou e-mail')
    ).toBeInTheDocument()
    expect(button('Convidar')).toBeInTheDocument()
    expect(
      Array.from(
        within(table()).getAllByRole('row')[0]?.children ?? [],
        header => header.textContent
      )
    ).toEqual(['Pessoa', 'Papel', 'Carteira', 'Acesso', 'Ações'])
    expect(within(modal()).queryByRole('button', { name: 'Salvar' })).toBeNull()
    const order = within(table()).getAllByRole('row').slice(1)
    expect(order).toHaveLength(6)
    expect(order[0]).toBe(row(MENTOR.name))
    expect(order[5]).toBe(row(EXPIRED.email))
  })

  it.each([
    [MENTOR.name, 'Administrador, Mentor', '2 GCs'],
    [ONE_GROUP.name, 'Mentor', '1 GC'],
    [NEW_MENTOR.name, 'Mentor', 'Nenhum GC'],
    [SELF.name, 'Administrador', '—']
  ])('ST23 / ST24 %s: %s, %s, Ativo', async (name, roles, wallet) => {
    open('users')
    await ready()

    for (const text of [roles, wallet, 'Ativo'])
      expect(within(row(name)).getByText(text)).toBeInTheDocument()
  })

  it.each([
    [PENDING.email, 'Pendente', 'Nenhum GC'],
    [EXPIRED.email, 'Expirado', '—']
  ])('ST25 the invite %s: "@", %s, %s', async (email, status, wallet) => {
    open('users')
    await ready()

    for (const text of ['@', 'Convite ainda não aceito', status, wallet])
      expect(within(row(email)).getByText(text)).toBeInTheDocument()
  })

  it.each([
    [MENTOR.name, ['Editar acesso', 'Desativar acesso']],
    [PENDING.email, ['Reenviar', 'Revogar convite']],
    [EXPIRED.email, ['Reenviar']]
  ])('ST26 the menu of %s: %j', async (text, labels) => {
    const user = open('users')
    await ready()

    const items = await menuOf(user, text)
    expect(
      labels.map(name => screen.getByRole('menuitem', { name }))
    ).toHaveLength(items.length)
  })

  it('ST26 the own row has no menu', async () => {
    open('users')
    await ready()

    expect(within(row(SELF.name)).queryByRole('button')).toBeNull()
  })

  it('ST27 filters by name or e-mail, without case or accents', async () => {
    const user = open('users')
    await ready()
    const search = within(modal()).getByPlaceholderText('Nome ou e-mail')

    await user.type(search, 'ANGELA')
    expect(within(table()).getAllByRole('row')).toHaveLength(2)
    expect(row(MENTOR.name)).toBeInTheDocument()
    await user.clear(search)
    await user.type(search, 'convite1@')
    expect(within(table()).getAllByRole('row')).toHaveLength(2)
    expect(currentHref()).not.toContain('convite1')

    await user.clear(search)
    await user.type(search, 'ninguém')
    expect(
      within(modal()).getByText("Nenhum usuário encontrado para 'ninguém'.")
    ).toBeInTheDocument()
    await user.click(button('Limpar busca'))
    expect(within(table()).getAllByRole('row')).toHaveLength(7)
  })

  it('ST28 the first load shows the skeleton', async () => {
    api.getAccess.mockReturnValue(new Promise(() => undefined))
    open('users')

    expect(await listed()).toHaveAttribute('aria-busy', 'true')
  })

  it('ST29 a failed load offers to try again', async () => {
    api.getAccess.mockRejectedValueOnce(FAILURE)
    const user = open('users')

    expect(
      await within(modal()).findByText('Não foi possível carregar os usuários.')
    ).toBeInTheDocument()
    await user.click(button('Tentar de novo'))
    await ready()
  })

  it('ST30 the cards carry Papel, Carteira and the access', async () => {
    open('users')
    await ready()

    const card = within(modal())
      .getAllByRole('listitem')
      .find(item => within(item).queryByText(MENTOR.name))
    if (!card) throw new Error('no card')
    for (const text of ['Papel', 'Carteira', '2 GCs', 'Ativo'])
      expect(within(card).getByText(text)).toBeInTheDocument()
  })

  it('ST31 a failed reread keeps the list and says so', async () => {
    const user = open('users')
    await ready()
    api.getAccess.mockRejectedValue(FAILURE)
    await menuOf(user, PENDING.email)
    await user.click(screen.getByRole('menuitem', { name: 'Reenviar' }))

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Não foi possível atualizar a lista de usuários.'
        })
      )
    )
    expect(toast.success).toHaveBeenCalledWith({ title: 'Convite reenviado.' })
    expect(row(PENDING.email)).toBeInTheDocument()
  })
})

describe('SettingsModal — slice 5: invite', () => {
  const EMAIL = 'novo@example.test'

  it.each(['Voltar', 'Cancelar'])(
    'ST32 shows the step, and %s goes back to the list',
    async back => {
      const user = open('users')
      await ready()
      await user.click(button('Convidar'))

      expect(
        within(modal()).getByRole('heading', { name: 'Convidar usuário' })
      ).toBeInTheDocument()
      expect(field('E-mail')).toHaveAttribute('placeholder', 'nome@email.com')
      for (const text of [
        'Vê e faz tudo, inclusive dar acesso ao Painel.',
        'Acompanha os GCs da carteira: relatórios, cobranças e pedidos de edição.',
        'Cuida do cadastro de membros e visitantes e aprova alterações de perfil.'
      ])
        expect(within(modal()).getByText(text)).toBeInTheDocument()
      expect(button('Enviar convite')).toBeInTheDocument()
      await user.click(button(back))
      await ready()
      expect(api.getAccess).toHaveBeenCalledTimes(1)
    }
  )

  it('ST33 needs an e-mail and a role', async () => {
    const user = open('invite')
    await user.click(button('Enviar convite'))

    expect(
      await within(modal()).findByText('Informe um e-mail válido.')
    ).toBeInTheDocument()
    expect(
      within(modal()).getByText('Escolha pelo menos um papel.')
    ).toBeInTheDocument()
    expect(api.invite).not.toHaveBeenCalled()
  })

  it('ST34 / ST35 several roles, never Líder; then the list with the row', async () => {
    const user = open('invite')
    expect(
      within(modal())
        .getAllByRole('checkbox')
        .map(box => box.getAttribute('aria-label'))
    ).toEqual(['Administrador', 'Mentor', 'Secretaria'])

    await user.type(field('E-mail'), EMAIL)
    await user.click(
      within(modal()).getByRole('checkbox', { name: 'Secretaria' })
    )
    await user.click(within(modal()).getByRole('checkbox', { name: 'Mentor' }))
    api.getAccess.mockResolvedValue({
      ...ACCESS,
      invites: [
        { ...PENDING, id: 'convite-3', email: EMAIL },
        ...ACCESS.invites
      ]
    })
    await user.click(button('Enviar convite'))

    await waitFor(() => expect(step()).toBe('users'))
    expect(api.invite).toHaveBeenCalledWith({
      email: EMAIL,
      roles: ['mentor', 'secretaria']
    })
    expect(toast.success).toHaveBeenCalledWith({ title: 'Convite enviado.' })
    expect(within(row(EMAIL)).getByText('Pendente')).toBeInTheDocument()
    expect(within(row(EMAIL)).getByText('Nenhum GC')).toBeInTheDocument()
  })

  it.each([
    [
      'ST37',
      refusal(
        409,
        'AcessoExistenteException',
        'Este e-mail já tem acesso ao Painel.'
      ),
      'Este e-mail já tem acesso ao Painel.'
    ],
    ['ST39', FAILURE, 'Não foi possível enviar o convite. Tente de novo.']
  ])('%s a refused invite stays on the step', async (_id, error, message) => {
    api.invite.mockRejectedValue(error)
    const user = open('invite')
    await user.type(field('E-mail'), EMAIL)
    await user.click(within(modal()).getByRole('checkbox', { name: 'Mentor' }))
    await user.click(button('Enviar convite'))

    expect(await within(modal()).findByText(message)).toBeInTheDocument()
    expect(field('E-mail')).toHaveValue(EMAIL)
    expect(step()).toBe('invite')
    expect(toast.success).not.toHaveBeenCalled()
  })
})

describe('SettingsModal — slice 6: edit access', () => {
  const edit = async (id = MENTOR.id) => {
    const user = open(`edit&settings-id=${id}`)
    await within(modal()).findByRole('heading', { name: /^Editar acesso/ })
    return user
  }
  const wallet = () =>
    within(modal()).findByRole('group', { name: 'Carteira de GCs (Opcional)' })
  const box = (name: string) => within(modal()).getByRole('checkbox', { name })
  const groupNames = async () =>
    within(await wallet())
      .getAllByRole('checkbox')
      .map(item => item.closest('label')?.textContent?.replace(/^check/, ''))

  it('ST42 opens from the menu with the roles marked', async () => {
    const user = open('users')
    await ready()
    await menuOf(user, MENTOR.name)
    await user.click(screen.getByRole('menuitem', { name: 'Editar acesso' }))

    expect(
      within(modal()).getByRole('heading', {
        name: 'Editar acesso · Ângela Exemplo'
      })
    ).toBeInTheDocument()
    expect(field('E-mail')).toHaveValue(MENTOR.email)
    expect(field('E-mail')).toHaveAttribute('readonly')
    expect(box('Administrador')).toBeChecked()
    expect(box('Mentor')).toBeChecked()
    expect(box('Secretaria')).not.toBeChecked()
    expect(button('Salvar')).toBeInTheDocument()
    expect(button('Cancelar')).toBeInTheDocument()
  })

  it('ST43 the carteira first, by name, and marking never reorders', async () => {
    const user = await edit()

    expect(await groupNames()).toEqual(['GC Beta', 'GC Delta', 'GC Alfa'])
    expect(
      within(await wallet()).getByText('Um GC pode ter mais de um mentor.')
    ).toBeInTheDocument()
    await user.click(box('GC Beta'))
    await user.click(box('GC Alfa'))
    expect(await groupNames()).toEqual(['GC Beta', 'GC Delta', 'GC Alfa'])

    await user.click(box('Mentor'))
    expect(
      within(modal()).queryByRole('group', { name: /Carteira/ })
    ).toBeNull()
  })

  it('ST44 / ST45 the summary, and Limpar takes out the hidden ones too', async () => {
    const user = await edit()
    const area = within(await wallet())
    expect(area.getByText('2 GCs na carteira: Beta, Delta.')).toBeVisible()

    await user.click(box('GC Beta'))
    expect(area.getByText('1 GC na carteira: Delta.')).toBeVisible()
    await user.type(area.getByPlaceholderText('Buscar'), 'alfa')
    await user.click(area.getByRole('button', { name: 'Limpar' }))
    expect(area.getByText('Nenhum GC na carteira.')).toBeVisible()
    expect(area.queryByRole('button', { name: 'Limpar' })).toBeNull()
  })

  it('ST46 the search keeps the marks and does not save on Enter', async () => {
    const user = await edit()
    const area = within(await wallet())
    const search = area.getByPlaceholderText('Buscar')

    await user.type(search, 'alf{Enter}')
    expect(await groupNames()).toEqual(['GC Alfa'])
    expect(area.getByText('2 GCs na carteira: Beta, Delta.')).toBeVisible()
    await user.type(search, 'xyz')
    expect(area.getByText('Nenhum GC encontrado.')).toBeVisible()
    await user.clear(search)
    expect(box('GC Beta')).toBeChecked()
    expect(api.updateAccess).not.toHaveBeenCalled()
  })

  it('ST47 saves roles and carteira in one call', async () => {
    const user = await edit()
    await wallet()
    await user.click(box('GC Alfa'))
    await user.click(button('Salvar'))

    await waitFor(() => expect(step()).toBe('users'))
    expect(api.updateAccess.mock.calls).toEqual([
      [
        MENTOR.id,
        { roles: ['admin', 'mentor'], groupIds: ['gc-2', 'gc-3', 'gc-1'] }
      ]
    ])
    expect(api.getAccess).toHaveBeenCalledTimes(2)
    expect(toast.success).toHaveBeenCalledWith({ title: 'Acesso atualizado.' })
  })

  it('ST47 without Mentor the carteira goes empty', async () => {
    const user = await edit()
    await user.click(box('Mentor'))
    await user.click(button('Salvar'))

    await waitFor(() =>
      expect(api.updateAccess).toHaveBeenCalledWith(MENTOR.id, {
        roles: ['admin'],
        groupIds: []
      })
    )
  })

  it('ST49 no role marked is refused on the screen', async () => {
    const user = await edit()
    await user.click(box('Mentor'))
    await user.click(box('Administrador'))
    await user.click(button('Salvar'))

    expect(
      await within(modal()).findByText('Escolha pelo menos um papel.')
    ).toBeInTheDocument()
    expect(api.updateAccess).not.toHaveBeenCalled()
  })

  it('ST50 without the GCs a mentor cannot be saved', async () => {
    listGroups.mockRejectedValueOnce(FAILURE)
    const user = await edit()

    expect(
      await within(modal()).findByText('Não foi possível carregar os GCs.')
    ).toBeInTheDocument()
    expect(button('Salvar')).toBeDisabled()
    await user.click(box('Mentor'))
    expect(button('Salvar')).toBeEnabled()
    await user.click(box('Mentor'))
    await user.click(button('Tentar de novo'))
    expect(await wallet()).toBeInTheDocument()
    expect(button('Salvar')).toBeEnabled()
  })

  it('ST51 a failed save keeps the marks', async () => {
    api.updateAccess.mockRejectedValue(FAILURE)
    const user = await edit()
    await wallet()
    await user.click(box('GC Alfa'))
    await user.click(button('Salvar'))

    expect(
      await within(modal()).findByText(
        'Não foi possível salvar. Tente de novo.'
      )
    ).toBeInTheDocument()
    expect(box('GC Alfa')).toBeChecked()
    expect(toast.success).not.toHaveBeenCalled()
  })

  it('ST15 closing with other marks asks first; Voltar does not', async () => {
    const user = await edit()
    await wallet()
    await user.click(box('GC Alfa'))
    await user.keyboard('{Escape}')
    expect(question()).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Continuar editando' }))
    await user.click(button('Voltar'))
    expect(question()).toBeNull()
    expect(step()).toBe('users')
  })

  it.each([SELF.id, 'usuario-que-saiu'])(
    'ST58 / ST62 a link to edit %s goes back to the list',
    async id => {
      open(`edit&settings-id=${id}`)

      await waitFor(() => expect(step()).toBe('users'))
      expect(toast.error).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Este acesso não existe mais.' })
      )
    }
  )
})

describe('SettingsModal — slice 7: deactivate, resend and revoke', () => {
  const CASES = [
    {
      row: MENTOR.name,
      item: 'Desativar acesso',
      title: 'Desativar o acesso de Ângela Exemplo?',
      text: 'Esta pessoa não consegue mais entrar no Painel. O cadastro de pessoa continua.',
      call: api.deactivate,
      id: MENTOR.id,
      done: 'Acesso desativado.',
      gone: 'Este acesso não existe mais.',
      failed: 'Não foi possível desativar o acesso. Tente de novo.'
    },
    {
      row: PENDING.email,
      item: 'Revogar convite',
      title: 'Revogar o convite de convite1@example.test?',
      text: 'O link enviado deixa de funcionar.',
      call: api.revokeInvite,
      id: PENDING.id,
      done: 'Convite revogado.',
      gone: 'Este convite não existe mais.',
      failed: 'Não foi possível revogar o convite. Tente de novo.'
    }
  ]
  const ask = async (item: (typeof CASES)[number]) => {
    const user = open('users')
    await ready()
    await menuOf(user, item.row)
    await user.click(screen.getByRole('menuitem', { name: item.item }))
    return user
  }

  it.each(CASES)('ST53 / ST56 $item asks first', async item => {
    const user = await ask(item)

    expect(
      within(modal()).getByRole('heading', { name: item.title })
    ).toBeInTheDocument()
    expect(within(modal()).getByText(item.text)).toBeInTheDocument()
    expect(item.call).not.toHaveBeenCalled()
    await user.click(button('Cancelar'))
    expect(step()).toBe('users')
    expect(item.call).not.toHaveBeenCalled()
  })

  it.each(CASES)('ST54 / ST56 $item takes the row out', async item => {
    const user = await ask(item)
    api.getAccess.mockResolvedValue({
      users: ACCESS.users.filter(({ id }) => id !== item.id),
      invites: ACCESS.invites.filter(({ id }) => id !== item.id)
    })
    await user.click(button(item.item))

    await waitFor(() => expect(step()).toBe('users'))
    expect(item.call.mock.calls).toEqual([[item.id]])
    expect(toast.success).toHaveBeenCalledWith({ title: item.done })
    expect(toast.error).not.toHaveBeenCalled()
    expect(within(table()).queryByText(item.row)).toBeNull()
  })

  it.each(CASES)('ST57 a failed $item keeps the row', async item => {
    item.call.mockRejectedValue(FAILURE)
    const user = await ask(item)
    await user.click(button(item.item))

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith({ title: item.failed })
    )
    await user.click(button('Cancelar'))
    expect(row(item.row)).toBeInTheDocument()
  })

  it.each(CASES)(
    'ST58 $item of something gone rereads the list',
    async item => {
      item.call.mockResolvedValue(null)
      const user = await ask(item)
      await user.click(button(item.item))

      await waitFor(() => expect(step()).toBe('users'))
      expect(toast.error).toHaveBeenCalledWith({ title: item.gone })
      expect(toast.success).not.toHaveBeenCalled()
      expect(api.getAccess).toHaveBeenCalledTimes(2)
    }
  )

  it.each(CASES)('ST58 $item refused shows the reason', async item => {
    item.call.mockRejectedValue(refusal(409, 'QualquerException', 'Já mudou.'))
    const user = await ask(item)
    await user.click(button(item.item))

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith({ title: 'Já mudou.' })
    )
    expect(api.getAccess).toHaveBeenCalledTimes(2)
  })

  it('ST55 Reenviar acts at once and the row becomes Pendente', async () => {
    const user = open('users')
    await ready()
    await menuOf(user, EXPIRED.email)
    api.getAccess.mockResolvedValue({
      ...ACCESS,
      invites: [PENDING, { ...EXPIRED, status: 'pending' }]
    })
    await user.click(screen.getByRole('menuitem', { name: 'Reenviar' }))

    await waitFor(() =>
      expect(within(row(EXPIRED.email)).getByText('Pendente')).toBeVisible()
    )
    expect(api.resendInvite.mock.calls).toEqual([[EXPIRED.id]])
    expect(toast.success).toHaveBeenCalledWith({ title: 'Convite reenviado.' })
  })

  it.each([
    [null, 'Este convite não existe mais.'],
    [FAILURE, 'Não foi possível reenviar o convite. Tente de novo.'],
    [refusal(409, 'ConviteAceitoException', 'Já foi aceito.'), 'Já foi aceito.']
  ])('ST57 / ST58 Reenviar → %s', async (outcome, message) => {
    if (outcome) api.resendInvite.mockRejectedValue(outcome)
    else api.resendInvite.mockResolvedValue(null)
    const user = open('users')
    await ready()
    await menuOf(user, PENDING.email)
    await user.click(screen.getByRole('menuitem', { name: 'Reenviar' }))

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith({ title: message })
    )
    expect(toast.success).not.toHaveBeenCalled()
  })
})

describe('SettingsModal — slice 8: guarantees', () => {
  it('ST5 a save that ends after the modal is gone moves nobody', async () => {
    const call = pending<typeof PROFILE>()
    api.updateProfile.mockReturnValue(call.promise)
    setUrl('/people?settings=profile')
    const { unmount } = render(<Host isAdmin />)
    const user = userEvent.setup()
    await profileReady()
    await waitFor(() => expect(button('Salvar')).toBeEnabled())
    await user.click(button('Salvar'))
    await waitFor(() => expect(api.updateProfile).toHaveBeenCalled())

    unmount()
    setUrl('/home')
    await act(async () => call.resolve(PROFILE))
    expect(currentHref()).toBe('/home')
  })

  it('ST59 a double click deactivates once and the modal waits', async () => {
    const call = pending<object | null>()
    api.deactivate.mockReturnValue(call.promise)
    const user = open(`deactivate&settings-id=${MENTOR.id}`)
    await within(modal()).findByRole('heading', { name: /^Desativar/ })
    await waitFor(() => expect(button('Desativar acesso')).toBeEnabled())
    await user.dblClick(button('Desativar acesso'))

    expect(button('Desativar acesso')).toBeDisabled()
    expect(button('Cancelar')).toBeDisabled()
    expect(button('Voltar')).toBeDisabled()
    await user.keyboard('{Escape}')
    expect(step()).toBe('deactivate')

    const reread = pending<PanelAccess>()
    api.getAccess.mockReturnValue(reread.promise)
    await act(async () => call.resolve({}))
    expect(button('Desativar acesso')).toBeDisabled()
    await act(async () => reread.resolve(ACCESS))
    expect(step()).toBe('users')
    expect(api.deactivate).toHaveBeenCalledTimes(1)
  })

  it('ST59 the other actions of a row wait for Reenviar', async () => {
    const call = pending<PanelInvite | null>()
    api.resendInvite.mockReturnValue(call.promise)
    const user = open('users')
    await ready()
    await menuOf(user, PENDING.email)
    await user.click(screen.getByRole('menuitem', { name: 'Reenviar' }))

    const items = await menuOf(user, PENDING.email)
    expect(items).toHaveLength(2)
    for (const item of items) expect(item).toBeDisabled()
    await act(async () => call.resolve(PENDING))
    expect(api.resendInvite).toHaveBeenCalledTimes(1)
  })
})
