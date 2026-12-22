import { accessEmail } from './accessEmail'

describe('accessEmail', () => {
  it('SI15 keeps the typed e-mail, trimmed, out of the URL', () => {
    expect(accessEmail.get()).toBe('')
    accessEmail.set(' pessoa@example.test ')
    expect(accessEmail.get()).toBe('pessoa@example.test')
    expect(window.location.href).not.toContain('pessoa')
  })
})
