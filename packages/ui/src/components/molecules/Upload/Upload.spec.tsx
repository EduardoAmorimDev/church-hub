import fs from 'node:fs'
import path from 'node:path'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Upload, UploadFile } from './Upload'
import * as stories from './Upload.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const DONE: UploadFile = {
  id: 'f1',
  name: 'arquivo-exemplo.pdf',
  size: '1,2 MB',
  status: 'done'
}
const SENDING: UploadFile = {
  id: 'f2',
  name: 'planilha-exemplo.xlsx',
  size: '3,4 MB',
  status: 'uploading',
  progress: 40
}
const fakeFile = (name: string) =>
  new File(['conteudo ficticio'], name, { type: 'application/pdf' })
const areaOf = () => screen.getByRole('group', { name: 'Documento' })
const inputOf = (container: HTMLElement) => {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]')
  if (!input) throw new Error('no file input')
  return input
}

describe('Upload', () => {
  it('M185 resolves from @church/ui/molecules/Upload', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/molecules/Upload')

    expect(exported.Upload).toBe(Upload)
  })

  it('M151 the dropzone: p1 label 8px above a dashed 24px-padded area with the 32px icon, instruction and formats', () => {
    const { container } = render(
      <Upload hint="PDF até 5 MB" label="Documento" />
    )
    const label = screen.getByText('Documento')
    const area = areaOf()
    const link = screen.getByRole('button', { name: 'escolha no computador' })

    expect(label).toHaveClass('text-size-75', 'font-normal', 'text-primary')
    expect(label.parentElement).toHaveClass('flex-col', 'gap-2')
    expect(area).toHaveClass(
      'p-6',
      'gap-2',
      'rounded-xl',
      'bg-surface',
      'border',
      'border-dashed',
      'border-control'
    )
    expect(within(area).getByText('upload_file')).toHaveClass('text-icon-32!')
    expect(within(area).getByText('upload_file')).not.toHaveClass(
      'text-icon-24!'
    )
    expect(link.parentElement).toHaveTextContent(
      'Arraste o arquivo aqui ou escolha no computador'
    )
    expect(link.parentElement).toHaveClass(
      'text-size-50',
      'leading-5',
      'font-normal'
    )
    expect(link).toHaveClass('text-link')
    expect(screen.getByText('PDF até 5 MB')).toHaveClass(
      'text-size-25',
      'text-secondary'
    )
    expect(inputOf(container)).toHaveAttribute('type', 'file')
  })

  it('M152 the link opens the native picker with accept and multiple; choosing or dropping calls onFilesSelect', async () => {
    const onFilesSelect = jest.fn()
    const { container } = render(
      <Upload
        accept=".pdf"
        label="Documento"
        multiple
        onFilesSelect={onFilesSelect}
      />
    )
    const input = inputOf(container)
    const click = jest.spyOn(input, 'click')
    const chosen = fakeFile('escolhido.pdf')
    const dropped = [fakeFile('a.pdf'), fakeFile('b.pdf')]

    expect(input).toHaveAttribute('accept', '.pdf')
    expect(input).toHaveAttribute('multiple')
    await userEvent.click(
      screen.getByRole('button', { name: 'escolha no computador' })
    )
    expect(click).toHaveBeenCalledTimes(1)

    await userEvent.upload(input, chosen)
    expect(onFilesSelect).toHaveBeenLastCalledWith([chosen])

    fireEvent.drop(areaOf(), { dataTransfer: { files: dropped } })
    expect(onFilesSelect).toHaveBeenLastCalledWith(dropped)
  })

  it('M153 hover paints bg-hover; dragging paints a 2px accent border on accent-subtle and "Solte para enviar"', () => {
    render(<Upload label="Documento" />)

    expect(areaOf()).toHaveClass('hover:bg-hover')
    fireEvent.dragOver(areaOf())

    expect(areaOf()).toHaveClass(
      'border-2',
      'border-accent-solid',
      'bg-accent-subtle'
    )
    expect(areaOf()).not.toHaveClass('hover:bg-hover')
    expect(screen.getByText('Solte para enviar')).toHaveClass(
      'text-size-50',
      'leading-5',
      'text-accent'
    )

    fireEvent.dragLeave(areaOf())
    expect(areaOf()).not.toHaveClass('bg-accent-subtle')
  })

  it('M154 an error paints the danger border and a p3 message tied by aria-describedby', () => {
    render(<Upload error="Arquivo grande demais" label="Documento" />)
    const message = screen.getByText('Arquivo grande demais')

    expect(areaOf()).toHaveClass('border-danger-solid')
    expect(message).toHaveClass('text-size-25', 'font-normal', 'text-danger')
    expect(areaOf()).toHaveAccessibleDescription('Arquivo grande demais')
    expect(areaOf().compareDocumentPosition(message)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    )
  })

  it('M155 disabled: bg-disabled area with border-default, text-disabled copy, drops ignored, no list', () => {
    const onFilesSelect = jest.fn()
    render(
      <Upload
        disabled
        files={[DONE]}
        hint="PDF até 5 MB"
        label="Documento"
        onFilesSelect={onFilesSelect}
      />
    )

    expect(areaOf()).toHaveClass('bg-disabled', 'border-default')
    expect(areaOf()).not.toHaveClass('border-control')
    expect(screen.getByText('Documento')).toHaveClass('text-disabled')
    expect(screen.getByText(/Arraste o arquivo/)).toHaveClass('text-disabled')
    expect(screen.getByText('PDF até 5 MB')).toHaveClass('text-disabled')
    expect(
      screen.getByRole('button', { name: 'escolha no computador' })
    ).toBeDisabled()

    fireEvent.dragOver(areaOf())
    fireEvent.drop(areaOf(), {
      dataTransfer: { files: [fakeFile('x.pdf')] }
    })

    expect(onFilesSelect).not.toHaveBeenCalled()
    expect(areaOf()).not.toHaveClass('bg-accent-subtle')
    expect(screen.queryByRole('list')).toBeNull()
  })

  it('M156 each file is a 12px-padded bordered row with a 48px thumbnail, the f3l name and the p3 meta', () => {
    render(<Upload files={[DONE, SENDING]} label="Documento" />)
    const list = screen.getByRole('list')
    const [row] = within(list).getAllByRole('listitem')
    const name = screen.getByText('arquivo-exemplo.pdf')

    expect(list).toHaveClass('flex-col', 'gap-2')
    expect(within(list).getAllByRole('listitem')).toHaveLength(2)
    expect(row).toHaveClass(
      'p-3',
      'gap-3',
      'rounded-xl',
      'border',
      'border-default',
      'bg-surface'
    )
    expect(row?.firstElementChild).toHaveClass(
      'size-12',
      'rounded-lg',
      'bg-hover'
    )
    expect(row?.firstElementChild?.firstElementChild).toHaveTextContent(
      'description'
    )
    expect(row?.firstElementChild?.firstElementChild).toHaveClass(
      'text-icon-24!'
    )
    expect(name).toHaveClass(
      'text-size-50',
      'leading-5',
      'font-medium',
      'text-primary'
    )
    expect(name.nextElementSibling).toHaveClass('text-size-25', 'font-normal')
  })

  it('M157 a done file shows check_circle 16px and its size in text-secondary; "Remover nome" calls onRemove(id)', async () => {
    const onRemove = jest.fn()
    render(<Upload files={[DONE]} label="Documento" onRemove={onRemove} />)
    const meta = screen.getByText('1,2 MB')
    const remove = screen.getByRole('button', {
      name: 'Remover arquivo-exemplo.pdf'
    })

    expect(meta).toHaveClass('text-secondary')
    expect(within(meta).getByText('check_circle')).toHaveClass('text-icon-16!')
    expect(remove).toHaveClass('size-10', 'bg-transparent', 'text-action')
    expect(within(remove).getByText('delete')).toBeInTheDocument()
    await userEvent.click(remove)
    expect(onRemove).toHaveBeenCalledWith('f1')
  })

  it('M158 an uploading file shows the 200px 6px Progress and the p3 percentage; "Cancelar envio de nome" calls onRemove(id)', async () => {
    const onRemove = jest.fn()
    render(<Upload files={[SENDING]} label="Documento" onRemove={onRemove} />)
    const bar = screen.getByRole('progressbar', {
      name: 'Enviando planilha-exemplo.xlsx'
    })
    const percent = bar.nextSibling
    const cancel = screen.getByRole('button', {
      name: 'Cancelar envio de planilha-exemplo.xlsx'
    })

    expect(bar).toHaveClass('w-50', '*:first:hidden')
    expect(bar).not.toHaveClass('w-full')
    expect(bar).toHaveAttribute('aria-valuenow', '40')
    expect(bar.children[1]).toHaveClass('h-1.5')
    expect(percent).toHaveTextContent('40%')
    expect(bar.parentElement).toHaveClass('text-size-25', 'text-secondary')
    expect(within(cancel).getByText('close')).toBeInTheDocument()
    await userEvent.click(cancel)
    expect(onRemove).toHaveBeenCalledWith('f2')
  })

  it('M159 variant="button": a ghost small "Anexar arquivo" with upload_file, the p3 hint 12px away and the files below', async () => {
    const { container } = render(
      <Upload files={[DONE]} hint="PDF até 5 MB" variant="button" />
    )
    const button = screen.getByRole('button', { name: /Anexar arquivo/ })
    const click = jest.spyOn(inputOf(container), 'click')

    expect(button).toHaveClass('h-10', 'bg-subtle', 'text-action')
    expect(within(button).getByText('upload_file')).toBeInTheDocument()
    expect(button.parentElement).toHaveClass('gap-3')
    expect(screen.getByText('PDF até 5 MB')).toHaveClass(
      'text-size-25',
      'text-secondary'
    )
    expect(screen.getByRole('list')).toHaveTextContent('arquivo-exemplo.pdf')
    expect(screen.queryByRole('group')).toBeNull()
    await userEvent.click(button)
    expect(click).toHaveBeenCalledTimes(1)
  })

  it('M160 variant="avatar": the 64px Avatar with h3 initials on bg-hover, "Trocar foto" 16px away; "Remover" only with a photo', async () => {
    const onRemove = jest.fn()
    const { rerender } = render(
      <Upload initials="PE" label="Foto de exemplo" variant="avatar" />
    )
    const avatar = screen.getByRole('img', { name: 'Foto de exemplo' })

    expect(avatar).toHaveClass(
      'size-16',
      'text-size-200',
      'font-semibold',
      'bg-hover',
      'text-secondary'
    )
    expect(avatar).not.toHaveClass('bg-subtle')
    expect(avatar).toHaveTextContent('PE')
    expect(avatar.parentElement).toHaveClass('gap-4')
    expect(screen.getByRole('button', { name: 'Trocar foto' })).toHaveClass(
      'h-10',
      'bg-subtle'
    )
    expect(screen.queryByRole('button', { name: 'Remover' })).toBeNull()

    rerender(
      <Upload
        label="Foto de exemplo"
        onRemove={onRemove}
        src="/fake/foto.png"
        variant="avatar"
      />
    )
    const remove = screen.getByRole('button', { name: 'Remover' })

    expect(
      screen.getByRole('img', { name: 'Foto de exemplo' }).querySelector('img')
    ).not.toBeNull()
    expect(remove).toHaveClass('bg-transparent')
    expect(remove.parentElement).toHaveClass('gap-2')
    await userEvent.click(remove)
    expect(onRemove).toHaveBeenCalledWith()
  })

  it('M195 an empty files list renders no list', () => {
    render(<Upload files={[]} label="Documento" />)

    expect(screen.queryByRole('list')).toBeNull()
  })
})

describe('Upload stories', () => {
  const source = fs.readFileSync(
    path.join(__dirname, 'Upload.stories.tsx'),
    'utf8'
  )

  it('M186 stories for dropzone, error, disabled, files, button and avatar, linked to 14171-208', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14171-208')
    expect(stories.default.title).toBe('molecules/Upload')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining([
        'Dropzone',
        'WithError',
        'Disabled',
        'WithFiles',
        'AsButton',
        'AvatarWithInitials',
        'AvatarWithPhoto'
      ])
    )
  })

  it('M187 the stories carry no document, e-mail or phone', () => {
    expect(source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []).toEqual([])
    expect(source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []).toEqual([])
  })
})

describe('Upload (figma re-audit)', () => {
  it('R011 the disabled area keeps the dashed border in border-default (Figma 14177:503)', () => {
    render(<Upload disabled hint="PDF até 5 MB" label="Documento" />)

    expect(areaOf()).toHaveClass('border', 'border-dashed', 'border-default')
    expect(areaOf()).not.toHaveClass('border-solid')
  })
})

describe('Upload — a drop obeys the same limits as the dialog', () => {
  const drop = (
    props: Partial<Parameters<typeof Upload>[0]>,
    files: File[]
  ) => {
    const onFilesSelect = jest.fn()
    render(
      <Upload label="Documento" onFilesSelect={onFilesSelect} {...props} />
    )
    fireEvent.drop(areaOf(), { dataTransfer: { files } })
    return onFilesSelect
  }
  const pdf = fakeFile('exemplo.pdf')
  const png = new File(['x'], 'exemplo.PNG', { type: 'image/png' })

  it.each([
    ['image/png', [png]],
    ['image/*', [png]],
    ['.png, .jpg', [png]],
    ['*/*', [pdf, png]],
    [undefined, [pdf, png]]
  ])('accept %s keeps only what it allows', (accept, expected) => {
    expect(drop({ accept, multiple: true }, [pdf, png])).toHaveBeenCalledWith(
      expected
    )
  })

  it('a file of unknown type passes a type rule, never an extension one', () => {
    const unknown = new File(['x'], 'exemplo.heic', { type: '' })
    expect(drop({ accept: 'image/*' }, [unknown])).toHaveBeenCalledWith([
      unknown
    ])
    cleanup()
    expect(drop({ accept: '.png' }, [unknown])).not.toHaveBeenCalled()
  })

  it('nothing allowed selects nothing', () => {
    expect(drop({ accept: 'image/*' }, [pdf])).not.toHaveBeenCalled()
  })

  it('without `multiple` only the first file is taken', () => {
    expect(drop({}, [pdf, png])).toHaveBeenCalledWith([pdf])
  })
})
