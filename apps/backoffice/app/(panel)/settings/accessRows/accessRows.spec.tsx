import type { PanelAccess } from '~/types/settings'
import {
  ACCESS_COLUMNS,
  accessCards,
  accessRows,
  filterAccess
} from './accessRows'

const ACCESS: PanelAccess = {
  users: [
    {
      id: 'usuario-1',
      name: 'Ângela Exemplo',
      email: 'pessoa1@example.test',
      roles: ['secretaria', 'admin'],
      groupIds: [],
      isSelf: true
    }
  ],
  invites: [
    {
      id: 'convite-1',
      email: 'convite1@example.test',
      roles: ['mentor'],
      status: 'expired'
    }
  ]
}

const handlers = {
  onEdit: jest.fn(),
  onDeactivate: jest.fn(),
  onResend: jest.fn(),
  onRevoke: jest.fn(),
  resending: new Set(['convite-1'])
}

describe('accessRows', () => {
  it('ST30 only Carteira leaves the tablet', () => {
    expect(
      ACCESS_COLUMNS.filter(({ priority }) => priority === 2).map(
        ({ header }) => header
      )
    ).toEqual(['Carteira'])
  })

  it('ST23 / ST25 builds the cells of a user and of an invite', () => {
    const [user, invite] = accessRows(ACCESS, handlers)

    expect(user?.cells).toMatchObject({
      person: { label: 'Ângela Exemplo', paragraph: 'pessoa1@example.test' },
      role: { label: 'Administrador, Secretaria' },
      wallet: { label: '—' },
      actions: { actions: [] }
    })
    expect(invite?.cells).toMatchObject({
      person: { initials: '@', label: 'convite1@example.test' },
      wallet: { label: 'Nenhum GC' }
    })
  })

  it('ST59 the menu of an invite being resent is disabled', () => {
    const [, invite] = accessCards(ACCESS, handlers)

    expect(invite?.menuItems).toMatchObject([
      { label: 'Reenviar', disabled: true }
    ])
  })

  it.each([
    ['', 1, 1],
    [' angela ', 1, 0],
    ['PESSOA1@', 1, 0],
    ['convite', 0, 1],
    ['xyz', 0, 0]
  ])('ST27 "%s" finds %i users and %i invites', (search, users, invites) => {
    const found = filterAccess(ACCESS, search)

    expect([found.users.length, found.invites.length]).toEqual([users, invites])
  })
})
