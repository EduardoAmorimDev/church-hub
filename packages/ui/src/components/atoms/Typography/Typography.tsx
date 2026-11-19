import { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react'
import { tv } from '@church/ui/lib/tailwind-variants'
import { TYPOGRAPHY_VARIANTS, TypographyVariant } from './data'

const typography = tv({
  base: '',
  variants: {
    variant: TYPOGRAPHY_VARIANTS
  },
  defaultVariants: {
    variant: 'p1'
  }
})

export const tagsByVariant: Record<TypographyVariant, ElementType> = {
  d1: 'span',
  d2: 'span',
  d3: 'span',
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  f1: 'span',
  f2: 'span',
  f3: 'span',
  f3l: 'span',
  f4: 'span',
  p0: 'p',
  p1: 'p',
  p2: 'p',
  p2l: 'p',
  p3: 'p',
  n1: 'span',
  n2: 'span'
}

type TypographyOwnProps<T extends ElementType> = {
  variant?: TypographyVariant
  as?: T
  className?: string
  children?: ReactNode
}

export type TypographyProps<T extends ElementType = 'p'> =
  TypographyOwnProps<T> &
    Omit<ComponentPropsWithoutRef<T>, keyof TypographyOwnProps<T>>

export function Typography<T extends ElementType = 'p'>({
  variant = 'p1',
  as,
  className,
  children,
  ...props
}: TypographyProps<T>) {
  const Tag = (as ?? tagsByVariant[variant]) as ElementType

  return (
    <Tag className={typography({ variant, className })} {...props}>
      {children}
    </Tag>
  )
}
