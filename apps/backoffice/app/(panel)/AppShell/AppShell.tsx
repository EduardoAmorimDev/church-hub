'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import type { MenuItemProps } from '@church/ui/molecules/MenuDropdown'
import type { NavUser } from '@church/ui/organisms/SideMenu'
import { Page } from '@church/ui/templates/Page'
import { logout } from '~/app/actions/auth'
import { NudgeHost } from '../NudgeHost'
import { SettingsModal } from '../settings/SettingsModal'
import { buildNavigation } from '~/lib/navigation'
import { onProfileSaved } from '~/lib/profileEvents'
import { useSettingsUrl } from '~/lib/settingsUrl'
import { profileService } from '~/services/profile'
import type { Role, Profile } from '~/types/profile'

const ROLE_LABEL: Record<Role, string> = {
  admin: 'Administrador',
  secretaria: 'Secretaria',
  mentor: 'Mentor',
  lider: 'Líder'
}

const PROFILE_MENU: MenuItemProps[] = [
  {
    iconName: 'logout',
    label: 'Sair',
    onSelect: () => {
      void logout()
    }
  }
]

function toNavUser(profile: Profile): NavUser {
  const [mainRole] = profile.roles
  return {
    name: profile.name,
    role: mainRole && ROLE_LABEL[mainRole]
  }
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { state: settings, go } = useSettingsUrl()
  // invariant: undefined while it loads; null when it failed or is empty.
  const [profile, setProfile] = useState<Profile | null>()

  useEffect(() => {
    void profileService
      .get()
      .then(setProfile)
      // why: the HTTP layer already toasted the failure; the footer simply
      // shows no profile.
      .catch(() => setProfile(null))
  }, [])

  useEffect(
    () =>
      onProfileSaved(name =>
        setProfile(current => current && { ...current, name })
      ),
    []
  )

  // why: the roles decide the tabs, so a link waits for the profile.
  const settingsOpen = settings.step !== null && profile !== undefined
  const nav = buildNavigation(pathname, searchParams.get('tab'), () =>
    go('profile')
  )

  return (
    <Page
      nav={{
        ...nav,
        profileMenuItems: PROFILE_MENU,
        user: profile ? toNavUser(profile) : undefined
      }}
    >
      {/* why: a drawer that opens behind the settings, as from a link with
          both, would take the focus and hear the Esc meant for the modal. */}
      <div className="contents" inert={settingsOpen}>
        {children}
        <NudgeHost />
      </div>
      {settings.step && settingsOpen && (
        <SettingsModal
          go={go}
          id={settings.id}
          isAdmin={profile?.roles.includes('admin') ?? false}
          step={settings.step}
        />
      )}
    </Page>
  )
}
