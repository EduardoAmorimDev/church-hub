import { useId } from 'react'
import { Checkbox } from '@church/ui/atoms/Checkbox'
import { HelperText } from '@church/ui/atoms/HelperText'
import { Typography } from '@church/ui/atoms/Typography'
import type { PanelRole } from '~/types/settings'

/** invariant: every list of roles follows this order (criterion 23). */
export const PANEL_ROLES: ReadonlyArray<{
  role: PanelRole
  label: string
  description: string
}> = [
  {
    role: 'admin',
    label: 'Administrador',
    description: 'Vê e faz tudo, inclusive dar acesso ao Painel.'
  },
  {
    role: 'mentor',
    label: 'Mentor',
    description:
      'Acompanha os GCs da carteira: relatórios, cobranças e pedidos de edição.'
  },
  {
    role: 'secretaria',
    label: 'Secretaria',
    description:
      'Cuida do cadastro de membros e visitantes e aprova alterações de perfil.'
  }
]

type Props = {
  value: ReadonlyArray<PanelRole>
  onChange: (roles: PanelRole[]) => void
  error?: string
  disabled?: boolean
}

export function RoleFields({ value, onChange, error, disabled }: Props) {
  const titleId = useId()
  const errorId = useId()

  const toggle = (role: PanelRole, checked: boolean) =>
    onChange(
      PANEL_ROLES.map(item => item.role).filter(item =>
        item === role ? checked : value.includes(item)
      )
    )

  return (
    <div
      aria-describedby={error ? errorId : undefined}
      aria-labelledby={titleId}
      className="flex flex-col gap-2"
      role="group"
    >
      <Typography
        as="h4"
        className="text-primary m-0"
        id={titleId}
        variant="f1"
      >
        Papel
      </Typography>
      <div className="flex flex-col gap-5.5">
        {PANEL_ROLES.map(({ role, label, description }) => (
          <Checkbox
            // why: the DS row puts the description inside the <label>; the name
            // stays the role alone and the description describes it.
            aria-label={label}
            checked={value.includes(role)}
            description={description}
            disabled={disabled}
            key={role}
            label={label}
            onCheckedChange={checked => toggle(role, checked)}
            state={error ? 'error' : 'default'}
          />
        ))}
      </div>
      {error && (
        <HelperText id={errorId} role="alert" state="error">
          {error}
        </HelperText>
      )}
    </div>
  )
}
