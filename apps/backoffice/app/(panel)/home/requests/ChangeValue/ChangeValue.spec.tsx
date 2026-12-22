import { render, screen } from '@testing-library/react'
import { ChangeValue } from './ChangeValue'
import { FAKE_CHANGES } from '~/test/requests'
import type { RequestChange, RequestField } from '~/types/requests'

const BOND_NOTE = 'Aprovar cria o vínculo nos dois cadastros.'

const valueOf = (label: 'Atual' | 'Novo') => {
  const value = screen.getByText(label).nextElementSibling
  if (!(value instanceof HTMLElement)) throw new Error(`${label} has no value`)
  return value
}

const highlights = (container: HTMLElement) =>
  [...container.querySelectorAll('.bg-highlight')].map(node => node.textContent)

describe('ChangeValue', () => {
  it('CR16 shows Atual and Novo and highlights only what changed', () => {
    const { container } = render(<ChangeValue change={FAKE_CHANGES.telefone} />)

    expect(valueOf('Atual')).toHaveTextContent(/^\(11\) 90000-0001$/)
    expect(valueOf('Novo')).toHaveTextContent(/^\(11\) 98888-0002$/)
    expect(highlights(container)).toEqual(['98888-0002'])
    expect(valueOf('Atual').querySelector('.bg-highlight')).toBeNull()
  })

  it('CR18 an empty current value reads "Não informado" in text-disabled', () => {
    const change: RequestChange = {
      campo: 'profissao',
      atual: null,
      novo: 'Professora',
      alteradoNoPainelEm: null
    }
    render(<ChangeValue change={change} />)

    expect(valueOf('Atual')).toHaveTextContent(/^Não informado$/)
    expect(screen.getByText('Não informado')).toHaveClass('text-disabled')
    expect(valueOf('Novo')).toHaveTextContent(/^Professora$/)
  })

  it.each<[RequestChange['campo'], RequestChange, string]>([
    [
      'profissao',
      {
        campo: 'profissao',
        atual: 'Professora',
        novo: null,
        alteradoNoPainelEm: null
      },
      'Remover profissão'
    ],
    [
      'dataNascimento',
      {
        campo: 'dataNascimento',
        atual: '1986-06-18',
        novo: null,
        alteradoNoPainelEm: null
      },
      'Remover data de nascimento'
    ]
  ])(
    'CR19 removing %s reads in text-danger without a highlight',
    (_field, change, expected) => {
      const { container } = render(<ChangeValue change={change} />)

      expect(valueOf('Novo')).toHaveTextContent(expected)
      expect(screen.getByText(expected)).toHaveClass('text-danger')
      expect(highlights(container)).toEqual([])
    }
  )

  it('CR20 a spouse adds the name and the bond note', () => {
    render(<ChangeValue change={FAKE_CHANGES.estadoCivil} />)

    expect(valueOf('Novo')).toHaveTextContent(
      /^Casada · com Pessoa Exemplo 22$/
    )
    expect(screen.getByText(BOND_NOTE)).toBeInTheDocument()
  })

  it('CR20 without a spouse there is neither', () => {
    const change: RequestChange = {
      campo: 'estadoCivil',
      atual: { estado: 'Solteira', conjuge: null },
      novo: { estado: 'Viúva', conjuge: null },
      alteradoNoPainelEm: null
    }
    render(<ChangeValue change={change} />)

    expect(valueOf('Novo')).toHaveTextContent(/^Viúva$/)
    expect(screen.queryByText(/· com/)).toBeNull()
    expect(screen.queryByText(BOND_NOTE)).toBeNull()
  })

  it.each<[RequestField, string]>([
    ['telefone', 'O telefone foi alterado'],
    ['email', 'O e-mail foi alterado'],
    ['profissao', 'A profissão foi alterada'],
    ['endereco', 'O endereço foi alterado'],
    ['dataNascimento', 'A data de nascimento foi alterada'],
    ['estadoCivil', 'O estado civil foi alterado'],
    ['diaHorario', 'O horário da reunião foi alterado']
  ])('CR21 a %s changed in the Painel shows the warning', (field, start) => {
    const change = {
      ...FAKE_CHANGES[field],
      alteradoNoPainelEm: '2026-12-09T13:00:00.000Z'
    }
    render(<ChangeValue change={change} />)

    const text = screen.getByText(
      `${start} no Painel em 09/12, depois do pedido. Aprovar substitui o valor atual.`
    )
    expect(text).toHaveClass('text-attention')
  })

  it('CR21 without a change in the Painel there is no warning', () => {
    render(<ChangeValue change={FAKE_CHANGES.telefone} />)

    expect(screen.queryByText(/no Painel em/)).toBeNull()
  })

  it('is side by side from the desktop up, and stacked everywhere when forced', () => {
    const { container, rerender } = render(
      <ChangeValue change={FAKE_CHANGES.telefone} />
    )
    const list = container.querySelector('dl')

    expect(list).toHaveClass('flex-col', 'desktop-up:flex-row')

    rerender(<ChangeValue change={FAKE_CHANGES.telefone} stacked />)

    expect(list).toHaveClass('flex-col')
    expect(list).not.toHaveClass('desktop-up:flex-row')
  })
})
