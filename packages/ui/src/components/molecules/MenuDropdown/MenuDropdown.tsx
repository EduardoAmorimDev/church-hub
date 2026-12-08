'use client'

import {
  cloneElement,
  CSSProperties,
  Fragment,
  KeyboardEvent,
  KeyboardEventHandler,
  MouseEvent,
  MouseEventHandler,
  ReactElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState
} from 'react'
import { MenuItem, MenuItemProps } from './components'
import { tv } from '@church/ui/lib/tailwind-variants'
import { LAYER } from '@church/ui/utils'

const menuDropdown = tv({
  slots: {
    anchor: 'relative inline-flex',
    menu: [
      'flex min-w-45 flex-col p-2',
      LAYER.floating,
      'rounded-2xl border border-default bg-surface shadow-elevation-low-bottom-24'
    ],
    separator: 'py-1.5',
    separatorLine: 'block border-t border-default'
  },
  variants: {
    align: { start: {}, end: {} },
    side: { bottom: {}, top: {} },
    strategy: {
      absolute: { menu: 'absolute' },
      fixed: { menu: 'fixed' }
    }
  },
  compoundVariants: [
    { strategy: 'absolute', align: 'start', class: { menu: 'left-0' } },
    { strategy: 'absolute', align: 'end', class: { menu: 'right-0' } },
    { strategy: 'absolute', side: 'bottom', class: { menu: 'top-full mt-1' } },
    { strategy: 'absolute', side: 'top', class: { menu: 'bottom-full mb-1' } }
  ],
  defaultVariants: { align: 'start', side: 'bottom', strategy: 'absolute' }
})

// invariant: the 4px gap of `mt-1`/`mb-1`, applied by hand in `fixed`.
const FIXED_GAP = 4

const fixedPosition = (
  trigger: DOMRect,
  align: 'start' | 'end',
  side: 'bottom' | 'top'
): CSSProperties => ({
  ...(side === 'bottom'
    ? { top: trigger.bottom + FIXED_GAP }
    : { bottom: window.innerHeight - trigger.top + FIXED_GAP }),
  ...(align === 'start'
    ? { left: trigger.left }
    : { right: window.innerWidth - trigger.right })
})

type MenuTriggerProps = {
  onClick?: MouseEventHandler<HTMLElement>
  onKeyDown?: KeyboardEventHandler<HTMLElement>
  'aria-controls'?: string
  'aria-expanded'?: boolean
  'aria-haspopup'?: 'menu'
}

export type MenuDropdownProps = {
  /** invariant: a focusable element (a Button or IconButton) that opens the
   * menu; it receives `aria-haspopup`, `aria-expanded` and `aria-controls`. */
  trigger: ReactElement<MenuTriggerProps>
  items: MenuItemProps[]
  align?: 'start' | 'end'
  side?: 'bottom' | 'top'
  /** invariant: names the `role="menu"`; without it the menu is unnamed. */
  label?: string
  /** why: `fixed` escapes an `overflow` ancestor (a Table row) while the
   * menu stays in the anchor's DOM, so overlays keep their focus trap. */
  strategy?: 'absolute' | 'fixed'
}

const ENABLED_ITEM = '[role="menuitem"]:not(:disabled)'

type Placement = { flip: boolean; shift: number }

// why: Figma Menu "Perto do fim da tela: vira para cima e desliza na
// lateral"; the slide comes from the trigger and the menu width, so it never
// feeds back on its own result.
const placeMenu = (
  trigger: DOMRect,
  menu: DOMRect,
  align: 'start' | 'end',
  side: 'bottom' | 'top'
): Placement => {
  const left = align === 'start' ? trigger.left : trigger.right - menu.width
  const right = left + menu.width
  return {
    flip:
      side === 'bottom' &&
      window.innerHeight - trigger.bottom - FIXED_GAP < menu.height,
    shift:
      right > window.innerWidth
        ? window.innerWidth - right
        : left < 0
          ? -left
          : 0
  }
}

export const MenuDropdown = ({
  align = 'start',
  items,
  label,
  side = 'bottom',
  strategy = 'absolute',
  trigger
}: MenuDropdownProps) => {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<CSSProperties>()
  const [placement, setPlacement] = useState<Placement>({
    flip: false,
    shift: 0
  })
  const openedBy = useRef<'keyboard' | 'pointer'>('pointer')
  const anchorRef = useRef<HTMLSpanElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const shownSide = placement.flip ? 'top' : side
  const slots = menuDropdown({ align, side: shownSide, strategy })
  const firstDestructive = items.findIndex(item => item.color === 'destructive')

  const triggerOf = () =>
    anchorRef.current?.querySelector<HTMLElement>('[aria-haspopup="menu"]')

  const focusTrigger = () => triggerOf()?.focus()

  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const rect = triggerOf()?.getBoundingClientRect()
      const menu = menuRef.current?.getBoundingClientRect()
      if (!rect || !menu) return
      const next = placeMenu(rect, menu, align, side)
      setPlacement(next)
      if (strategy === 'fixed')
        setPosition(fixedPosition(rect, align, next.flip ? 'top' : side))
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [align, open, side, strategy])

  // why: Figma Menu: a pointer opens on the menu itself, the keyboard on the
  // first enabled item; with none, the menu keeps Esc in reach.
  useEffect(() => {
    if (!open) return
    const first =
      openedBy.current === 'keyboard'
        ? menuRef.current?.querySelector<HTMLElement>(ENABLED_ITEM)
        : null
    ;(first ?? menuRef.current)?.focus()

    const closeOutside = (event: globalThis.MouseEvent) => {
      if (
        event.target instanceof Node &&
        !anchorRef.current?.contains(event.target)
      )
        setOpen(false)
    }
    document.addEventListener('mousedown', closeOutside)
    return () => document.removeEventListener('mousedown', closeOutside)
  }, [open])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const enabled = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>(ENABLED_ITEM) ?? []
    )
    const index = enabled.findIndex(item => item === document.activeElement)
    const step = (delta: number) => {
      if (enabled.length === 0) return
      const from = index === -1 ? (delta > 0 ? -1 : 0) : index
      enabled[(from + delta + enabled.length) % enabled.length]?.focus()
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      step(1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      step(-1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      enabled[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      enabled[enabled.length - 1]?.focus()
    } else if (event.key === 'Escape') {
      // why: the Esc that closes the menu must not also close the overlay
      // (Dialog, Drawer, BottomSheet) the menu sits in.
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
      focusTrigger()
    } else if (event.key === 'Tab') {
      // why: Tab then leaves from the trigger, as if the menu was never open.
      setOpen(false)
      focusTrigger()
    }
  }

  // invariant: Enter and Space reach here as the button's own click, with
  // `detail` 0; a pointer click counts its presses from 1.
  const onTriggerClick = (event: MouseEvent<HTMLElement>) => {
    trigger.props.onClick?.(event)
    openedBy.current = event.detail === 0 ? 'keyboard' : 'pointer'
    setOpen(current => !current)
  }

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    trigger.props.onKeyDown?.(event)
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    openedBy.current = 'keyboard'
    if (open) menuRef.current?.querySelector<HTMLElement>(ENABLED_ITEM)?.focus()
    else setOpen(true)
  }

  return (
    <span className={slots.anchor()} ref={anchorRef}>
      {cloneElement(trigger, {
        'aria-controls': menuId,
        'aria-expanded': open,
        'aria-haspopup': 'menu',
        onClick: onTriggerClick,
        onKeyDown: onTriggerKeyDown
      })}
      {open && (
        <div
          aria-label={label}
          className={slots.menu()}
          id={menuId}
          onKeyDown={onKeyDown}
          ref={menuRef}
          role="menu"
          // why: runtime geometry from the trigger, which no token expresses.
          style={{
            ...(strategy === 'fixed' ? position : undefined),
            ...(placement.shift
              ? { transform: `translateX(${placement.shift}px)` }
              : undefined)
          }}
          tabIndex={-1}
        >
          {items.map((item, index) => (
            <Fragment key={`${item.label}-${index}`}>
              {index > 0 && index === firstDestructive && (
                <div className={slots.separator()} role="separator">
                  <span className={slots.separatorLine()} />
                </div>
              )}
              <MenuItem
                {...item}
                onSelect={() => {
                  setOpen(false)
                  focusTrigger()
                  item.onSelect?.()
                }}
              />
            </Fragment>
          ))}
        </div>
      )}
    </span>
  )
}
