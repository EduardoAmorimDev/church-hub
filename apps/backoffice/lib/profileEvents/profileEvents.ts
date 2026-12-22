type ProfileSavedListener = (name: string) => void

const listeners = new Set<ProfileSavedListener>()

/** why: the side menu and the home greeting read the name on their own; both
 * must follow a saved profile without a reload (criterion 12). */
export function onProfileSaved(listener: ProfileSavedListener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function profileSaved(name: string): void {
  for (const listener of listeners) listener(name)
}
