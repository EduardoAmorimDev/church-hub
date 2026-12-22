import {
  panelRoles,
  relayRemoval,
  toAccess,
  toInvite,
  toProfile,
  toUser
} from './settingsRoute'

describe('settingsRoute', () => {
  it.each([
    [
      ['secretaria', 'admin'],
      ['admin', 'secretaria']
    ],
    [['mentor', 'mentor'], ['mentor']],
    [[], null],
    [['admin', 'lider'], null],
    [[1], null],
    ['admin', null],
    [undefined, null]
  ])('ST23 panelRoles(%j) → %j', (value, roles) => {
    expect(panelRoles(value)).toEqual(roles)
  })

  it.each([null, undefined, [], 'x', {}])(
    'ST61 no parser accepts %j',
    value => {
      for (const parse of [toProfile, toUser, toInvite, toAccess])
        expect(parse(value)).toBeNull()
    }
  )

  it('ST54 a removal answers a body, whatever the backend sent', async () => {
    const res = await relayRemoval(new Response('{}', { status: 200 }))

    await expect(res.json()).resolves.toEqual({ data: {} })
  })
})
