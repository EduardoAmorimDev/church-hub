import fs from 'node:fs'
import path from 'node:path'
import { fireEvent, render, screen } from '@testing-library/react'
import { SKELETON_PULSE } from '@church/ui/utils'
import { Icon } from '../Icon'
import { Avatar } from './Avatar'
import story from './Avatar.stories'

describe('Avatar', () => {
  it('shows the initials when there is no image', () => {
    render(<Avatar alt="Pessoa Fictícia" src="" />)

    expect(
      screen.getByRole('img', { name: 'Pessoa Fictícia' })
    ).toHaveTextContent('PF')
  })

  it('ignores repeated spaces in the name', () => {
    render(<Avatar alt="  Pessoa   Fictícia " src="" />)

    expect(screen.getByRole('img')).toHaveTextContent('PF')
  })

  it('renders nothing but the box for an empty name', () => {
    render(<Avatar alt="" src="" />)

    expect(screen.getByRole('img')).toHaveTextContent('')
  })

  it('uses the 12px token at the small size', () => {
    render(<Avatar alt="Pessoa Fictícia" size="small" src="" />)

    expect(screen.getByRole('img')).toHaveClass('size-8', 'text-size-25')
  })

  it.each([
    ['xSmall', ['size-6', 'text-size-25']],
    ['small', ['size-8', 'text-size-25']],
    ['medium', ['size-12', 'text-size-100']],
    ['large', ['size-14', 'text-size-200']],
    ['xLarge', ['size-20', 'text-size-400']]
  ] as const)('sizes: %s measures its Lamb box', (size, expected) => {
    render(<Avatar alt="Pessoa Fictícia" size={size} src="" />)

    expect(screen.getByRole('img')).toHaveClass(...expected)
  })

  it('A43 sizes: defaults to xSmall with the Figma colours and an inset outline', () => {
    render(<Avatar alt="Pessoa Fictícia" src="" />)

    expect(screen.getByRole('img')).toHaveClass(
      'size-6',
      'rounded-full',
      'bg-subtle',
      'text-neutral-50',
      'inset-ring',
      'inset-ring-border-default'
    )
    expect(screen.getByRole('img')).not.toHaveClass('bg-neutral-17')
    expect(screen.getByRole('img')).not.toHaveClass('inset-ring-neutral-17')
  })

  it('sizes: forwards className and other attributes to the wrapper', () => {
    render(
      <Avatar
        alt="Pessoa Fictícia"
        className="shrink-0"
        data-testid="avatar"
        src=""
      />
    )
    const wrapper = screen.getByTestId('avatar')

    expect(wrapper).toHaveAttribute('role', 'img')
    expect(wrapper).toHaveClass('shrink-0', 'size-6')
  })

  it.each([
    ['Fulano de Tal Teste', 'FT'],
    ['Fulano', 'F'],
    ['  fulano   de tal ', 'FT']
  ])('initials: "%s" becomes "%s"', (name, expected) => {
    render(<Avatar alt={name} src="" />)

    expect(screen.getByRole('img')).toHaveTextContent(
      new RegExp(`^${expected}$`)
    )
  })

  it('CR11 shape="square" rounds neither the box nor the photo into a circle', () => {
    const { rerender } = render(
      <Avatar alt="GC Exemplo" shape="square" src="/fake/avatar.png" />
    )
    const box = screen.getByRole('img', { name: 'GC Exemplo' })

    expect(box).toHaveClass('rounded-10')
    expect(box).not.toHaveClass('rounded-full')
    expect(box.querySelector('img')).toHaveClass('rounded-10')
    expect(box.querySelector('img')).not.toHaveClass('rounded-full')

    rerender(<Avatar alt="GC Exemplo" shape="square" src="" />)

    expect(box).not.toHaveClass('rounded-full')
    expect(box).toHaveTextContent('GE')
  })

  it('CR11 without a shape the box and the photo stay round', () => {
    render(<Avatar alt="Pessoa Fictícia" src="/fake/avatar.png" />)
    const box = screen.getByRole('img', { name: 'Pessoa Fictícia' })

    expect(box).toHaveClass('rounded-full')
    expect(box).not.toHaveClass('rounded-10')
    expect(box.querySelector('img')).toHaveClass('rounded-full')
  })

  it('M160 largePlus is the 64px Upload avatar with h3 initials', () => {
    render(<Avatar alt="Pessoa Fictícia" size="largePlus" src="" />)
    const avatar = screen.getByRole('img', { name: 'Pessoa Fictícia' })

    expect(avatar).toHaveClass('size-16', 'text-size-200', 'font-semibold')
    expect(avatar).not.toHaveClass('size-14')
  })

  it('M160 initials replace the ones derived from alt, which stays the name', () => {
    render(<Avatar alt="Foto do perfil" initials="PE" src="" />)
    const avatar = screen.getByRole('img', { name: 'Foto do perfil' })

    expect(avatar).toHaveTextContent(/^PE$/)
  })

  it('falls back to initials on error', () => {
    render(<Avatar alt="Pessoa Fictícia" src="/fake/avatar.png" />)
    const photo = screen.getByRole('img').querySelector('img')

    expect(photo).not.toBeNull()
    expect(screen.queryByText('PF')).not.toBeInTheDocument()

    if (photo) fireEvent.error(photo)

    expect(screen.getByRole('img').querySelector('img')).toBeNull()
    expect(screen.getByRole('img')).toHaveTextContent('PF')
  })

  it('accessible name comes from alt on the wrapper, with or without a photo', () => {
    const { rerender } = render(
      <Avatar alt="Pessoa Fictícia" src="/fake/avatar.png" />
    )
    const wrapper = screen.getByRole('img', { name: 'Pessoa Fictícia' })
    const photo = wrapper.querySelector('img')

    expect(wrapper).toHaveAttribute('aria-label', 'Pessoa Fictícia')
    expect(photo).toHaveAttribute('alt', '')
    expect(screen.getAllByRole('img')).toHaveLength(1)

    rerender(<Avatar alt="Pessoa Fictícia" src="" />)

    expect(
      screen.getByRole('img', { name: 'Pessoa Fictícia' })
    ).toHaveAttribute('aria-label', 'Pessoa Fictícia')
  })

  it('decorative avatar (C6)', () => {
    const { container } = render(
      <Avatar alt="Pessoa Fictícia" data-testid="avatar" decorative src="" />
    )
    const wrapper = screen.getByTestId('avatar')

    expect(wrapper).not.toHaveAttribute('role')
    expect(wrapper).not.toHaveAttribute('aria-label')
    expect(wrapper).toHaveAttribute('aria-hidden', 'true')
    expect(wrapper).toHaveTextContent('PF')
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(container).toContainElement(wrapper)
  })

  it('decorative avatar (C6): keeps the photo visible', () => {
    render(
      <Avatar
        alt="Pessoa Fictícia"
        data-testid="avatar"
        decorative
        src="/fake/avatar.png"
      />
    )

    expect(screen.getByTestId('avatar').querySelector('img')).not.toBeNull()
  })

  // invariant: criteria 44, 53 and 54 of `.tasks/figma-audit-atoms.md`
  // (Figma Avatar 47:342); tags A44, A53 and A54 are the checklist proofs.
  it.each([
    ['xSmall', ['text-size-25', 'font-medium']],
    ['small', ['text-size-25', 'font-medium']],
    ['medium', ['text-size-100', 'font-medium']],
    ['large', ['text-size-200', 'font-semibold']],
    ['xLarge', ['text-size-400', 'font-semibold']]
  ] as const)('A44 %s initials use the Figma text style', (size, classes) => {
    render(<Avatar alt="Pessoa Fictícia" size={size} src="" />)

    expect(screen.getByRole('img')).toHaveClass(...classes)
  })

  it.each([
    ['xSmall', 'size-4', 'text-icon-12!'],
    ['small', 'size-4', 'text-icon-12!'],
    ['medium', 'size-5', 'text-icon-14!'],
    ['large', 'size-5', 'text-icon-14!'],
    ['xLarge', 'size-6', 'text-icon-16!']
  ] as const)(
    'A53 the %s badge is a %s attention circle with a %s glyph',
    (size, badgeSize, iconClass) => {
      render(
        <Avatar
          alt="Pessoa Fictícia"
          badge={<Icon name="cake" />}
          size={size}
          src=""
        />
      )
      const glyph = screen.getByText('cake')
      const badge = glyph.parentElement

      expect(badge).toHaveClass(
        badgeSize,
        'rounded-full',
        'bg-attention-subtle',
        'text-attention',
        'absolute',
        '-right-0.5',
        '-bottom-0.5'
      )
      expect(badge).toHaveAttribute('aria-hidden', 'true')
      expect(glyph).toHaveClass(iconClass, 'text-current')
      expect(
        screen.getByRole('img', { name: 'Pessoa Fictícia' })
      ).toBeInTheDocument()
    }
  )

  it('A54 loading shows only the pulsing circle', () => {
    render(
      <Avatar
        alt="Pessoa Fictícia"
        badge={<Icon name="cake" />}
        loading
        src=""
      />
    )
    const avatar = screen.getByRole('img')

    expect(avatar).toHaveClass('bg-hover', 'motion-safe:animate-skeleton-pulse')
    expect(avatar).toHaveAttribute('aria-busy', 'true')
    expect(avatar).toBeEmptyDOMElement()
  })

  // invariant: pending item A of the molecules audit (criterion 68) - the
  // Avatar skeleton shares `SKELETON_PULSE`, so it stays still under
  // `prefers-reduced-motion: reduce`.
  it('L4A the loading pulse runs only under motion-safe', () => {
    render(<Avatar alt="Pessoa Fictícia" loading src="" />)
    const avatar = screen.getByRole('img')

    expect(avatar).toHaveClass(SKELETON_PULSE)
    expect(avatar).toHaveClass('motion-safe:animate-skeleton-pulse')
    expect(avatar).not.toHaveClass('animate-skeleton-pulse')
  })

  // invariant: criterion 99 - with no `size` the Avatar is Figma's Default,
  // xSmall (24px), and every production consumer passes its own size.
  it('A99 the default size is xSmall with its 16px badge', () => {
    render(<Avatar alt="Pessoa Fictícia" badge={<Icon name="cake" />} src="" />)
    const glyph = screen.getByText('cake')

    expect(screen.getByRole('img')).toHaveClass(
      'size-6',
      'text-size-25',
      'font-medium'
    )
    expect(screen.getByRole('img')).not.toHaveClass('size-8')
    expect(glyph.parentElement).toHaveClass('size-4')
    expect(glyph).toHaveClass('text-icon-12!')
  })

  it('A99 the story shows xSmall as the default', () => {
    expect(story.args?.size).toBe('xSmall')
    expect(story.argTypes?.size?.table?.defaultValue?.summary).toBe('xSmall')
  })

  it.each([
    'packages/ui/src/components/molecules/AvatarContent/AvatarContent.tsx',
    'packages/ui/src/components/organisms/SideMenu/components/ProfileButton.tsx',
    'apps/backoffice/app/(panel)/people/MemberDrawer/MemberDrawer.tsx',
    'packages/ui/src/components/atoms/Cell/Cell.tsx',
    'packages/ui/src/components/atoms/AvatarGroup/AvatarGroup.tsx'
  ])('A99 the production consumer %s passes a size', file => {
    const source = fs.readFileSync(
      path.resolve(__dirname, '../../../../../..', file),
      'utf8'
    )
    const usages = source.match(/<Avatar\s[^>]*?\/>/g) ?? []

    expect(usages.length).toBeGreaterThan(0)
    usages.forEach(usage => expect(usage).toMatch(/\ssize=/))
  })
})
