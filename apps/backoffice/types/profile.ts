export type Role = 'admin' | 'secretaria' | 'mentor' | 'lider'

export type Profile = {
  name: string
  /** invariant: every role held, the widest first; access is their union. */
  roles: Role[]
}
