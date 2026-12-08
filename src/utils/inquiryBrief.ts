export interface SelectedPackageRef {
  title: string
  price: string
  currency?: string
  categoryTitle?: string
}

export interface InquiryFormData {
  name: string
  email: string
  phone?: string
  company?: string
  scopes: string[]
  selectedPackage?: SelectedPackageRef | null
  message: string
}

export interface ScopeChipGroup {
  groupLabel: string
  marker: 'solid' | 'hollow'
  items: string[]
}

export const SCOPE_CHIP_GROUPS: ScopeChipGroup[] = [
  {
    groupLabel: 'Engineering & Commerce',
    marker: 'solid',
    items: [
      'Business Website',
      'Point-of-Sale (POS)',
      'E-Commerce',
      'Mobile / Custom Software',
      'AI & Automation',
    ],
  },
  {
    groupLabel: 'Creative, 3D & Events',
    marker: 'hollow',
    items: [
      '3D / Creative Portfolio',
      'AR / VR & Digital Menus',
      'Digital Wedding Invitation',
    ],
  },
]

export function formatPackageLabel(pkg: SelectedPackageRef): string {
  const priceText =
    pkg.currency && !pkg.price.toLowerCase().includes('custom')
      ? `${pkg.currency} ${pkg.price}`
      : pkg.price
  return `${pkg.title} (${priceText})`
}

export function formatInquiryMessage(data: InquiryFormData): string {
  const lines: string[] = ['Hello CeylonForce Team,', '']

  if (data.selectedPackage) {
    lines.push(`Selected Package: ${formatPackageLabel(data.selectedPackage)}`)
  }
  if (data.scopes.length > 0) {
    lines.push(`Project Scope: ${data.scopes.join(', ')}`)
  }

  lines.push(`Name: ${data.name.trim()}`)
  lines.push(`Email: ${data.email.trim()}`)

  if (data.phone?.trim()) {
    lines.push(`Phone / WhatsApp: ${data.phone.trim()}`)
  }
  if (data.company?.trim()) {
    lines.push(`Company / Brand: ${data.company.trim()}`)
  }

  if (data.message.trim()) {
    lines.push('', 'Project Brief:', data.message.trim())
  }

  return lines.join('\n')
}

export function buildWhatsAppInquiryUrl(baseWaUrl: string, formattedMessage: string): string {
  const cleanBase = baseWaUrl.replace(/\?.*$/, '')
  return `${cleanBase}?text=${encodeURIComponent(formattedMessage)}`
}

export function buildMailtoInquiryUrl(
  recipientEmail: string,
  subjectContext: string | undefined,
  formattedMessage: string,
): string {
  const subject = subjectContext?.trim()
    ? `Project Inquiry — ${subjectContext.trim()}`
    : 'Project Inquiry — CeylonForce'
  return `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(formattedMessage)}`
}
