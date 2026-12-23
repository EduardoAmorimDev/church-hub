'use client'

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import type { MenuItemProps } from '@church/ui/molecules/MenuDropdown'
import type { NavUser } from '@church/ui/organisms/SideMenu'
import { toast } from '@church/ui/molecules/Toast'
import { Page } from '@church/ui/templates/Page'
import { logout } from '~/app/actions/auth'
import { NudgeHost } from '../NudgeHost'
import { SigningOut } from '../SigningOut'
import { SettingsModal } from '../settings/SettingsModal'
import { rejectionMessage } from '~/lib/accessAlert'
import { buildNavigation } from '~/lib/navigation'
import { onProfileSaved } from '~/lib/profileEvents'
import { useSettingsUrl } from '~/lib/settingsUrl'
import { sendWaiting } from '~/lib/undoWindow'
import { useBusy } from '~/lib/useBusy'
import { profileService } from '~/services/profile'
import type { Role, Profile } from '~/types/profile'

const ROLE_LABEL: Record<Role, string> = {
  admin: 'Administrador',
  secretaria: 'Secretaria',
  mentor: 'Mentor',
  lider: 'Líder'
}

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
  const { busy: signingOut, run } = useBusy()

  // why: a nudge or a decision inside its undo window already reads as sent,
  // so it goes out before the session ends; if it fails, the person stays to
  // see it.
  const signOut = useCallback(
    () =>
      run(async () => {
        if (!(await sendWaiting())) return
        try {
          await logout()
        } catch (error) {
          toast.error({ title: rejectionMessage(error) })
        }
      }),
    [run]
  )
  const profileMenu = useMemo<MenuItemProps[]>(
    () => [
      { iconName: 'logout', label: 'Sair', onSelect: () => void signOut() }
    ],
    [signOut]
  )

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
        profileMenuItems: profileMenu,
        user: profile ? toNavUser(profile) : undefined
      }}
    >
      {/* why: a drawer that opens behind the settings, as from a link with
          both, would take the focus and hear the Esc meant for the modal. */}
      <div className="contents" inert={settingsOpen}>
        {children}
        {/* why: a nudge that fails on the way out reopens its modal, which
            would take the focus from under the cover; it waits in the store. */}
        {!signingOut && <NudgeHost />}
      </div>
      {settings.step && settingsOpen && (
        <SettingsModal
          go={go}
          id={settings.id}
          isAdmin={profile?.roles.includes('admin') ?? false}
          step={settings.step}
        />
      )}
      {signingOut && <SigningOut />}
    </Page>
  )
}
