import { Button } from '@church/ui/atoms/Button'
import { Icon } from '@church/ui/atoms/Icon'
import { Typography } from '@church/ui/atoms/Typography'

type Props = { title: string; onBack: () => void; disabled?: boolean }

/** "Voltar" and the title of a step that takes over the modal's body. */
export function StepHeader({ title, onBack, disabled }: Props) {
  return (
    <>
      <Button
        className="self-start"
        color="neutral"
        disabled={disabled}
        onClick={onBack}
        size="small"
        startIcon={<Icon name="chevron_left" />}
        variant="ghost"
      >
        Voltar
      </Button>
      <Typography
        as="h3"
        className="text-primary m-0 wrap-break-word"
        variant="f1"
      >
        {title}
      </Typography>
    </>
  )
}
