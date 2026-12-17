export type Role = 'admin' | 'secretaria' | 'mentor' | 'lider'

export type Profile = {
  name: string
  role: Role | null
}
