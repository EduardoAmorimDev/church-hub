import { Meta, StoryObj } from '@storybook/nextjs'
import { Icon } from '../Icon'
import { Avatar, AvatarProps } from './Avatar'

const sizes = ['xSmall', 'small', 'medium', 'large', 'largePlus', 'xLarge']

export default {
  title: 'atoms/Avatar',
  component: Avatar,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=47-342&p=f&t=w0AKf7PLXcGNgESX-0'
    },
    docs: { description: { component: 'The Lamb DS `Avatar` component' } }
  },
  args: {
    alt: 'Pessoa Fictícia Exemplo',
    size: 'xSmall',
    src: 'https://imgs.search.brave.com/9fFZhGzGRaZuCAATXmPf8SBLFBtqScRqzGZ7Sik80Ec/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9zdGF0/aWMud2lraWEubm9j/b29raWUubmV0L2ph/bWVzY2FtZXJvbnNh/dmF0YXIvaW1hZ2Vz/LzYvNjMvQW5zb25f/YXZhdGFyLnBuZy9y/ZXZpc2lvbi9sYXRl/c3Q_Y2I9MjAyMjEw/MTQxMzQxMzk'
  },
  argTypes: {
    size: {
      description: 'The size of the avatar',
      table: {
        type: { summary: sizes.join(' | ') },
        defaultValue: { summary: 'xSmall' }
      },
      control: 'select',
      options: sizes
    },
    shape: {
      description: 'A circle for a person, a square for a group',
      table: {
        type: { summary: 'circle | square' },
        defaultValue: { summary: 'circle' }
      },
      control: 'select',
      options: ['circle', 'square']
    },
    src: {
      description: 'The source URL of the avatar image',
      table: { type: { summary: 'string' } },
      control: 'text'
    },
    alt: {
      description: 'The alt text for the avatar image',
      table: { type: { summary: 'string' } },
      control: 'text'
    }
  }
} as Meta<AvatarProps>

export const Default: StoryObj<AvatarProps> = {}

export const WithoutPhoto: StoryObj<AvatarProps> = {
  args: { src: '' }
}

export const BrokenPhoto: StoryObj<AvatarProps> = {
  args: { src: '/avatar-que-nao-existe.png' }
}

export const Square: StoryObj<AvatarProps> = {
  args: { alt: 'GC Exemplo', shape: 'square', size: 'medium', src: '' }
}

export const WithBadge: StoryObj<AvatarProps> = {
  args: { badge: <Icon name="cake" />, size: 'medium', src: '' }
}

export const Skeleton: StoryObj<AvatarProps> = {
  args: { loading: true, size: 'medium' }
}
