import { Icon } from '@church/ui/atoms/Icon'
import { Tag } from '@church/ui/atoms/Tag'
import type { MenuItemProps } from '@church/ui/molecules/MenuDropdown'
import type { ColumnDefinition, TableRowData } from '@church/ui/organisms/Table'
import type { TableCardListItem } from '@church/ui/organisms/TableCardList'
import type {
  PanelAccess,
  PanelInvite,
  PanelRole,
  PanelUser
} from '~/types/settings'
import { PANEL_ROLES } from '~/lib/panelRoles'

// invariant: these five columns, in this order; Carteira leaves the tablet
// (criteria 22 and 30).
export const ACCESS_COLUMNS: ReadonlyArray<ColumnDefinition> = [
  { id: 'person', header: 'Pessoa', skeleton: 'avatar', reorderable: false },
  { id: 'role', header: 'Papel', reorderable: false },
  { id: 'wallet', header: 'Carteira', priority: 2, reorderable: false },
  { id: 'access', header: 'Acesso', reorderable: false },
  { id: 'actions', header: 'Ações', reorderable: false }
]

const plain = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** invariant: ignores case, accents and the spaces around the search. */
export const matches = (search: string, ...texts: string[]) => {
  const wanted = plain(search.trim())
  return texts.some(text => plain(text).includes(wanted))
}

export const filterAccess = (
  { users, invites }: PanelAccess,
  search: string
): PanelAccess => ({
  users: users.filter(({ name, email }) => matches(search, name, email)),
  invites: invites.filter(({ email }) => matches(search, email))
})

const rolesText = (roles: ReadonlyArray<PanelRole>) =>
  PANEL_ROLES.filter(({ role }) => roles.includes(role))
    .map(({ label }) => label)
    .join(', ')

/** invariant: an invited mentor has no GC yet (criterion 35). */
function walletText(
  roles: ReadonlyArray<PanelRole>,
  groupIds: ReadonlyArray<string> = []
): string {
  if (!roles.includes('mentor')) return '—'
  if (groupIds.length === 0) return 'Nenhum GC'
  return groupIds.length === 1 ? '1 GC' : `${groupIds.length} GCs`
}

const STATUS = {
  active: { label: 'Ativo', color: 'green' },
  pending: { label: 'Pendente', color: 'yellow' },
  expired: { label: 'Expirado', color: 'neutral' }
} as const

export type AccessHandlers = {
  onEdit: (id: string) => void
  onDeactivate: (id: string) => void
  onResend: (id: string) => void
  onRevoke: (id: string) => void
  /** invariant: the invites being resent; their actions wait (59). */
  resending: ReadonlySet<string>
}

type Entry = {
  id: string
  title: string
  /** why: an invite has no person yet, so its avatar is "@". */
  initials?: string
  paragraph: string
  roles: string
  wallet: string
  status: keyof typeof STATUS
  menu: MenuItemProps[]
}

const userEntry = (user: PanelUser, handlers: AccessHandlers): Entry => ({
  id: user.id,
  title: user.name,
  paragraph: user.email,
  roles: rolesText(user.roles),
  wallet: walletText(user.roles, user.groupIds),
  status: 'active',
  menu: user.isSelf
    ? []
    : [
        {
          iconName: 'edit',
          label: 'Editar acesso',
          onSelect: () => handlers.onEdit(user.id)
        },
        {
          iconName: 'person_off',
          label: 'Desativar acesso',
          onSelect: () => handlers.onDeactivate(user.id)
        }
      ]
})

function inviteEntry(invite: PanelInvite, handlers: AccessHandlers): Entry {
  const disabled = handlers.resending.has(invite.id)
  const resend: MenuItemProps = {
    disabled,
    iconName: 'send',
    label: 'Reenviar',
    onSelect: () => handlers.onResend(invite.id)
  }
  const revoke: MenuItemProps = {
    disabled,
    iconName: 'link_off',
    label: 'Revogar convite',
    onSelect: () => handlers.onRevoke(invite.id)
  }
  return {
    id: invite.id,
    title: invite.email,
    initials: '@',
    paragraph: 'Convite ainda não aceito',
    roles: rolesText(invite.roles),
    wallet: walletText(invite.roles),
    status: invite.status,
    menu: invite.status === 'pending' ? [resend, revoke] : [resend]
  }
}

const entriesOf = (access: PanelAccess, handlers: AccessHandlers): Entry[] => [
  ...access.users.map(user => userEntry(user, handlers)),
  ...access.invites.map(invite => inviteEntry(invite, handlers))
]

/** invariant: users then invites, each in the order the list answered. */
export const accessRows = (
  access: PanelAccess,
  handlers: AccessHandlers
): TableRowData[] =>
  entriesOf(access, handlers).map(entry => ({
    id: entry.id,
    cells: {
      person: {
        type: 'avatar',
        initials: entry.initials,
        label: entry.title,
        paragraph: entry.paragraph
      },
      role: { type: 'default', label: entry.roles },
      wallet: { type: 'default', label: entry.wallet },
      access: {
        type: 'tag',
        tag: (
          <Tag color={STATUS[entry.status].color}>
            {STATUS[entry.status].label}
          </Tag>
        )
      },
      actions: {
        type: 'action',
        actions:
          entry.menu.length > 0
            ? [
                {
                  'aria-label': `Mais ações de ${entry.title}`,
                  icon: <Icon name="more_vert" />,
                  menu: entry.menu
                }
              ]
            : []
      }
    }
  }))

/** invariant: criterion 30; the card carries the access as its badge. */
export const accessCards = (
  access: PanelAccess,
  handlers: AccessHandlers
): TableCardListItem[] =>
  entriesOf(access, handlers).map(entry => ({
    id: entry.id,
    title: entry.title,
    badge: {
      children: STATUS[entry.status].label,
      color: STATUS[entry.status].color,
      variant: entry.status === 'expired' ? 'high' : 'low'
    },
    pairs: [
      { label: 'Papel', value: entry.roles },
      { label: 'Carteira', value: entry.wallet }
    ],
    menuItems: entry.menu,
    menuLabel: `Mais ações de ${entry.title}`
  }))
