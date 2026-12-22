import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { WalletFields, walletSummary } from './WalletFields'

const GROUPS = [
  { id: 'gc-1', nome: 'GC Alfa', rede: null },
  { id: 'gc-2', nome: 'GC Beta', rede: null }
]

function Host({ initial }: { initial: string[] }) {
  const [value, setValue] = useState(initial)
  return <WalletFields groups={GROUPS} onChange={setValue} value={value} />
}

describe('WalletFields', () => {
  it.each([
    [[], 'Nenhum GC na carteira.'],
    [['gc-2'], '1 GC na carteira: Beta.'],
    [['gc-1', 'gc-2'], '2 GCs na carteira: Alfa, Beta.'],
    [['gc-1', 'gc-que-saiu'], '2 GCs na carteira: Alfa.'],
    [['gc-que-saiu'], '1 GC na carteira.']
  ])('ST44 %j → "%s"', (selected, text) => {
    expect(walletSummary(GROUPS, selected)).toBe(text)
  })

  it('ST45 Limpar empties the carteira and the focus stays in the group', async () => {
    render(<Host initial={['gc-2']} />)

    await userEvent.click(screen.getByRole('button', { name: 'Limpar' }))
    expect(screen.queryByRole('button', { name: 'Limpar' })).toBeNull()
    expect(screen.getByText('Nenhum GC na carteira.')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: /Carteira/ })).toHaveFocus()
  })
})
