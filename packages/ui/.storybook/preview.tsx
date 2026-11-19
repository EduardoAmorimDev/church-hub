import type { Preview } from '@storybook/nextjs'
import 'material-symbols'
import './preview.css'
import '../src/models/enums'
import { CustomDocsContainer } from './containers'
import { ThemeDecorator } from './decorators'
import { themeGlobalTypes, themeInitialGlobals } from './theme'

const preview: Preview = {
  decorators: [ThemeDecorator],
  initialGlobals: themeInitialGlobals,
  globalTypes: themeGlobalTypes,
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i
      },
      expanded: true
    },
    docs: {
      container: CustomDocsContainer
    },
    layout: 'centered'
  },
  tags: ['autodocs']
}

export default preview
