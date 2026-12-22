import { Typography } from '@church/ui/atoms/Typography'
import { twMerge } from '@church/ui/lib/tailwind-merge'
import { Indicator, type IndicatorProps } from '../Indicator'

export type PanoramaIndicator = IndicatorProps & { id: string }

export type PanoramaProps = {
  /** invariant: four indicators, each keeping its own state. */
  indicators: PanoramaIndicator[]
  className?: string
}

// invariant: `h-full` fills the grid row it shares with a support card
// (task criterion 11); Figma `inicio/panorama` (796:40962).
export function Panorama({ className, indicators }: PanoramaProps) {
  return (
    <section
      aria-label="Panorama"
      className={twMerge(
        'border-default bg-surface flex h-full flex-col gap-4 rounded-2xl border p-6',
        className
      )}
    >
      <Typography as="h2" className="text-primary m-0" variant="h4">
        Panorama
      </Typography>
      <div className="grid grid-cols-2 gap-3">
        {indicators.map(({ id, ...indicator }) => (
          <Indicator key={id} {...indicator} />
        ))}
      </div>
    </section>
  )
}
