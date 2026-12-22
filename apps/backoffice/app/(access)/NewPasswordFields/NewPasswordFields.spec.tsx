import { useForm } from 'react-hook-form'
import { render, screen } from '@testing-library/react'
import { NewPasswordFields } from './NewPasswordFields'

function Form() {
  const { control } = useForm({
    defaultValues: { password: '', confirmation: '' }
  })
  return <NewPasswordFields control={control} />
}

describe('NewPasswordFields', () => {
  it('SI20 asks for the password twice, with the hint on the first', () => {
    render(<Form />)

    const password = screen.getByLabelText('Senha')
    expect(password).toHaveAttribute('type', 'password')
    expect(password).toHaveAttribute('placeholder', 'Mínimo de 8 caracteres')
    expect(password).toHaveAccessibleDescription(
      'Mínimo de 8 caracteres, com letra e número.'
    )
    expect(screen.getByLabelText('Confirmar senha')).toHaveAttribute(
      'placeholder',
      'Repita a senha'
    )
  })
})
