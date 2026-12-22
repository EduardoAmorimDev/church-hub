import { PANEL_ROLES, rolesSummary } from './panelRoles'

const describeRole = (role: string) =>
  PANEL_ROLES.find(item => item.role === role)?.description

describe('rolesSummary', () => {
  it('SI27 one role is its name and its description', () => {
    expect(rolesSummary(['secretaria'])).toEqual({
      names: 'Secretaria',
      description:
        'Cuida do cadastro de membros e visitantes e aprova alterações de perfil.'
    })
  })

  it('SI27 several add up, in the order of the list', () => {
    expect(rolesSummary(['secretaria', 'mentor'])).toEqual({
      names: 'Mentor e Secretaria',
      description: `${describeRole('mentor')} ${describeRole('secretaria')}`
    })
    expect(rolesSummary(['secretaria', 'mentor', 'admin']).names).toBe(
      'Administrador, Mentor e Secretaria'
    )
  })
})
