'use client'

import { ReactNode } from 'react'
import { Avatar } from '../Avatar'
import { AvatarGroup } from '../AvatarGroup'
import { Checkbox } from '../Checkbox'
import { IconButton } from '../IconButton'
import { CellProps } from './Cell.types'
import { MenuDropdown } from '@church/ui/molecules/MenuDropdown'
import { getClonedResizedIcons } from '@church/ui/utils'
import { twMerge } from '@church/ui/lib/tailwind-merge'
import { tv } from '@church/ui/lib/tailwind-variants'

export const cell = tv({
  slots: {
    // Heights are fixed (spec.md FR-003) rather than content-driven, so that
    // truncating text can never change a row's height.
    container: 'flex min-w-0 shrink-0 items-center gap-2',
    content: 'flex min-w-0 flex-col gap-0.5',
    // why: `truncate` holds the label to one line with an ellipsis (FR-007),
    // and a disabled Table row (`data-disabled="true"`) mutes its text.
    primary: [
      'truncate font-medium text-primary text-size-50',
      'in-data-[disabled=true]:text-secondary'
    ],
    secondary: 'truncate font-normal text-secondary text-size-25',
    headerLabel: 'truncate font-medium text-secondary text-size-50',
    headerContainer: 'flex h-4 min-w-0 items-center gap-1.5',
    actions: 'flex items-center gap-2'
  },
  variants: {
    heading: {
      true: { container: 'h-10 px-2 py-3' },
      false: { container: 'h-14 px-2 py-1' }
    },
    // why: Figma Cell Density Default is 56, 64 with the sub-line.
    paragraph: {
      true: { container: 'h-16' },
      false: {}
    },
    type: {
      check: { container: 'size-8 justify-center p-2' },
      default: {},
      tag: {},
      action: {},
      avatar: {},
      avatarGroup: {}
    }
  },
  defaultVariants: { heading: false, paragraph: false }
})

type CellTextProps = {
  label: string
  paragraph?: string
  slots: ReturnType<typeof cell>
}

const CellText = ({ label, paragraph, slots }: CellTextProps) => (
  <div className={slots.content()}>
    <span className={slots.primary()}>{label}</span>
    {paragraph != null && (
      <span className={slots.secondary()}>{paragraph}</span>
    )}
  </div>
)

export const Cell = (props: CellProps) => {
  const { className, type } = props
  const paragraph =
    (type === 'default' || type === 'avatar') &&
    props.heading !== true &&
    props.paragraph != null
  const slots = cell({ heading: props.heading === true, paragraph, type })

  if (type === 'check') {
    return (
      <div className={twMerge(slots.container(), className)}>
        <Checkbox
          aria-label={props['aria-label']}
          checked={props.checked}
          disabled={props.heading === true ? undefined : props.disabled}
          indeterminate={props.indeterminate}
          onCheckedChange={props.onCheckedChange}
          size="small"
        />
      </div>
    )
  }

  if (type === 'default' && props.heading === true) {
    return (
      <div className={twMerge(slots.container(), className)}>
        <div className={slots.headerContainer()}>
          {props.iconLeft}
          <span className={slots.headerLabel()}>{props.label}</span>
          {props.iconRight}
        </div>
      </div>
    )
  }

  if (type === 'default') {
    const [icon]: ReactNode[] = getClonedResizedIcons({
      icons: [props.icon],
      size: 'medium'
    })

    return (
      <div className={twMerge(slots.container(), className)}>
        {icon}
        <CellText
          label={props.label}
          paragraph={props.paragraph}
          slots={slots}
        />
      </div>
    )
  }

  if (type === 'avatar') {
    return (
      <div className={twMerge(slots.container(), className)}>
        {/* why: the label beside it already names the person, so the Avatar
            is hidden from screen readers; an empty `src` shows initials. */}
        <Avatar
          aria-hidden="true"
          alt={props.label}
          initials={props.initials}
          size="small"
          src={props.src ?? ''}
        />
        <CellText
          label={props.label}
          paragraph={props.paragraph}
          slots={slots}
        />
      </div>
    )
  }

  if (type === 'avatarGroup') {
    return (
      <div className={twMerge(slots.container(), className)}>
        <AvatarGroup people={props.people} size="xSmall" />
      </div>
    )
  }

  if (type === 'tag') {
    return (
      <div className={twMerge(slots.container(), className)}>
        {props.icon}
        {props.tag}
        {props.action}
      </div>
    )
  }

  return (
    <div className={twMerge(slots.container(), className)}>
      <div className={slots.actions()}>
        {props.actions.map(action => {
          const button = (
            <IconButton
              aria-label={action['aria-label']}
              color="neutral"
              disabled={action.disabled}
              key={action['aria-label']}
              onClick={'onClick' in action ? action.onClick : undefined}
              size="small"
              variant="transparent"
            >
              {action.icon}
            </IconButton>
          )

          // why: `fixed` keeps the menu whole past the Table's overflow.
          return 'menu' in action ? (
            <MenuDropdown
              align="end"
              items={action.menu}
              key={action['aria-label']}
              label={action['aria-label']}
              strategy="fixed"
              trigger={button}
            />
          ) : (
            button
          )
        })}
      </div>
    </div>
  )
}
