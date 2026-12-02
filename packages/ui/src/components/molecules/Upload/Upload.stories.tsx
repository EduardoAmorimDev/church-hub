import type { Meta, StoryObj } from '@storybook/nextjs'
import { Upload, UploadFile } from './Upload'

const FILES: UploadFile[] = [
  { id: 'f1', name: 'arquivo-exemplo.pdf', size: '1,2 MB', status: 'done' },
  {
    id: 'f2',
    name: 'planilha-exemplo.xlsx',
    size: '3,4 MB',
    status: 'uploading',
    progress: 40
  }
]

export default {
  title: 'molecules/Upload',
  component: Upload,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14171-208&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_core_upload`: a dashed drop area (`dropzone`), a ghost "Anexar arquivo" button (`button`) or a 64px avatar with "Trocar foto" (`avatar`). The component only shows `files` with their state and progress; sending them is the caller\'s. Hover and Drag are pointer states, shown live in the Dropzone story.'
      }
    }
  },
  args: {
    label: 'Documento',
    hint: 'PDF, JPG ou PNG até 5 MB'
  }
} satisfies Meta<typeof Upload>

type Story = StoryObj<typeof Upload>

export const Dropzone: Story = {}

export const WithError: Story = {
  args: { error: 'Arquivo maior que 5 MB. Escolha outro.' }
}

export const Disabled: Story = { args: { disabled: true, files: FILES } }

export const WithFiles: Story = { args: { files: FILES, multiple: true } }

export const AsButton: Story = { args: { files: FILES, variant: 'button' } }

export const AvatarWithInitials: Story = {
  args: { initials: 'PE', label: 'Foto de Pessoa Exemplo', variant: 'avatar' }
}

export const AvatarWithPhoto: Story = {
  args: {
    label: 'Foto de Pessoa Exemplo',
    src: 'https://placehold.co/128x128.png',
    variant: 'avatar'
  }
}
