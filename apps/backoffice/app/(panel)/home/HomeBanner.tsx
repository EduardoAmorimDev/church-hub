import Image from 'next/image'
import { Typography } from '@church/ui/atoms/Typography'

export type HomeBannerProps = {
  /** invariant: lower case, e.g. "domingo, 4 de outubro". */
  date: string
  /** why: sentence case ("Boa noite, Denis"); the display style sets the caps. */
  greeting: string
}

// why: Figma `inicio/banner` (796:40978) replaces the PageHeader on the Home:
// grey tone on tone, 151 high, 32 side padding, 24 radius; the two vectors
// keep the frame's position and transform (819:60115 and 819:60212).
export function HomeBanner({ date, greeting }: HomeBannerProps) {
  return (
    <section className="bg-subtle relative flex min-h-37.75 flex-col justify-center gap-1 overflow-hidden rounded-3xl px-8 py-8">
      <Image
        alt=""
        className="pointer-events-none absolute -top-9.25 right-23.25 max-w-none -scale-y-100 rotate-150"
        height={285}
        src="/home/banner-ring.svg"
        unoptimized
        width={256}
      />
      <Image
        alt=""
        className="pointer-events-none absolute -top-29.75 right-102.25 max-w-none"
        height={381}
        src="/home/banner-arc.svg"
        unoptimized
        width={343}
      />
      <Typography className="text-secondary relative m-0" variant="p1">
        {date}
      </Typography>
      <Typography as="h1" className="text-primary relative m-0" variant="d1">
        {greeting}
      </Typography>
    </section>
  )
}
