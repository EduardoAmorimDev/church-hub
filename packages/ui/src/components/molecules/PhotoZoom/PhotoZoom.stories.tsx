import type { Meta, StoryObj } from '@storybook/nextjs'
import { PhotoZoom } from './PhotoZoom'

export default {
  title: 'molecules/PhotoZoom',
  component: PhotoZoom,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14254-973&m=dev'
    },
    docs: {
      description: {
        component:
          'Figma `mol_core_photo_zoom`: an 80px `Avatar` with a zoom badge that opens the whole photo over the scrim. Esc, the close button or a click outside close it and focus returns to the avatar. Without a photo (initials, or one that fails) there is nothing to zoom.'
      }
    }
  },
  args: { name: 'Pessoa Exemplo', src: 'https://placehold.co/640x480.png' }
} satisfies Meta<typeof PhotoZoom>

type Story = StoryObj<typeof PhotoZoom>

export const WithPhoto: Story = {}

export const WithoutPhoto: Story = { args: { src: undefined } }

export const BrokenPhoto: Story = {
  args: { src: '/foto-que-nao-existe.png' }
}
