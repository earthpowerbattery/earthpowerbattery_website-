import { ENQUIRY_STATUSES, type Enquiry } from './enquiry-types'

/** Shared by the server export route and the browser (export of selected rows). */

const HEADERS = [
  'Enquiry ID',
  'Type',
  'Status',
  'Received (IST)',
  'Last updated (IST)',
  'Name',
  'Business name',
  'Phone',
  'Email',
  'City',
  'State',
  'Business type / product',
  'Model',
  'Product categories',
  'Message',
  'Internal notes',
]

const STATUS_LABEL = Object.fromEntries(ENQUIRY_STATUSES.map((s) => [s.value, s.label])) as Record<string, string>

const istFormat = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

function formatIst(iso: string) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : istFormat.format(d)
}

function cell(value: string | undefined) {
  let s = value ?? ''
  // Stop spreadsheet apps from evaluating user-submitted text as a formula.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  if (/[",\r\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`
  return s
}

export function enquiriesToCsv(list: Enquiry[]): string {
  const rows = list.map((e) => [
    e.id,
    e.enquiryType === 'dealer' ? 'Dealer' : 'Contact',
    STATUS_LABEL[e.status] ?? e.status,
    formatIst(e.createdAt),
    formatIst(e.updatedAt),
    e.name,
    e.businessName,
    e.phone,
    e.email,
    e.city,
    e.state,
    e.businessType,
    e.model,
    (e.productCategories ?? []).join('; '),
    e.message,
    e.notes,
  ])
  // The BOM makes Excel read the file as UTF-8 (names in Hindi etc. stay intact).
  return '﻿' + [HEADERS, ...rows].map((r) => r.map(cell).join(',')).join('\r\n')
}

export function csvFilename(scope: string) {
  const day = new Date().toISOString().slice(0, 10)
  return `earthpower-${scope}-enquiries-${day}.csv`
}
