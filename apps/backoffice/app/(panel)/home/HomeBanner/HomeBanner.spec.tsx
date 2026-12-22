import fs from 'node:fs'
import path from 'node:path'
import { render, screen } from '@testing-library/react'
import { HomeBanner } from './HomeBanner'

describe('HomeBanner — C7: the greeting line', () => {
  it('C7 is named "Boa noite, Denis" and set in caps in Oswald', () => {
    render(
      <HomeBanner date="domingo, 4 de outubro" greeting="Boa noite, Denis" />
    )

    const greeting = screen.getByRole('heading', { name: 'Boa noite, Denis' })
    expect(greeting).toHaveClass('uppercase', 'font-oswald')
    expect(screen.getByText('domingo, 4 de outubro')).toBeInTheDocument()
  })
})

describe('HomeBanner — C8: the Figma graphic', () => {
  it('C8 renders decorative images from /home/banner that exist in public/', () => {
    const { container } = render(
      <HomeBanner date="domingo, 4 de outubro" greeting="Boa noite" />
    )

    const images = Array.from(container.querySelectorAll('img'))
    expect(images.length).toBeGreaterThan(0)
    for (const image of images) {
      expect(image).toHaveAttribute('alt', '')
      const src = image.getAttribute('src') ?? ''
      expect(src).toMatch(/^\/home\/banner/)
      const file = path.join(__dirname, '../../../../public', src)
      expect(fs.statSync(file).size).toBeGreaterThan(0)
    }
    expect(screen.queryAllByRole('img')).toHaveLength(0)
  })
})
