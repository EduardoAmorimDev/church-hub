import type { PanelRole } from '~/types/settings'

/** invariant: every list of roles follows this order (criterion 23). */
export const PANEL_ROLES: ReadonlyArray<{
  role: PanelRole
  label: string
  description: string
}> = [
  {
    role: 'admin',
    label: 'Administrador',
    description: 'Vê e faz tudo, inclusive dar acesso ao Painel.'
  },
  {
    role: 'mentor',
    label: 'Mentor',
    description:
      'Acompanha os GCs da carteira: relatórios, cobranças e pedidos de edição.'
  },
  {
    role: 'secretaria',
    label: 'Secretaria',
    description:
      'Cuida do cadastro de membros e visitantes e aprova alterações de perfil.'
  }
]

const AND = new Intl.ListFormat('pt-BR', { type: 'conjunction' })

/** invariant: accumulated roles add up (access.md RN-01): every name and
 * every description, in the order of `PANEL_ROLES`. */
export function rolesSummary(roles: ReadonlyArray<PanelRole>): {
  names: string
  description: string
} {
  const held = PANEL_ROLES.filter(({ role }) => roles.includes(role))
  return {
    names: AND.format(held.map(({ label }) => label)),
    description: held.map(({ description }) => description).join(' ')
  }
}
