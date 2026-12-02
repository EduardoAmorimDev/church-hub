import { ComponentProps, ReactNode, useId } from 'react'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'

// why: Figma `mol_core_form_group` (14251:1243): two columns only in Painel
// desktop; App and a mobile viewport keep one. The `panel:` breakpoint and an
// ancestor `[data-viewport]` decide, as the Stack `auto` gaps.
export const FORM_GROUP_COLUMNS = [
  'grid grid-cols-1 gap-4',
  'panel:not-in-data-[viewport=mobile]:not-in-data-[platform=app]:grid-cols-2',
  'in-data-[viewport=desktop]:not-in-data-[platform=app]:grid-cols-2'
].join(' ')

const formGroup = tv({
  slots: {
    root: 'flex flex-col gap-4',
    title: [TYPOGRAPHY_VARIANTS.f1, 'text-primary'],
    fields: FORM_GROUP_COLUMNS
  }
})

export type FormGroupProps = Omit<ComponentProps<'div'>, 'title' | 'role'> & {
  title: ReactNode
  children: ReactNode
}

export const FormGroup = ({
  children,
  className,
  title,
  ...props
}: FormGroupProps) => {
  const titleId = `${useId()}-title`
  const slots = formGroup()

  return (
    <div
      {...props}
      aria-labelledby={titleId}
      className={slots.root({ className })}
      role="group"
    >
      <span className={slots.title()} id={titleId}>
        {title}
      </span>
      <div className={slots.fields()}>{children}</div>
    </div>
  )
}
