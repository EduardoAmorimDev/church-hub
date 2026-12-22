let email = ''

/** why: the e-mail follows the person from the login to "Esqueci minha senha"
 * in memory only; personal data never goes in the URL (settings.md RN-20). */
export const accessEmail = {
  get: () => email,
  set: (value: string) => {
    email = value.trim()
  }
}
