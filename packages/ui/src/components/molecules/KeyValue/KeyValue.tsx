import { ComponentProps, createContext, ReactNode, useContext } from 'react'
import { Icon, IconName } from '@church/ui/atoms/Icon'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'
import { SKELETON_PULSE } from '@church/ui/utils'

// why: Figma `mol_core_key_value` (14285:1166): Compact (the Default) is a
// bare p3/p2l pair; Default density pads 12/0 in p1 over a 1px divider. The
// last pair of a list drops its divider.
const keyValue = tv({
  slots: {
    root: 'flex last:border-b-0',
    label: 'flex items-center gap-2 text-secondary',
    value: 'm-0 min-w-0 text-primary',
    skeleton: ['block w-16 rounded-lg bg-hover', SKELETON_PULSE]
  },
  variants: {
    density: {
      compact: {
        label: TYPOGRAPHY_VARIANTS.p3,
        value: TYPOGRAPHY_VARIANTS.p2l,
        skeleton: 'h-3'
      },
      default: {
        root: 'py-3',
        label: TYPOGRAPHY_VARIANTS.p1,
        value: TYPOGRAPHY_VARIANTS.p1,
        skeleton: 'h-3.5'
      }
    },
    layout: {
      horizontal: {
        root: 'items-center justify-between gap-content-gap-large',
        value: 'text-right'
      },
      vertical: { root: 'flex-col' }
    },
    divider: { true: { root: 'border-b border-default' }, false: {} }
  },
  compoundVariants: [
    { density: 'compact', layout: 'vertical', class: { root: 'gap-0.5' } },
    { density: 'default', layout: 'vertical', class: { root: 'gap-1' } }
  ],
  defaultVariants: {
    density: 'compact',
    divider: false,
    layout: 'horizontal'
  }
})

const InList = createContext(false)

export type KeyValueProps = {
  label: ReactNode
  /** invariant: any node, so a `ValueAction` can stand as the value. */
  value?: ReactNode
  density?: 'compact' | 'default'
  layout?: 'horizontal' | 'vertical'
  /** invariant: only drawn in the `default` density. */
  divider?: boolean
  iconName?: IconName
  // invariant: Figma State=Skeleton: the label stays, the value pulses.
  loading?: boolean
  className?: string
}

export const KeyValue = ({
  className,
  density = 'compact',
  divider = true,
  iconName,
  label,
  layout = 'horizontal',
  loading = false,
  value
}: KeyValueProps) => {
  const inList = useContext(InList)
  const slots = keyValue({
    density,
    divider: density === 'default' && divider,
    layout
  })
  const Root = inList ? 'div' : 'dl'

  return (
    <Root className={slots.root({ className })}>
      <dt className={slots.label()}>
        {iconName && <Icon name={iconName} size="medium" />}
        {label}
      </dt>
      <dd className={slots.value()}>
        {loading ? (
          <span aria-busy="true" className={slots.skeleton()} />
        ) : (
          value
        )}
      </dd>
    </Root>
  )
}

export type KeyValueListProps = ComponentProps<'dl'>

export const KeyValueList = ({ children, ...props }: KeyValueListProps) => (
  <dl {...props}>
    <InList.Provider value>{children}</InList.Provider>
  </dl>
)
