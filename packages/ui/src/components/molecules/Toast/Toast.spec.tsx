import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { layer } from '@church/tokens'
import { Toast, toast, ToastContainer } from './Toast'
import meta from './Toast.stories'

const toastElementOf = async (title: string) => {
  const element = (await screen.findByText(title)).closest('.Toastify__toast')
  if (!(element instanceof HTMLElement)) {
    throw new Error(`no toast element holds "${title}"`)
  }
  return element
}

const progressOf = (toastElement: HTMLElement) => {
  const bar = within(toastElement).getByRole('progressbar', { hidden: true })
  if (!(bar instanceof HTMLElement)) throw new Error('no progress bar')
  return bar
}

describe('Toast', () => {
  it('renders title and description', () => {
    render(<Toast description="Descrição fictícia" title="Título fictício" />)

    expect(screen.getByText('Título fictício')).toBeInTheDocument()
    expect(screen.getByText('Descrição fictícia')).toBeInTheDocument()
  })

  it('closes through the toast context', async () => {
    const user = userEvent.setup()
    const closeToast = jest.fn()

    render(<Toast title="Título fictício" toastProps={{ closeToast }} />)
    await user.click(screen.getByRole('button', { name: 'Fechar notificação' }))

    expect(closeToast).toHaveBeenCalledTimes(1)
  })

  it('M037 a shown toast is a 272px opaque surface box: padding 12, radius 10, 1px border-default, low bottom shadow', async () => {
    render(<ToastContainer />)

    act(() => {
      toast.error({ id: 'caixa-ficticia', title: 'Falha fictícia' })
    })

    const toastElement = await toastElementOf('Falha fictícia')

    expect(toastElement).toHaveClass(
      'w-68!',
      'p-3!',
      'rounded-10!',
      'bg-surface!',
      'border!',
      'border-default!',
      'shadow-elevation-low-bottom-24!',
      'min-h-0!'
    )
    expect(toastElement).not.toHaveClass('bg-danger-solid!')
    expect(toastElement).not.toHaveClass('shadow-elevation-high-bottom!')
  })

  it.each(['success', 'warning', 'error', 'info'] as const)(
    'M037 the %s toast shares the surface box',
    async variant => {
      render(<ToastContainer />)
      const title = `Caixa ${variant} fictícia`

      act(() => {
        toast[variant]({ id: `caixa-${variant}`, title })
      })

      expect(await toastElementOf(title)).toHaveClass(
        'bg-surface!',
        'text-primary!'
      )
    }
  )

  it('M038 the title is h5 text-primary and the description p3 text-secondary', () => {
    render(<Toast description="Corpo fictício" title="Título fictício" />)
    const title = screen.getByText('Título fictício')
    const body = screen.getByText('Corpo fictício')

    expect(title).toHaveClass('font-semibold', 'text-size-50', 'text-primary')
    expect(title).not.toHaveClass('text-current')
    expect(title.tagName).toBe('P')
    expect(body).toHaveClass('text-size-25', 'font-normal', 'text-secondary')
    expect(body.tagName).toBe('P')
  })

  it.each([
    ['success', 'check_circle', 'text-positive'],
    ['warning', 'warning', 'text-yellow-33'],
    ['error', 'report', 'text-danger']
  ] as const)(
    'M039 the %s toast opens with the outlined 20px %s in %s, 12px before the title',
    (variant, glyph, color) => {
      const { container } = render(
        <Toast
          action={{ label: 'Desfazer', onClick: () => undefined }}
          description="Corpo fictício"
          title="Título fictício"
          variant={variant}
        />
      )
      const row = container.firstElementChild
      const icon = row?.firstElementChild
      const column = row?.lastElementChild

      expect(row).toHaveClass('flex', 'gap-3')
      expect(icon).toHaveTextContent(glyph)
      expect(icon).toHaveClass('text-icon-20!', color)
      expect(
        icon instanceof HTMLElement ? icon.style.fontVariationSettings : ''
      ).toContain("'FILL' 0")
      expect(column).toContainElement(screen.getByText('Título fictício'))
      expect(column).toContainElement(screen.getByText('Corpo fictício'))
      expect(column).toContainElement(
        screen.getByRole('button', { name: 'Desfazer' })
      )
    }
  )

  it('M039 the info toast draws no icon', () => {
    const { container } = render(
      <Toast title="Título fictício" variant="info" />
    )
    const row = container.firstElementChild

    expect(row?.children).toHaveLength(1)
    expect(row?.firstElementChild).toContainElement(
      screen.getByText('Título fictício')
    )
  })

  it('layout: renders no description <p> without content', () => {
    const { container } = render(<Toast title="Só título" />)

    expect(container.querySelectorAll('p')).toHaveLength(1)
    expect(screen.getByText('Só título').tagName).toBe('P')
  })

  it('M040 the close button is 34x34 with padding 8 and an 18px secondary close', () => {
    render(<Toast title="Título fictício" />)
    const close = screen.getByRole('button', { name: 'Fechar notificação' })

    expect(close).toHaveAttribute('type', 'button')
    expect(close).toHaveClass('size-8.5', 'p-2', 'rounded-lg', 'text-secondary')
    expect(close).not.toHaveClass('size-8')
    expect(within(close).getByText('close')).toHaveClass(
      'text-icon-18!',
      'text-current'
    )
  })

  it('toast layer F12: the container sits on Figma z/toast over the injected 9999', async () => {
    render(<ToastContainer />)

    act(() => {
      toast.info({ id: 'camada-ficticia', title: 'Camada fictícia' })
    })

    const stack = (await toastElementOf('Camada fictícia')).parentElement

    expect(layer.toast).toBe(60)
    expect(stack).toHaveClass(`z-${layer.toast}!`)
  })

  it('container: bottom-right region "Notificações", 24px from the edges, 8px stack gap', async () => {
    render(<ToastContainer />)

    act(() => {
      toast.info({ id: 'container-ficticio', title: 'Contêiner fictício' })
    })

    const toastElement = await toastElementOf('Contêiner fictício')
    const region = screen.getByRole('region', { name: 'Notificações' })
    const stack = toastElement.parentElement

    expect(region).toContainElement(toastElement)
    expect(stack).toHaveClass(
      'Toastify__toast-container--bottom-right',
      'right-6!',
      'bottom-6!',
      'gap-2'
    )
    expect(toastElement).toHaveClass('mb-0!')
  })

  it('M041 a toast closes in 5000ms without an action and 8000ms with one', async () => {
    render(<ToastContainer />)

    act(() => {
      toast.info({ id: 'sem-acao', title: 'Sem ação fictícia' })
      toast.success({
        id: 'com-acao',
        title: 'Com ação fictícia',
        action: { label: 'Desfazer', onClick: () => undefined }
      })
    })

    expect(
      progressOf(await toastElementOf('Sem ação fictícia')).style
        .animationDuration
    ).toBe('5000ms')
    expect(
      progressOf(await toastElementOf('Com ação fictícia')).style
        .animationDuration
    ).toBe('8000ms')
  })

  it('C37 autoClose replaces the default duration, with or without an action', async () => {
    render(<ToastContainer />)

    act(() => {
      toast.success({
        id: 'curto',
        title: 'Duração fictícia',
        autoClose: 4000
      })
      toast.info({
        id: 'curto-acao',
        title: 'Duração com ação fictícia',
        autoClose: 4000,
        action: { label: 'Desfazer', onClick: () => undefined }
      })
    })

    expect(
      progressOf(await toastElementOf('Duração fictícia')).style
        .animationDuration
    ).toBe('4000ms')
    expect(
      progressOf(await toastElementOf('Duração com ação fictícia')).style
        .animationDuration
    ).toBe('4000ms')
  })

  it('M089 the container shows at most 2 toasts and queues the rest', async () => {
    render(<ToastContainer />)

    act(() => {
      toast.info({ id: 'fila-1', title: 'Fila fictícia 1' })
      toast.info({ id: 'fila-2', title: 'Fila fictícia 2' })
      toast.info({ id: 'fila-3', title: 'Fila fictícia 3' })
    })

    await toastElementOf('Fila fictícia 2')
    expect(screen.getByText('Fila fictícia 1')).toBeInTheDocument()
    expect(screen.queryByText('Fila fictícia 3')).not.toBeInTheDocument()
    expect(document.querySelectorAll('.Toastify__toast')).toHaveLength(2)
  })

  it('container: the auto close pauses on hover and while focus is inside the toast', async () => {
    // why: jsdom reports a window without focus, which react-toastify reads
    // as focus loss and pauses every toast before the test acts.
    const hasFocus = jest.spyOn(document, 'hasFocus').mockReturnValue(true)
    render(<ToastContainer />)

    act(() => {
      toast.success({ id: 'pausa-ficticia', title: 'Pausa fictícia' })
    })

    const toastElement = await toastElementOf('Pausa fictícia')
    // why: the timer starts when the enter animation ends, an event jsdom
    // never fires on its own.
    fireEvent.animationEnd(toastElement)
    const progress = () => progressOf(toastElement).style.animationPlayState

    expect(progress()).toBe('running')

    fireEvent.mouseEnter(toastElement)
    expect(progress()).toBe('paused')

    fireEvent.mouseLeave(toastElement)
    expect(progress()).toBe('running')

    act(() => {
      within(toastElement)
        .getByRole('button', { name: 'Fechar notificação' })
        .focus()
    })
    expect(progress()).toBe('paused')

    act(() => {
      within(toastElement)
        .getByRole('button', { name: 'Fechar notificação' })
        .blur()
    })
    expect(progress()).toBe('running')
    hasFocus.mockRestore()
  })

  it.each([
    ['error', 'alert'],
    ['success', 'status'],
    ['warning', 'status'],
    ['info', 'status']
  ] as const)(
    'roles: %s is announced with role="%s"',
    async (variant, role) => {
      render(<ToastContainer />)
      const title = `Papel ${variant} fictício`

      act(() => {
        toast[variant]({ id: `papel-${variant}`, title })
      })

      expect(await toastElementOf(title)).toHaveAttribute('role', role)
    }
  )

  it.each(['Desfazer', 'Fechar notificação'])(
    'gives the focus back to where it was when it leaves with "%s" focused',
    async name => {
      const user = userEvent.setup()
      const page = (shown: boolean) => (
        <>
          <button type="button">Origem fictícia</button>
          {shown && (
            <Toast
              action={{ label: 'Desfazer', onClick: jest.fn() }}
              title="Título fictício"
              toastProps={{ closeToast: jest.fn() }}
            />
          )}
        </>
      )
      const { rerender } = render(page(true))
      const origin = screen.getByRole('button', { name: 'Origem fictícia' })
      origin.focus()
      await user.click(screen.getByRole('button', { name }))
      expect(screen.getByRole('button', { name })).toHaveFocus()
      const focus = jest.spyOn(origin, 'focus')

      rerender(page(false))

      expect(origin).toHaveFocus()
      expect(focus).toHaveBeenCalledWith({ preventScroll: true })
    }
  )

  it('leaves the focus alone when it goes away without holding it', () => {
    const page = (shown: boolean) => (
      <>
        <button type="button">Origem fictícia</button>
        {shown && <Toast title="Título fictício" />}
      </>
    )
    const { rerender } = render(page(true))
    screen.getByRole('button', { name: 'Origem fictícia' }).focus()
    screen.getByRole('button', { name: 'Fechar notificação' }).focus()
    screen.getByRole('button', { name: 'Fechar notificação' }).blur()
    expect(document.body).toHaveFocus()

    rerender(page(false))

    expect(document.body).toHaveFocus()
  })

  it('M073 a toast with an action shows one 32px Secondary feedback button', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    const action = meta.args?.action

    expect(action).toEqual({ label: 'Desfazer', onClick: expect.any(Function) })

    render(
      <Toast action={{ label: 'Desfazer', onClick }} title="Título fictício" />
    )
    const button = screen.getByRole('button', { name: 'Desfazer' })

    expect(screen.getAllByRole('button')).toHaveLength(2)
    expect(button).toHaveClass(
      'h-8',
      'px-3',
      'rounded-lg',
      'border',
      'border-control',
      'text-primary',
      'text-size-50',
      'font-medium'
    )
    expect(button).not.toHaveClass('bg-action-primary')
    await user.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})

describe('Toast — onOpen', () => {
  it('waits for the queue: it runs when the toast is on screen', async () => {
    render(<ToastContainer />)
    const onOpen = jest.fn()

    act(() => {
      toast.info({ id: 'abre-1', title: 'Abre fictício 1' })
      toast.info({ id: 'abre-2', title: 'Abre fictício 2' })
      toast.info({ id: 'abre-3', onOpen, title: 'Abre fictício 3' })
    })
    const first = await toastElementOf('Abre fictício 1')
    expect(onOpen).not.toHaveBeenCalled()

    act(() => toast.dismiss('abre-1'))
    fireEvent.animationEnd(first)
    await toastElementOf('Abre fictício 3')
    expect(onOpen).toHaveBeenCalledTimes(1)
  })
})
