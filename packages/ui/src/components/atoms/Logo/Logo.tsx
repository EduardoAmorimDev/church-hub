import { ComponentProps } from 'react'
import {
  acronymArt,
  fullArt,
  horizontalStackedArt,
  LogoArt,
  LogoTone,
  symbolArt,
  verticalArt
} from './data'
import { twMerge } from '@church/ui/lib/tailwind-merge'

// invariant: the ink follows `neutral-999` (white in dark); the three arcs
// keep the brand colours in both themes.
const TONE_CLASS: Record<LogoTone, string> = {
  ink: 'fill-current',
  red: 'fill-brand-red',
  blue: 'fill-brand-blue',
  teal: 'fill-brand-teal'
}

export type LogoVariant =
  | 'full'
  | 'symbol'
  | 'vertical'
  | 'horizontalStacked'
  | 'acronym'

// why: the five lockups of Figma Logo `Type`; `full` keeps the repo's name
// for Horizontal (prop convention decided on 2026-10-07).
const ART: Record<LogoVariant, LogoArt> = {
  full: fullArt,
  symbol: symbolArt,
  vertical: verticalArt,
  horizontalStacked: horizontalStackedArt,
  acronym: acronymArt
}

export type LogoProps = Omit<ComponentProps<'span'>, 'children'> & {
  /** invariant: `full` = Horizontal (119×40), `symbol` = ring (41×40),
   *  `vertical` (67×52), `horizontalStacked` (79×41), `acronym` (122×41). */
  variant?: LogoVariant
  label?: string
}

export const Logo = ({
  className,
  label = 'Igreja Batista Filadélfia de Canoas',
  variant = 'full',
  ...props
}: LogoProps) => {
  const art = ART[variant]

  return (
    <span
      {...props}
      aria-label={label}
      className={twMerge('text-neutral-999 inline-flex h-10', className)}
      role="img"
    >
      <svg
        aria-hidden
        className="block h-full w-auto"
        fill="none"
        focusable="false"
        viewBox={art.viewBox}
        xmlns="http://www.w3.org/2000/svg"
      >
        {art.paths.map(({ d, tone }, index) => (
          <path className={TONE_CLASS[tone]} d={d} key={index} />
        ))}
      </svg>
    </span>
  )
}
