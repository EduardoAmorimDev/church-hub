import {
  applyThemeAttributes,
  themeGlobalTypes,
  themeInitialGlobals
} from '../.storybook/theme'
import { PlatformEnum, ThemeEnum } from '@church/ui/models'

describe('storybook themes', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-theme')
    document.documentElement.removeAttribute('data-platform')
  })

  it('PlatformEnum F23: Panel and App, exported by the models', () => {
    expect(PlatformEnum.PANEL).toBe('panel')
    expect(PlatformEnum.APP).toBe('app')
    expect(Object.values(PlatformEnum)).toEqual(['panel', 'app'])
  })

  it('platform toolbar F23: declares Platform beside Theme, Panel by default', () => {
    expect(themeGlobalTypes.platform.name).toBe('Platform')
    expect(themeGlobalTypes.platform.toolbar.items).toEqual(['panel', 'app'])
    expect(themeGlobalTypes.theme.toolbar.items).toEqual(['light', 'dark'])
    expect(themeInitialGlobals).toEqual({ theme: 'light', platform: 'panel' })
  })

  it('platform toolbar F23: App sets data-platform, Panel removes it, theme follows', () => {
    const html = document.documentElement

    applyThemeAttributes(html, ThemeEnum.DARK, PlatformEnum.APP)
    expect(html).toHaveAttribute('data-platform', 'app')
    expect(html).toHaveAttribute('data-theme', 'dark')

    applyThemeAttributes(html, ThemeEnum.LIGHT, PlatformEnum.PANEL)
    expect(html).not.toHaveAttribute('data-platform')
    expect(html).toHaveAttribute('data-theme', 'light')

    applyThemeAttributes(html, ThemeEnum.LIGHT, PlatformEnum.APP)
    expect(html).toHaveAttribute('data-platform', 'app')
    expect(html).toHaveAttribute('data-theme', 'light')
  })
})
