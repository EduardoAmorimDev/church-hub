import Link from 'next/link'
import { Icon } from '@church/ui/atoms/Icon'
import { tv } from '@church/ui/lib/tailwind-variants'
import { NavigationBarItem, NavigationBarProps } from './NavigationBar.types'

// invariant: Figma `org_app_navigation_bar` (13158:4048): a 76px bar on
// bg/page; the raw drop shadow maps to elevation/low/above (user decision,
// 04/12/2026). The selected item is Style=Acent (13158:2292).
const navigationBar = tv({
  slots: {
    root: 'flex flex-col bg-page shadow-elevation-low-above',
    list: 'm-0 flex h-19 list-none p-0',
    cell: 'flex min-w-0 flex-1',
    item: [
      'flex w-full flex-col items-center gap-1 border-0 bg-transparent py-1.5',
      'cursor-pointer no-underline',
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring'
    ],
    icon: 'flex h-8 w-16 items-center justify-center rounded-lg px-4',
    label: 'text-size-100 font-medium',
    safe: 'bg-page'
  },
  variants: {
    selected: {
      true: { item: 'text-accent', icon: 'bg-accent-subtle' },
      false: { item: 'text-secondary' }
    },
    safeArea: {
      env: { safe: 'h-safe-area' },
      mock: {
        safe: [
          'flex h-8.5 items-center justify-center',
          'before:block before:h-1.25 before:w-33.5 before:rounded-full before:bg-text-primary'
        ]
      },
      none: {}
    }
  },
  defaultVariants: { safeArea: 'env', selected: false }
})

export const NavigationBar = ({
  'aria-label': ariaLabel = 'Navegação principal',
  className,
  items,
  safeArea = 'env'
}: NavigationBarProps) => {
  const shown = items.filter(
    (item): item is NavigationBarItem => item !== undefined
  )
  // invariant: one selected item at most; with several, the first wins.
  const selectedIndex = shown.findIndex(item => item.selected)
  const slots = navigationBar({ safeArea })

  return (
    <nav aria-label={ariaLabel} className={slots.root({ className })}>
      <ul className={slots.list()}>
        {shown.map((item, index) => {
          const selected = index === selectedIndex
          const itemSlots = navigationBar({ selected })
          const content = (
            <>
              <span className={itemSlots.icon()}>
                <Icon
                  fill={selected ? 1 : 0}
                  name={item.iconName}
                  size="large"
                />
              </span>
              <span className={itemSlots.label()}>{item.label}</span>
            </>
          )
          const shared = {
            'aria-current': selected ? ('page' as const) : undefined,
            className: itemSlots.item(),
            onClick: item.onClick
          }

          return (
            <li className={slots.cell()} key={`${item.label}-${index}`}>
              {item.href !== undefined ? (
                <Link {...shared} href={item.href}>
                  {content}
                </Link>
              ) : (
                <button {...shared} type="button">
                  {content}
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {safeArea !== 'none' && (
        <div aria-hidden="true" className={slots.safe()} />
      )}
    </nav>
  )
}
