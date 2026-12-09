import { Typography } from '@church/ui/atoms/Typography'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'
import { Breadcrumb } from '@church/ui/molecules/Breadcrumb'
import { PageHeaderProps } from './PageHeader.types'

// invariant: Figma `_org_painel_page_header` (13505:4430, instances
// 13631:18463 and 14114:1426): no padding of its own (the Page's `<main>`
// pads it), Headline/X Large title, centred row; on Mobile with a FAB the
// actions give way to it (`page-fab:`), tabs and chips stay.
const pageHeader = tv({
  slots: {
    root: 'flex flex-col gap-6',
    // why: Figma Header Content (13505:4444, Tablet 14444:3015) never wraps:
    // the titles fill and may break into two lines, the actions keep their width.
    row: 'flex flex-nowrap items-center justify-between gap-4',
    titles: 'flex min-w-0 flex-1 flex-col gap-1',
    title: ['m-0 text-primary', TYPOGRAPHY_VARIANTS.h1],
    greeting: 'm-0',
    description: ['m-0 text-secondary', TYPOGRAPHY_VARIANTS.p2l],
    actions: 'flex shrink-0 items-center gap-2 page-fab:hidden',
    chips: 'flex flex-wrap gap-2'
  }
})

export const PageHeader = ({
  actions,
  breadcrumb,
  chips,
  description,
  greeting,
  tabs,
  title,
  type = 'primary'
}: PageHeaderProps) => {
  const slots = pageHeader()
  const primary = type === 'primary'

  return (
    <header className={slots.root()}>
      <div className={slots.row()}>
        <div className={slots.titles()}>
          {primary && breadcrumb && <Breadcrumb items={breadcrumb} />}
          {primary ? (
            <h1 className={slots.title()}>{title}</h1>
          ) : (
            <Typography as="h1" className={slots.greeting()} variant="d3">
              {greeting || title}
            </Typography>
          )}
          {description && <p className={slots.description()}>{description}</p>}
        </div>
        {actions && <div className={slots.actions()}>{actions}</div>}
      </div>
      {primary && tabs}
      {primary && chips && (
        <div
          aria-label="Filtros rápidos"
          className={slots.chips()}
          role="group"
        >
          {chips}
        </div>
      )}
    </header>
  )
}
