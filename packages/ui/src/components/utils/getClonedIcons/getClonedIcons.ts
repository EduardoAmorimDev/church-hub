import { cloneElement, ReactElement } from 'react'
import { IconProps } from '../../atoms/Icon'
import { Size } from '@church/ui/models'
import { twMerge } from '@church/ui/lib/tailwind-merge'

type SizeStep = 'forward' | 'backward'

type GetClonedIconsParams = {
  className?: string
  disabled?: boolean
  icons: (ReactElement | undefined)[]
  size?: Size
  sizeStep?: SizeStep
}
const iconSizesMap: Record<SizeStep, Partial<Record<Size, Size>>> = {
  forward: {
    xSmall: 'small',
    small: 'medium',
    medium: 'large',
    large: 'xLarge'
  },
  backward: {
    small: 'xSmall',
    medium: 'small',
    large: 'medium',
    xLarge: 'large'
  }
}

export const getClonedResizedIcons = ({
  className,
  disabled,
  icons,
  size = 'medium',
  sizeStep
}: GetClonedIconsParams) => {
  return icons?.map(icon => {
    if (!icon) return null
    const isIcon =
      typeof (icon.props as IconProps | undefined)?.name === 'string'
    // why: only Icon glyphs take the size; an interactive element (a button)
    // passes untouched, so it keeps its own layout.
    return isIcon
      ? cloneElement(icon, {
          size: sizeStep ? iconSizesMap[sizeStep][size] : size,
          disabled,
          ...(className && {
            className: twMerge(
              className,
              (icon.props as IconProps | undefined)?.className
            )
          })
        } as Partial<IconProps>)
      : icon
  })
}
