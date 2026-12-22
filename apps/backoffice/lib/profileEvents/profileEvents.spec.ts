import { onProfileSaved, profileSaved } from './profileEvents'

describe('profileEvents', () => {
  it('ST12 tells every listener the new name, until it leaves', () => {
    const menu = jest.fn()
    const home = jest.fn()
    const leave = onProfileSaved(menu)
    const leaveHome = onProfileSaved(home)

    profileSaved('Pessoa Exemplo 1')
    leave()
    profileSaved('Pessoa Exemplo 2')
    leaveHome()

    expect(menu.mock.calls).toEqual([['Pessoa Exemplo 1']])
    expect(home.mock.calls).toEqual([
      ['Pessoa Exemplo 1'],
      ['Pessoa Exemplo 2']
    ])
  })
})
