import type { Meta, StoryObj } from '@storybook/nextjs'
import { PulseDot, PulseDotProps } from './PulseDot'

export default {
  title: 'atoms/PulseDot',
  component: PulseDot,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14287-2328'
    },
    docs: {
      description: {
        component:
          'Figma `atom_core_pulse_dot`: an 8px dot with a pulsing ring, always beside the text that explains it; at most one pulsing per screen.'
      }
    }
  },
  args: { color: 'neutral', pulse: true }
} as Meta<PulseDotProps>

export const Default: StoryObj<PulseDotProps> = {}

export const OverdueDeadline: StoryObj<PulseDotProps> = {
  render: () => (
    <span className="text-size-50 inline-flex items-center gap-2">
      <PulseDot color="destructive" />
      Relatório atrasado há 2 dias
    </span>
  )
}

export const Live: StoryObj<PulseDotProps> = {
  render: () => (
    <span className="text-size-50 inline-flex items-center gap-2">
      <PulseDot color="positive" />
      Encontro acontecendo agora
    </span>
  )
}

export const WithoutPulse: StoryObj<PulseDotProps> = {
  args: { color: 'accent', pulse: false }
}
