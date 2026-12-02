import { ComponentProps, ReactNode } from 'react'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'

// why: Figma `mol_app_top_bar` (14286:512): a 56px App bar with equal
// 96px slots, so a centred title stays centred without `leading`; the slots
// share the free space and grow past 96px for 3 trailing buttons.
const topBar = tv({
  slots: {
    root: 'flex h-14 items-center gap-1 bg-page px-0.5',
    slot: 'flex min-w-24 items-center',
    titleBlock: 'flex min-w-0 flex-col',
    title: [TYPOGRAPHY_VARIANTS.h4, 'm-0 truncate text-primary'],
    subtitle: [TYPOGRAPHY_VARIANTS.p3, 'm-0 truncate text-secondary']
  },
  variants: {
    align: {
      center: {
        slot: 'flex-1 basis-0',
        titleBlock: 'shrink items-center text-center'
      },
      left: { slot: 'flex-none', titleBlock: 'flex-1 items-start text-left' }
    },
    scrolled: { true: { root: 'border-b border-default' }, false: {} }
  },
  defaultVariants: { align: 'center', scrolled: false }
})

export type TopBarProps = Omit<ComponentProps<'header'>, 'title'> & {
  /** invariant: the screen's name, rendered as its `<h1>`. */
  title: ReactNode
  subtitle?: ReactNode
  /** invariant: 0 or 1 IconButton transparent neutral `medium` (back, close). */
  leading?: ReactNode
  /** invariant: up to 3 IconButton transparent neutral `medium`. */
  trailing?: ReactNode
  align?: 'center' | 'left'
  scrolled?: boolean
}

export const TopBar = ({
  align = 'center',
  className,
  leading,
  scrolled = false,
  subtitle,
  title,
  trailing,
  ...props
}: TopBarProps) => {
  const slots = topBar({ align, scrolled })

  return (
    <header {...props} className={slots.root({ className })}>
      <div
        className={slots.slot({ className: 'justify-start' })}
        data-slot="leading"
      >
        {leading}
      </div>
      <div className={slots.titleBlock()}>
        <h1 className={slots.title()}>{title}</h1>
        {subtitle != null && <p className={slots.subtitle()}>{subtitle}</p>}
      </div>
      <div
        className={slots.slot({ className: 'justify-end' })}
        data-slot="trailing"
      >
        {trailing}
      </div>
    </header>
  )
}
