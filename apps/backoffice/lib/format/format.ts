/** `11900000000` → `(11) 9 0000-0000`; any other length is shown as given. */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length !== 11) return phone
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 3)} ${digits.slice(3, 7)}-${digits.slice(7)}`
}

/** `51989309158` → `(51) 98930-9158`, `5133334444` → `(51) 3333-4444`;
 * any other length is shown as given. */
export function formatMobilePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length !== 10 && digits.length !== 11) return phone
  const split = digits.length - 4
  return `(${digits.slice(0, 2)}) ${digits.slice(2, split)}-${digits.slice(split)}`
}

/** `2026-12-13` → `13/12/2026`; anything else is shown as given. */
export function formatIsoDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  return match ? `${match[3]}/${match[2]}/${match[1]}` : iso
}
