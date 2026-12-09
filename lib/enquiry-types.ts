export type EnquiryStatus = 'new' | 'in_progress' | 'resolved' | 'archived'

/** Contact Us and Become a Dealer enquiries share website.contact_enquiries, told apart by this. */
export type EnquiryType = 'contact' | 'dealer'

export interface Enquiry {
  id: string
  createdAt: string
  updatedAt: string
  enquiryType: EnquiryType
  name: string
  businessName?: string
  phone: string
  email: string
  city?: string
  state?: string
  businessType: string
  productCategories?: string[]
  model?: string
  message: string
  status: EnquiryStatus
  notes?: string
  /** Set while the enquiry is in the trash (soft-deleted). */
  deletedAt?: string
}

/** Admin list scopes: the three inbox views plus the trash. */
export type EnquiryView = 'all' | 'contact' | 'dealer' | 'trash'

export const isValidView = (v: unknown): v is EnquiryView =>
  v === 'all' || v === 'contact' || v === 'dealer' || v === 'trash'

export interface StatusCounts {
  all: number
  new: number
  in_progress: number
  resolved: number
  archived: number
}

/** Live (not trashed) counts per inbox view, plus how many enquiries are in the trash. */
export interface EnquiryCounts {
  all: StatusCounts
  contact: StatusCounts
  dealer: StatusCounts
  trash: number
}

export const emptyStatusCounts = (): StatusCounts => ({ all: 0, new: 0, in_progress: 0, resolved: 0, archived: 0 })

export const emptyEnquiryCounts = (): EnquiryCounts => ({
  all: emptyStatusCounts(),
  contact: emptyStatusCounts(),
  dealer: emptyStatusCounts(),
  trash: 0,
})

/** Trashed enquiries are deleted for good after this many days. */
export const TRASH_RETENTION_DAYS = 30

export type BulkAction = 'status' | 'trash' | 'restore' | 'purge'

export const ENQUIRY_STATUSES: { value: EnquiryStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'archived', label: 'Archived' },
]

export const isValidStatus = (v: unknown): v is EnquiryStatus =>
  v === 'new' || v === 'in_progress' || v === 'resolved' || v === 'archived'

export const isValidEnquiryType = (v: unknown): v is EnquiryType => v === 'contact' || v === 'dealer'

export const isDealerEnquiry = (e: Pick<Enquiry, 'enquiryType'>) => e.enquiryType === 'dealer'
