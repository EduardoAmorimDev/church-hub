import type { Meta, StoryObj } from '@storybook/nextjs'
import { Progress, ProgressProps } from './Progress'

export default {
  title: 'atoms/Progress',
  component: Progress,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=47-345'
    },
    docs: {
      description: {
        component:
          'Figma `atom_core_progress_linear` and `atom_core_progress_circular`: progress with a known start and end, in steps of 10%. The value and the description carry the state, never the colour alone.'
      }
    }
  },
  args: { label: 'Progresso', value: 60, variant: 'linear', size: 'small' }
} as Meta<ProgressProps>

export const Linear: StoryObj<ProgressProps> = {}

export const GoalsInACard: StoryObj<ProgressProps> = {
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <Progress
        color="positive"
        description="Meta de 90% · faltam 2 encontros"
        label="Presença no mês"
        size="medium"
        value={80}
      />
      <Progress
        color="attention"
        description="3 de 10 · prazo amanhã"
        label="Relatórios enviados"
        size="medium"
        value={30}
      />
    </div>
  )
}

export const Circular: StoryObj<ProgressProps> = {
  args: { label: 'Cadastro', size: 'large', variant: 'circular', value: 60 }
}

export const SmallPlus: StoryObj<ProgressProps> = {
  args: { label: 'Envio do arquivo', size: 'smallPlus', value: 40 }
}
