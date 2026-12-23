'use client'

import { DragEvent, ReactNode, useId, useRef, useState } from 'react'
import { Avatar } from '@church/ui/atoms/Avatar'
import { Button } from '@church/ui/atoms/Button'
import { Icon } from '@church/ui/atoms/Icon'
import { IconButton } from '@church/ui/atoms/IconButton'
import { Progress } from '@church/ui/atoms/Progress'
import { TYPOGRAPHY_VARIANTS } from '@church/ui/atoms/Typography/data'
import { tv } from '@church/ui/lib/tailwind-variants'

// why: Figma `mol_core_upload` (14171:208): a dashed drop area with the
// instruction and the formats, a row per file below; the drag state paints
// the accent, an error the danger border, and disabled drops the list.
const upload = tv({
  slots: {
    root: 'flex flex-col gap-2',
    label: [TYPOGRAPHY_VARIANTS.p1, 'text-primary'],
    area: [
      'flex flex-col items-center gap-2 rounded-xl p-6 text-center',
      'border border-dashed border-control bg-surface transition-colors'
    ],
    icon: 'text-icon-32! text-secondary',
    instruction: [TYPOGRAPHY_VARIANTS.p2l, 'm-0 text-primary'],
    link: 'cursor-pointer border-0 bg-transparent p-0 text-link',
    hint: [TYPOGRAPHY_VARIANTS.p3, 'm-0 text-secondary'],
    error: [TYPOGRAPHY_VARIANTS.p3, 'm-0 text-danger'],
    buttonRow: 'flex items-center gap-3',
    avatarRow: 'flex items-center gap-4',
    avatarActions: 'flex items-center gap-2',
    files: 'm-0 flex list-none flex-col gap-2 p-0',
    file: 'flex items-center gap-3 rounded-xl border border-default bg-surface p-3',
    thumb: [
      'flex size-12 shrink-0 items-center justify-center rounded-lg bg-hover',
      'text-secondary'
    ],
    fileText: 'flex min-w-0 flex-1 flex-col',
    fileName: [TYPOGRAPHY_VARIANTS.f3l, 'truncate text-primary'],
    fileMeta: [
      TYPOGRAPHY_VARIANTS.p3,
      'flex items-center gap-1 text-secondary'
    ],
    bar: 'w-50 *:first:hidden'
  },
  variants: {
    state: {
      idle: { area: 'hover:bg-hover' },
      drag: {
        area: 'border-2 border-accent-solid bg-accent-subtle',
        instruction: 'text-accent'
      },
      error: { area: 'border-danger-solid hover:bg-hover' },
      disabled: {
        area: 'border-default bg-disabled',
        label: 'text-disabled',
        instruction: 'text-disabled',
        link: 'cursor-not-allowed text-disabled',
        hint: 'text-disabled',
        icon: 'text-disabled'
      }
    }
  },
  defaultVariants: { state: 'idle' }
})

export type UploadFile = {
  id: string
  name: string
  /** invariant: already formatted for display ("2,4 MB"). */
  size: string
  status: 'uploading' | 'done'
  /** invariant: 0 to 100, read while `uploading`. */
  progress?: number
}

export type UploadProps = {
  variant?: 'dropzone' | 'button' | 'avatar'
  label?: ReactNode
  hint?: ReactNode
  error?: ReactNode
  accept?: string
  multiple?: boolean
  disabled?: boolean
  files?: UploadFile[]
  onFilesSelect?: (files: File[]) => void
  /** invariant: a file row passes its `id`; the avatar's "Remover" none. */
  onRemove?: (id?: string) => void
  /** invariant: `avatar` only - the photo, else the initials on bg-hover. */
  src?: string
  initials?: string
  className?: string
}

/** invariant: the `accept` attribute's rules: `.ext`, `type/*` or a type.
 * why: a file whose type the browser does not know cannot be judged by type,
 * so a type rule lets it through instead of dropping it in silence. */
const isAccepted = ({ name, type }: File, accept = '') => {
  const rules = accept
    .split(',')
    .map(rule => rule.trim().toLowerCase())
    .filter(Boolean)
  if (rules.length === 0) return true
  return rules.some(rule =>
    rule.startsWith('.')
      ? name.toLowerCase().endsWith(rule)
      : type === '' || rule === '*/*' || rule === '*'
        ? true
        : rule.endsWith('/*')
          ? type.startsWith(rule.slice(0, -1))
          : type === rule
  )
}

export const Upload = ({
  accept,
  className,
  disabled = false,
  error,
  files = [],
  hint,
  initials,
  label,
  multiple,
  onFilesSelect,
  onRemove,
  src,
  variant = 'dropzone'
}: UploadProps) => {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const state = disabled
    ? 'disabled'
    : dragging
      ? 'drag'
      : error != null
        ? 'error'
        : 'idle'
  const slots = upload({ state })
  const labelId = `${id}-label`
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy =
    [hint != null && hintId, error != null && errorId]
      .filter(Boolean)
      .join(' ') || undefined

  const choose = () => inputRef.current?.click()
  const select = (list: ArrayLike<File> | null) => {
    const chosen = Array.from(list ?? [])
    if (!disabled && chosen.length > 0) onFilesSelect?.(chosen)
  }
  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (!disabled) setDragging(true)
  }
  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    // why: the browser applies `accept` and `multiple` only to its own dialog.
    const accepted = Array.from(event.dataTransfer.files).filter(file =>
      isAccepted(file, accept)
    )
    select(multiple ? accepted : accepted.slice(0, 1))
  }

  const input = (
    <input
      accept={accept}
      aria-describedby={describedBy}
      aria-label={typeof label === 'string' ? label : 'Escolher arquivo'}
      className="hidden"
      disabled={disabled}
      multiple={multiple}
      onChange={event => {
        select(event.target.files)
        event.target.value = ''
      }}
      ref={inputRef}
      type="file"
    />
  )
  const hintNode = hint != null && (
    <p className={slots.hint()} id={hintId}>
      {hint}
    </p>
  )
  const errorNode = error != null && (
    <p className={slots.error()} id={errorId}>
      {error}
    </p>
  )
  const fileList = !disabled && files.length > 0 && (
    <ul className={slots.files()}>
      {files.map(file => (
        <li className={slots.file()} key={file.id}>
          <span aria-hidden className={slots.thumb()}>
            <Icon className="text-current" name="description" size="large" />
          </span>
          <span className={slots.fileText()}>
            <span className={slots.fileName()}>{file.name}</span>
            {file.status === 'done' ? (
              <span className={slots.fileMeta()}>
                <Icon
                  className="text-current"
                  name="check_circle"
                  size="small"
                />
                {file.size}
              </span>
            ) : (
              <span className={slots.fileMeta({ className: 'gap-2' })}>
                <Progress
                  aria-label={`Enviando ${file.name}`}
                  className={slots.bar()}
                  size="smallPlus"
                  value={file.progress ?? 0}
                />
                {`${Math.round(file.progress ?? 0)}%`}
              </span>
            )}
          </span>
          <IconButton
            aria-label={
              file.status === 'done'
                ? `Remover ${file.name}`
                : `Cancelar envio de ${file.name}`
            }
            color="neutral"
            onClick={() => onRemove?.(file.id)}
            size="small"
            variant="transparent"
          >
            <Icon name={file.status === 'done' ? 'delete_outline' : 'close'} />
          </IconButton>
        </li>
      ))}
    </ul>
  )

  if (variant === 'avatar') {
    return (
      <div className={slots.root({ className })}>
        <div className={slots.avatarRow()}>
          <Avatar
            alt={typeof label === 'string' ? label : 'Foto'}
            className={src ? undefined : 'bg-hover text-secondary'}
            initials={initials}
            size="largePlus"
            src={src ?? ''}
          />
          <div className={slots.avatarActions()}>
            <Button
              color="neutral"
              disabled={disabled}
              onClick={choose}
              size="small"
              variant="ghost"
            >
              Trocar foto
            </Button>
            {src && (
              <Button
                color="neutral"
                disabled={disabled}
                onClick={() => onRemove?.()}
                size="small"
                variant="transparent"
              >
                Remover
              </Button>
            )}
          </div>
          {input}
        </div>
        {errorNode}
      </div>
    )
  }

  if (variant === 'button') {
    return (
      <div className={slots.root({ className })}>
        <div className={slots.buttonRow()}>
          <Button
            aria-describedby={describedBy}
            color="neutral"
            disabled={disabled}
            onClick={choose}
            size="small"
            startIcon={<Icon name="upload_file" />}
            variant="ghost"
          >
            Anexar arquivo
          </Button>
          {hintNode}
          {input}
        </div>
        {errorNode}
        {fileList}
      </div>
    )
  }

  return (
    <div className={slots.root({ className })}>
      {label != null && (
        <span className={slots.label()} id={labelId}>
          {label}
        </span>
      )}
      <div
        aria-describedby={describedBy}
        aria-disabled={disabled || undefined}
        aria-labelledby={label != null ? labelId : undefined}
        className={slots.area()}
        data-state={state}
        onDragLeave={() => setDragging(false)}
        onDragOver={onDragOver}
        onDrop={onDrop}
        role="group"
      >
        <Icon className={slots.icon()} name="upload_file" size="large" />
        <p className={slots.instruction()}>
          {dragging ? (
            'Solte para enviar'
          ) : (
            <>
              Arraste o arquivo aqui ou{' '}
              <button
                className={slots.link()}
                disabled={disabled}
                onClick={choose}
                type="button"
              >
                escolha no computador
              </button>
            </>
          )}
        </p>
        {hintNode}
        {input}
      </div>
      {errorNode}
      {fileList}
    </div>
  )
}
