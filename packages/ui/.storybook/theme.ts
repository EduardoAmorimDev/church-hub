import { PlatformEnum, ThemeEnum } from '../src/models/enums'

// why: the four Figma themes are two root attributes (Temas dev note); kept
// apart from the decorator so a spec can drive it without `next/font`.
export const applyThemeAttributes = (
  root: HTMLElement,
  theme: ThemeEnum,
  platform: PlatformEnum
) => {
  root.setAttribute('data-theme', theme)
  if (platform === PlatformEnum.APP) root.setAttribute('data-platform', 'app')
  else root.removeAttribute('data-platform')
}

export const themeGlobalTypes = {
  theme: {
    name: 'Theme',
    description: 'Global theme',
    toolbar: {
      icon: 'sun',
      items: Object.values(ThemeEnum),
      dynamicTitle: true
    }
  },
  platform: {
    name: 'Platform',
    description: 'Figma platform: Panel (Painel) or App',
    toolbar: {
      icon: 'mobile',
      items: Object.values(PlatformEnum),
      dynamicTitle: true
    }
  }
}

export const themeInitialGlobals = {
  theme: ThemeEnum.LIGHT,
  platform: PlatformEnum.PANEL
}
