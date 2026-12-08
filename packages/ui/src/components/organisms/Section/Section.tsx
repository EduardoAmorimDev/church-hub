import { useId } from 'react'
import { Spinner } from '@church/ui/atoms/Spinner'
import { tv } from '@church/ui/lib/tailwind-variants'
import { EmptyState } from '@church/ui/molecules/EmptyState'
import { SectionProps } from './Section.types'

// invariant: Figma Section (14442:2683): one bordered card, 24px padding and
// 16px between the bands, with no divider and no padding of their own.
const section = tv({
  slots: {
    root: [
      'flex min-w-0 flex-col gap-4 p-6',
      'rounded-2xl border border-default bg-surface'
    ],
    head: 'flex flex-col gap-4',
    top: 'flex flex-wrap items-start justify-between gap-4',
    titles: 'flex flex-col gap-1',
    title: 'm-0 text-size-100 font-medium text-primary',
    description: 'm-0 text-size-50 leading-5 font-normal text-secondary',
    actions: 'flex flex-wrap items-center gap-2',
    tools: 'flex flex-wrap items-center gap-3',
    search: 'shrink grow basis-80 min-w-70 max-w-90',
    filters: 'ml-auto flex flex-wrap items-center gap-2',
    bar: 'flex flex-col gap-3',
    chips: 'flex flex-wrap items-center gap-2',
    body: 'flex min-w-0 flex-col gap-2.5',
    footer: 'flex items-center gap-4',
    state: 'flex flex-1 flex-col items-center justify-center'
  },
  variants: {
    // invariant: Figma Section "Chips → 12": under the chips band the root's
    // 16 between bands loses 4, so body (or state) sits 12 below; the footer
    // keeps its 16 from the body.
    chips: { true: { head: '-mb-1' }, false: {} }
  },
  defaultVariants: { chips: false }
})

const present = (node: unknown) => node != null && node !== false

export const Section = ({
  actions,
  children,
  chips,
  className,
  description,
  empty,
  error,
  filters,
  footer,
  footerType = 'button',
  headingLevel = 2,
  id,
  search,
  simple = false,
  state = 'default',
  title,
  titleHidden = false
}: SectionProps) => {
  const titleId = useId()
  const Heading = `h${headingLevel}` as const
  const topless = titleHidden && !present(description) && !present(actions)
  const slots = section({ chips: present(chips) })
  const heading = (
    <Heading className={titleHidden ? 'sr-only' : slots.title()} id={titleId}>
      {title}
    </Heading>
  )
  const stateProps = state === 'empty' ? empty : error
  const tools = !simple && (present(search) || present(filters)) && (
    <div className={slots.tools()}>
      <div className={slots.search()}>{search}</div>
      {present(filters) && <div className={slots.filters()}>{filters}</div>}
    </div>
  )
  // invariant: Figma Section "Barra → 12 com chips · 16 sem": with chips the
  // bar and the band share a 12px group; without them the head's 16 stays.
  const chipBand = present(chips) && (
    <div className={slots.chips()}>{chips}</div>
  )

  return (
    <section
      aria-busy={state === 'loading' ? 'true' : undefined}
      aria-labelledby={titleId}
      className={slots.root({ className })}
      id={id}
    >
      <div className={slots.head()}>
        {topless ? (
          heading
        ) : (
          <div className={slots.top()}>
            <div className={slots.titles()}>
              {heading}
              {present(description) && (
                <p className={slots.description()}>{description}</p>
              )}
            </div>
            {present(actions) && (
              <div className={slots.actions()}>{actions}</div>
            )}
          </div>
        )}
        {tools && chipBand ? (
          <div className={slots.bar()}>
            {tools}
            {chipBand}
          </div>
        ) : (
          tools || chipBand
        )}
      </div>
      {state === 'default' ? (
        <>
          <div className={slots.body()}>{children}</div>
          {present(footer) && (
            <div className={slots.footer()} data-type={footerType}>
              {footer}
            </div>
          )}
        </>
      ) : (
        <div className={slots.state()} data-state={state}>
          {state === 'loading' ? (
            <Spinner color="neutral" size="medium" />
          ) : (
            stateProps && (
              <EmptyState
                {...stateProps}
                size="medium"
                status={state === 'empty' ? 'neutral' : 'error'}
                variant="page"
              />
            )
          )}
        </div>
      )}
    </section>
  )
}
