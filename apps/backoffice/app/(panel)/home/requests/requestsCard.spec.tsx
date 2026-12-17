import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  requestsCard,
  requestsErrorCard,
  requestsLoadingCard
} from './requestsCard'
import { fakeSummary } from '~/test/requests'

const CONTEXT =
  '8 de perfil · 2 de GC · a mais antiga há 9 dias · 9 podem ser aprovadas em lote'

describe('requestsCard', () => {
  it('CR68 with nothing pending there is no card', () => {
    expect(
      requestsCard('admin', fakeSummary({ total: 0 }), jest.fn())
    ).toBeNull()
  })

  it('CR1 shows the title, the context and the total, and both actions open the drawer', async () => {
    const onOpen = jest.fn()
    render(<>{requestsCard('admin', fakeSummary(), onOpen)?.render('hero')}</>)

    expect(
      screen.getByRole('heading', { name: 'Solicitações para aprovar' })
    ).toBeInTheDocument()
    expect(screen.getByText(CONTEXT)).toBeInTheDocument()
    expect(screen.getByText('+7')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /^Ver as 10/ }))
    await userEvent.click(screen.getByRole('button', { name: /^Revisar/ }))
    expect(onOpen).toHaveBeenCalledTimes(2)
  })

  it.each([
    [7, false],
    [8, true]
  ])('CR3 the oldest of %i days is in attention: %s', (days, attention) => {
    const card = requestsCard(
      'admin',
      fakeSummary({ maisAntigaHaDias: days }),
      jest.fn()
    )
    render(<>{card?.render('hero')}</>)
    const context = screen.getByText(new RegExp(`há ${days} dias`))

    if (attention) expect(context).toHaveClass('text-attention')
    else expect(context).not.toHaveClass('text-attention')
  })

  it('the error card names itself and retries; the loading one has no action', async () => {
    const onRetry = jest.fn()
    const { unmount } = render(
      <>{requestsErrorCard('mentor', onRetry).render('hero')}</>
    )
    expect(screen.getByText('Edições de GC para aprovar')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button'))
    expect(onRetry).toHaveBeenCalledTimes(1)
    unmount()

    render(<>{requestsLoadingCard.render('hero')}</>)
    expect(screen.queryByRole('button')).toBeNull()
  })
})
