import { render, screen } from '@testing-library/react'
import type { StoryContext } from '@storybook/nextjs'
import { ThemeDecorator } from '../.storybook/decorators'

// why: `next/font` only runs under Next's compiler; the decorator needs the
// class names, not the fonts.
jest.mock('next/font/google', () => ({
  Inter: () => ({ variable: 'font-inter-test' }),
  Oswald: () => ({ variable: 'font-oswald-test' })
}))

const Story = () => <p>História fictícia</p>

const Harness = ({ globals }: Pick<StoryContext, 'globals'>) =>
  ThemeDecorator(Story, { globals })

describe('storybook decorator', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-theme')
    document.documentElement.removeAttribute('data-platform')
  })

  it('theme decorator F23: Theme and Platform globals reach the <html>', () => {
    const html = document.documentElement
    const { rerender } = render(
      <Harness globals={{ theme: 'dark', platform: 'app' }} />
    )

    expect(screen.getByText('História fictícia')).toBeInTheDocument()
    expect(html).toHaveAttribute('data-theme', 'dark')
    expect(html).toHaveAttribute('data-platform', 'app')
    expect(html).toHaveClass('font-inter-test', 'font-oswald-test')

    rerender(<Harness globals={{ theme: 'light', platform: 'panel' }} />)
    expect(html).toHaveAttribute('data-theme', 'light')
    expect(html).not.toHaveAttribute('data-platform')
  })

  it('theme decorator F23: without globals it is Painel Light', () => {
    render(<Harness globals={{}} />)

    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    expect(document.documentElement).not.toHaveAttribute('data-platform')
  })
})
