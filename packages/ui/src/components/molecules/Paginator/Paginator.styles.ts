import { buttonBase } from '@church/ui/atoms/Button'
import { fieldControl } from '@church/ui/utils'
import { tv } from '@church/ui/lib/tailwind-variants'

export const paginator = tv({
  slots: {
    root: [
      // why: the nav spans the row of a flex footer (Section) so
      // `justify-between` has room; Figma `mol_painel_pagination`
      // (13607:2556) has no own padding.
      'flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-2',
      'font-normal text-secondary text-size-50 leading-5'
    ],
    start: 'flex items-center gap-2',
    end: 'flex items-center gap-4',
    controls: 'flex items-center gap-2',
    cluster: 'flex items-center gap-1',
    // invariant: Figma spaces each arrow pair 8px apart, the pages 4px.
    arrows: 'flex items-center gap-2',
    supportingText: 'whitespace-nowrap text-secondary',
    selectBox: [
      fieldControl(),
      'relative flex h-10 w-17 items-center rounded-lg'
    ],
    select: [
      'h-full w-full cursor-pointer appearance-none rounded-lg bg-transparent',
      'pr-8 pl-2 font-sans text-primary text-size-50 outline-none'
    ],
    selectIcon: 'pointer-events-none absolute right-2 text-secondary',
    jumpField: 'w-16 *:min-w-0'
  }
})

export const pageButton = tv({
  extend: buttonBase,
  base: 'min-h-10 min-w-10 rounded-lg px-2 py-0 text-primary',
  variants: {
    current: {
      false: '',
      // why: the Figma outline is `action/primary` (black Painel, blue App).
      true: 'inset-ring inset-ring-action-primary'
    }
  },
  // why: page numbers keep `text-primary` (Paginator C4); the Flat Neutral
  // `text-action` of the Button base is out of this component's audit yet.
  compoundVariants: [
    {
      color: 'neutral',
      variant: 'transparent',
      class:
        'text-primary not-disabled:hover:text-primary not-disabled:active:text-primary'
    }
  ],
  defaultVariants: {
    color: 'neutral',
    current: false,
    variant: 'transparent'
  }
})
