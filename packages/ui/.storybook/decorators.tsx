import type { StoryContext } from '@storybook/nextjs'
import { Inter, Oswald } from 'next/font/google'
import { ReactElement, useEffect } from 'react'
import { PlatformEnum, ThemeEnum } from '../src/models/enums'
import { applyThemeAttributes } from './theme'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter'
})

const oswald = Oswald({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-oswald'
})

// why: typed by the one field it reads, so a spec can render it with the
// Theme and Platform globals without a whole StoryContext.
export const ThemeDecorator = (
  Story: () => ReactElement,
  { globals }: Pick<StoryContext, 'globals'>
) => {
  const theme = globals?.theme ?? ThemeEnum.LIGHT
  const platform = globals?.platform ?? PlatformEnum.PANEL

  useEffect(() => {
    const html = document.documentElement

    html.className = ''
    html.classList.add(inter.variable, oswald.variable)
    applyThemeAttributes(html, theme, platform)
  }, [theme, platform])

  useEffect(() => {
    const body = document.body
    const backgroundToken = 'bg-page'

    if (body.classList.contains(backgroundToken)) return
    body.classList.add(backgroundToken)
  }, [])

  return <>{Story()}</>
}
