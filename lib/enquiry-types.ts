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
}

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
