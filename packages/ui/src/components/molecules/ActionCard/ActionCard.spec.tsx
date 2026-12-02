import fs from 'node:fs'
import path from 'node:path'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { ActionCard, ActionCardList } from './ActionCard'
import * as stories from './ActionCard.stories'

// why: jsdom loads no Tailwind CSS, so these specs assert the utility classes
// requested and the real DOM semantics, not computed styles.
const cardOf = (title: string) => {
  const card = screen.getByText(title).closest('label')
  if (!card) throw new Error(`no card for ${title}`)
  return card
}

describe('ActionCard', () => {
  it('M185 resolves from @church/ui/molecules/ActionCard with ActionCard and ActionCardList', async () => {
    const exported: Record<string, unknown> =
      await import('@church/ui/molecules/ActionCard')

    expect(exported.ActionCard).toBe(ActionCard)
    expect(exported.ActionCardList).toBe(ActionCardList)
  })

  it('M099 the card is padded, 12px apart, radius 12, surface with a 1px default border; control, icon, then text', () => {
    render(
      <ActionCard
        description="Avisos da semana"
        iconName="mail"
        title="Receber por e-mail"
      />
    )
    const card = cardOf('Receber por e-mail')
    const [control, body] = Array.from(card.children)
    const icon = body?.firstElementChild
    const text = body?.lastElementChild
    const title = screen.getByText('Receber por e-mail')
    const description = screen.getByText('Avisos da semana')

    expect(card).toHaveClass(
      'p-layout-padding-small',
      'gap-3',
      'rounded-xl',
      'bg-surface',
      'border',
      'border-default'
    )
    expect(card).not.toHaveClass('border-action-primary')
    expect(control?.querySelector('input[type=checkbox]')).not.toBeNull()
    expect(icon).toHaveTextContent('mail')
    expect(icon).toHaveClass('text-icon-24!')
    expect(text).toHaveClass('flex-col', 'gap-1')
    expect(text?.firstElementChild).toBe(title)
    expect(title).toHaveClass('text-size-75', 'font-medium', 'text-primary')
    expect(description).toHaveClass(
      'text-size-50',
      'font-normal',
      'text-secondary'
    )
  })

  it('M099 there is no icon by default', () => {
    render(<ActionCard title="Receber por e-mail" />)

    expect(
      cardOf('Receber por e-mail').querySelector('.material-symbols-outlined')
    ).toBeNull()
  })

  it('M200 without description the text column holds only the title', () => {
    render(<ActionCard title="Receber por e-mail" />)
    const title = screen.getByText('Receber por e-mail')

    expect(title.parentElement?.children).toHaveLength(1)
  })

  it.each([
    ['checkbox', 'checkbox', 'size-5'],
    ['radio', 'radio', 'size-5'],
    ['toggle', 'switch', 'h-4.5']
  ] as const)(
    'M100 control="%s" reuses the %s atom at its Figma size and the whole card toggles it',
    async (control, role, sizeClass) => {
      const user = userEvent.setup()
      const onCheckedChange = jest.fn()
      render(
        <ActionCard
          control={control}
          onCheckedChange={onCheckedChange}
          title="Receber por e-mail"
        />
      )
      const input = screen.getByRole(role, { name: /Receber por e-mail/ })

      expect(input).toHaveClass(sizeClass)
      expect(input).not.toBeChecked()
      await user.click(screen.getByText('Receber por e-mail'))
      expect(onCheckedChange).toHaveBeenCalledWith(true)
      expect(input).toBeChecked()
    }
  )

  it('M100 the default control is the checkbox', () => {
    render(<ActionCard title="Receber por e-mail" />)

    expect(
      screen.getByRole('checkbox', { name: 'Receber por e-mail' })
    ).toBeInTheDocument()
  })

  it('M101 selected draws 2px of action-primary; hover is bg-hover; the card owns the focus ring', () => {
    render(<ActionCard defaultChecked title="Receber por e-mail" />)
    const card = cardOf('Receber por e-mail')

    expect(card).toHaveClass(
      'border-action-primary',
      'inset-ring',
      'inset-ring-action-primary',
      'hover:bg-hover',
      'has-focus-visible:outline-2',
      'has-focus-visible:outline-offset-2',
      'has-focus-visible:outline-focus-ring',
      '**:focus-visible:outline-none'
    )
  })

  it('M101 disabled is bg-disabled with the 1px default border even selected, and does not react', async () => {
    const user = userEvent.setup()
    const onCheckedChange = jest.fn()
    render(
      <ActionCard
        checked
        disabled
        onCheckedChange={onCheckedChange}
        title="Receber por e-mail"
      />
    )
    const card = cardOf('Receber por e-mail')

    expect(card).toHaveClass('bg-disabled', 'border-default')
    expect(card).not.toHaveClass('border-action-primary')
    expect(card).not.toHaveClass('hover:bg-hover')
    await user.click(screen.getByText('Receber por e-mail'))
    expect(onCheckedChange).not.toHaveBeenCalled()
  })
})

describe('ActionCardList', () => {
  it('M102 stacks the cards 12px apart by default', () => {
    render(
      <ActionCardList aria-label="Avisos">
        <ActionCard title="E-mail" value="email" />
        <ActionCard title="SMS" value="sms" />
      </ActionCardList>
    )
    const list = screen.getByRole('group', { name: 'Avisos' })

    expect(list).toHaveClass('flex', 'flex-col', 'gap-3')
    expect(list).not.toHaveClass('flex-row')
  })

  it('M102 direction="horizontal" puts equal-width cards side by side 12px apart', () => {
    render(
      <ActionCardList aria-label="Avisos" direction="horizontal">
        <ActionCard title="E-mail" value="email" />
        <ActionCard title="SMS" value="sms" />
      </ActionCardList>
    )
    const list = screen.getByRole('group', { name: 'Avisos' })

    expect(list).toHaveClass(
      'flex-row',
      'gap-3',
      '*:flex-1',
      '*:basis-0',
      '*:min-w-0'
    )
    expect(list).not.toHaveClass('flex-col')
  })

  it('M103 radio cards form a named radiogroup with a common name and arrow keys move the choice', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    render(
      <>
        <span id="plano">Plano</span>
        <ActionCardList
          aria-labelledby="plano"
          cardControl="radio"
          defaultValue="mensal"
          onChange={onChange}
        >
          <ActionCard title="Mensal" value="mensal" />
          <ActionCard title="Anual" value="anual" />
        </ActionCardList>
      </>
    )
    const group = screen.getByRole('radiogroup', { name: 'Plano' })
    const [first, second] = screen.getAllByRole('radio')

    expect(group).toBeInTheDocument()
    expect(first).toHaveAttribute('name', second?.getAttribute('name'))
    expect(first).toBeChecked()
    await user.tab()
    expect(first).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(second).toHaveFocus()
    expect(second).toBeChecked()
    expect(onChange).toHaveBeenLastCalledWith('anual')
  })

  it('M184 without name the list is controlled by value and onChange (checkbox = string[])', async () => {
    const user = userEvent.setup()
    const onChange = jest.fn()
    render(
      <ActionCardList aria-label="Avisos" onChange={onChange} value={['sms']}>
        <ActionCard title="E-mail" value="email" />
        <ActionCard title="SMS" value="sms" />
      </ActionCardList>
    )

    expect(screen.getByRole('checkbox', { name: 'SMS' })).toBeChecked()
    await user.click(screen.getByText('E-mail'))
    expect(onChange).toHaveBeenCalledWith(['sms', 'email'])
    expect(screen.getByRole('checkbox', { name: 'E-mail' })).not.toBeChecked()
  })

  it('M184 with control and name the list reads and writes the react-hook-form value', async () => {
    const user = userEvent.setup()
    const onValid = jest.fn()
    const Form = () => {
      const { control, handleSubmit } = useForm<{ avisos: string[] }>({
        defaultValues: { avisos: ['email'] }
      })
      return (
        <form onSubmit={handleSubmit(onValid)}>
          <ActionCardList aria-label="Avisos" control={control} name="avisos">
            <ActionCard title="E-mail" value="email" />
            <ActionCard title="SMS" value="sms" />
          </ActionCardList>
          <button type="submit">Salvar</button>
        </form>
      )
    }
    render(<Form />)

    expect(screen.getByRole('checkbox', { name: 'E-mail' })).toBeChecked()
    await user.click(screen.getByText('SMS'))
    await user.click(screen.getByText('E-mail'))
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(onValid).toHaveBeenCalledWith({ avisos: ['sms'] }, expect.anything())
  })

  it('M184 a radio list under react-hook-form holds a single string', async () => {
    const user = userEvent.setup()
    const onValid = jest.fn()
    const Form = () => {
      const { control, handleSubmit } = useForm<{ plano: string }>({
        defaultValues: { plano: 'mensal' }
      })
      return (
        <form onSubmit={handleSubmit(onValid)}>
          <ActionCardList
            aria-label="Plano"
            cardControl="radio"
            control={control}
            name="plano"
          >
            <ActionCard title="Mensal" value="mensal" />
            <ActionCard title="Anual" value="anual" />
          </ActionCardList>
          <button type="submit">Salvar</button>
        </form>
      )
    }
    render(<Form />)

    await user.click(screen.getByText('Anual'))
    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(onValid).toHaveBeenCalledWith({ plano: 'anual' }, expect.anything())
  })
})

describe('ActionCard stories', () => {
  const source = fs.readFileSync(
    path.join(__dirname, 'ActionCard.stories.tsx'),
    'utf8'
  )

  it('M186 one story per control, state and list direction of the Figma set, linked to 14291-328', () => {
    expect(stories.default.parameters.design.url).toContain('node-id=14291-328')
    expect(stories.default.title).toBe('molecules/ActionCard')
    expect(Object.keys(stories)).toEqual(
      expect.arrayContaining([
        'Checkbox',
        'Radio',
        'Toggle',
        'Selected',
        'Disabled',
        'DisabledSelected',
        'WithIcon',
        'WithoutDescription',
        'ListVertical',
        'ListHorizontalRadio'
      ])
    )
  })

  it('M187 the stories carry no document, e-mail or phone that is not obviously fake', () => {
    const documents = source.match(/\d{3}\.\d{3}\.\d{3}-\d{2}/g) ?? []
    const emails = source.match(/[\w.]+@[\w.]+\.\w+/g) ?? []
    const phones = source.match(/\(\d{2}\) ?\d{4,5}-\d{4}/g) ?? []

    expect(documents.filter(value => value !== '000.000.000-00')).toEqual([])
    expect(emails.filter(value => !value.endsWith('@exemplo.com'))).toEqual([])
    expect(phones.filter(value => value !== '(00) 00000-0000')).toEqual([])
  })
})

describe('ActionCard (figma re-audit)', () => {
  it('R001 the toggle comes after the text body, as Figma Text 14291:550 before Control 14291:542', () => {
    render(
      <ActionCard
        control="toggle"
        description="Avisos da semana"
        title="Receber por e-mail"
      />
    )
    const card = cardOf('Receber por e-mail')
    const [body, control] = Array.from(card.children)

    expect(card.children).toHaveLength(2)
    expect(card).toHaveClass('flex', 'items-start', 'gap-3')
    expect(body).toHaveClass('flex-1', 'min-w-0')
    expect(body).toContainElement(screen.getByText('Receber por e-mail'))
    expect(body).toContainElement(screen.getByText('Avisos da semana'))
    expect(control).toContainElement(screen.getByRole('switch'))
    expect(body).not.toContainElement(screen.getByRole('switch'))
  })

  it.each([
    ['checkbox', 'checkbox'],
    ['radio', 'radio']
  ] as const)(
    'R001 control="%s" keeps the control before the text body',
    (control, role) => {
      render(<ActionCard control={control} title="Receber por e-mail" />)
      const input = screen.getByRole(role)
      const title = screen.getByText('Receber por e-mail')

      expect(
        input.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
    }
  )
})
