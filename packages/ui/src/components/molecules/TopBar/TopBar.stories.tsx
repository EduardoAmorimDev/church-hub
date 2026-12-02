import type { Meta, StoryObj } from '@storybook/nextjs'
import { Icon } from '@church/ui/atoms/Icon'
import { IconButton } from '@church/ui/atoms/IconButton'
import { TopBar } from './TopBar'

const back = (
  <IconButton aria-label="Voltar" color="neutral" variant="transparent">
    <Icon name="arrow_back" />
  </IconButton>
)

const actions = (
  <>
    <IconButton aria-label="Buscar" color="neutral" variant="transparent">
      <Icon name="search" />
    </IconButton>
    <IconButton aria-label="Mais opções" color="neutral" variant="transparent">
      <Icon name="more_vert" />
    </IconButton>
  </>
)

export default {
  title: 'molecules/TopBar',
  component: TopBar,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14248-618&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_app_top_bar`: the App screen bar with an optional back or close button, the title as the screen `<h1>` and up to 3 trailing buttons. `align` center (default) or left; `scrolled` adds the bottom border.'
      }
    }
  },
  args: { leading: back, title: 'Tela de exemplo', trailing: actions }
} satisfies Meta<typeof TopBar>

type Story = StoryObj<typeof TopBar>

export const Center: Story = {}

export const Left: Story = { args: { align: 'left' } }

export const WithSubtitle: Story = {
  args: { subtitle: 'Subtítulo de exemplo' }
}

export const Scrolled: Story = { args: { scrolled: true } }

export const WithoutLeading: Story = { args: { leading: undefined } }
