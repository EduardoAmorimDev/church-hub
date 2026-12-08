import type { Meta, StoryObj } from '@storybook/nextjs'
import { NavigationBar, NavigationBarItem, NavigationBarProps } from '.'

// invariant: synthetic data only (constitution, Principle V).
const home: NavigationBarItem = {
  href: '#inicio',
  iconName: 'home',
  label: 'Início',
  selected: true
}
const groups: NavigationBarItem = {
  href: '#grupos',
  iconName: 'groups',
  label: 'Grupos'
}
const agenda: NavigationBarItem = {
  href: '#agenda',
  iconName: 'calendar_today',
  label: 'Agenda'
}
const giving: NavigationBarItem = {
  href: '#ofertas',
  iconName: 'volunteer_activism',
  label: 'Ofertas'
}
const profile: NavigationBarItem = {
  href: '#perfil',
  iconName: 'person',
  label: 'Perfil'
}

export default {
  title: 'organisms/NavigationBar',
  component: NavigationBar,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=13158-4048&m=dev'
    },
    docs: {
      description: {
        component:
          'The Lamb DS `NavigationBar` (`org_app_navigation_bar`): the App bottom bar with 3 to 5 main destinations, always the same and in the same order, one selected. Actions such as Adicionar use the FAB, never the bar.'
      }
    }
  },
  decorators: [
    Story => (
      <div className="max-w-100" data-platform="app">
        <Story />
      </div>
    )
  ],
  args: {
    items: [home, groups, agenda, giving, profile],
    safeArea: 'mock'
  },
  argTypes: {
    safeArea: {
      control: 'select',
      options: ['env', 'mock', 'none'],
      table: { defaultValue: { summary: 'env' } }
    },
    items: { control: false }
  }
} as Meta<NavigationBarProps>

// invariant: Figma use case `14301:8633`, "Tela do App" (current item selected).
export const FiveItems: StoryObj<NavigationBarProps> = {}

export const FourItems: StoryObj<NavigationBarProps> = {
  args: { items: [home, groups, agenda, profile] }
}

export const ThreeItems: StoryObj<NavigationBarProps> = {
  args: { items: [home, groups, profile] }
}
