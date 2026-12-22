import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RoleFields } from './RoleFields'

const box = (name: string) => screen.getByRole('checkbox', { name })

describe('RoleFields', () => {
  it('ST34 adds and takes out a role, always in the order of the list', async () => {
    const onChange = jest.fn()
    render(<RoleFields onChange={onChange} value={['secretaria', 'mentor']} />)

    await userEvent.click(box('Administrador'))
    expect(onChange).toHaveBeenLastCalledWith(['admin', 'mentor', 'secretaria'])
    await userEvent.click(box('Mentor'))
    expect(onChange).toHaveBeenLastCalledWith(['secretaria'])
    expect(screen.queryByRole('checkbox', { name: /Líder/ })).toBeNull()
  })

  it('ST33 the error describes the group', () => {
    render(<RoleFields error="Escolha um." onChange={jest.fn()} value={[]} />)

    expect(
      screen.getByRole('group', { name: 'Papel' })
    ).toHaveAccessibleDescription('Escolha um.')
  })
})
