import type { Meta, StoryObj } from '@storybook/nextjs'
import { Logo, LogoProps, LogoVariant } from './Logo'

const LOCKUPS: LogoVariant[] = [
  'symbol',
  'full',
  'vertical',
  'horizontalStacked',
  'acronym'
]

// why: Figma Logo `Background` (Light, Dark): only the logotype changes colour;
// on the brand gradient the container sets `text-on-brand`.
export const LogoLockups = () => (
  <div className="flex flex-col gap-4">
    <div
      className="bg-surface flex flex-wrap items-end gap-8 rounded-xl p-6"
      data-background="light"
    >
      {LOCKUPS.map(variant => (
        <Logo key={variant} variant={variant} />
      ))}
    </div>
    <div
      className="from-brand-gradient-start to-brand-gradient-end text-on-brand flex flex-wrap items-end gap-8 rounded-xl bg-linear-to-r p-6"
      data-background="dark"
    >
      {LOCKUPS.map(variant => (
        <Logo className="text-on-brand" key={variant} variant={variant} />
      ))}
    </div>
  </div>
)

export default {
  title: 'atoms/Logo',
  component: Logo,
  excludeStories: ['LogoLockups'],
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/7I9GnO3cTPpaJPOUfFsI9t/Lamb-Design-System?node-id=14079-205&m=dev'
    },
    docs: {
      description: {
        component:
          'The Lamb DS `Logo`: the five lockups of Figma Logo `Type`. The ink follows `neutral-999` (white in dark); the ring keeps the brand colours. Change the height with a `h-*` class (minimum 20px, the App push).'
      }
    }
  },
  args: {
    variant: 'full'
  },
  argTypes: {
    variant: {
      control: 'inline-radio',
      description:
        '`full` = Horizontal; `symbol` = ring alone; `vertical`, `horizontalStacked` and `acronym` = the other Figma lockups',
      options: LOCKUPS,
      table: { defaultValue: { summary: 'full' } }
    },
    label: {
      control: 'text',
      description: 'Accessible name',
      table: {
        defaultValue: { summary: 'Igreja Batista Filadélfia de Canoas' }
      }
    }
  }
} as Meta<LogoProps>

export const Full: StoryObj<LogoProps> = {}

export const SymbolOnly: StoryObj<LogoProps> = {
  args: { variant: 'symbol' }
}

export const Small: StoryObj<LogoProps> = {
  args: { className: 'h-6' }
}

export const Lockups: StoryObj<LogoProps> = {
  render: () => <LogoLockups />
}
