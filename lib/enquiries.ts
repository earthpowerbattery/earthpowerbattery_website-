import { randomUUID } from 'node:crypto'
import { isValidStatus, type Enquiry, type EnquiryStatus, type EnquiryType } from './enquiry-types'
import { ensureWebsiteSchema, getPool } from './db'

export type { Enquiry, EnquiryStatus, EnquiryType }
export { ENQUIRY_STATUSES, isValidStatus } from './enquiry-types'

/**
 * Contact Us and Become a Dealer enquiries, stored in the Neon database
 * (website.contact_enquiries) and told apart by enquiry_type.
 */

export interface CreateEnquiryInput {
  enquiryType?: EnquiryType
  name: string
  businessName?: string
  phone: string
  email: string
  city: string
  state: string
  businessType: string
  productCategories?: string[]
  model?: string
  message: string
}

export interface UpdateEnquiryInput {
  status?: EnquiryStatus
  notes?: string
}

export const getStorageMode = (): 'postgres' => 'postgres'

const COLUMNS =
  'id, created_at, updated_at, enquiry_type, name, business_name, phone, email, city, state, business_type, product_categories, model, message, status, notes'

async function db() {
  await ensureWebsiteSchema()
  return getPool()
}

function rowToEnquiry(r: Record<string, unknown>): Enquiry {
  return {
    id: String(r.id),
    createdAt: new Date(String(r.created_at)).toISOString(),
    updatedAt: new Date(String(r.updated_at)).toISOString(),
    enquiryType: r.enquiry_type === 'dealer' ? 'dealer' : 'contact',
    name: String(r.name),
    businessName: r.business_name ? String(r.business_name) : undefined,
    phone: String(r.phone),
    email: String(r.email),
    city: r.city ? String(r.city) : undefined,
    state: r.state ? String(r.state) : undefined,
    businessType: String(r.business_type),
    productCategories:
      Array.isArray(r.product_categories) && r.product_categories.length ? r.product_categories.map(String) : undefined,
    model: r.model ? String(r.model) : undefined,
    message: String(r.message),
    status: isValidStatus(r.status) ? r.status : 'new',
    notes: r.notes ? String(r.notes) : undefined,
  }
}

export async function listEnquiries(): Promise<Enquiry[]> {
  const { rows } = await (await db()).query(`SELECT ${COLUMNS} FROM website.contact_enquiries ORDER BY created_at DESC`)
  return rows.map(rowToEnquiry)
}

export async function createEnquiry(input: CreateEnquiryInput): Promise<Enquiry> {
  const now = new Date().toISOString()
  const { rows } = await (await db()).query(
    `INSERT INTO website.contact_enquiries
       (id, created_at, updated_at, name, phone, email, city, state, business_type, model, message, status, enquiry_type, business_name, product_categories)
     VALUES ($1, $2, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'new', $11, $12, $13)
     RETURNING ${COLUMNS}`,
    [
      randomUUID(),
      now,
      input.name.trim(),
      input.phone.trim(),
      input.email.trim(),
      input.city.trim(),
      input.state.trim(),
      input.businessType.trim(),
      input.model?.trim() || null,
      input.message.trim(),
      input.enquiryType ?? 'contact',
      input.businessName?.trim() || null,
      input.productCategories?.length ? input.productCategories : null,
    ],
  )
  return rowToEnquiry(rows[0])
}

export async function updateEnquiry(id: string, patch: UpdateEnquiryInput): Promise<Enquiry | null> {
  const pool = await db()
  const existing = await pool.query(`SELECT ${COLUMNS} FROM website.contact_enquiries WHERE id = $1`, [id])
  if (!existing.rows.length) return null
  const cur = rowToEnquiry(existing.rows[0])
  const nextStatus = patch.status && isValidStatus(patch.status) ? patch.status : cur.status
  const nextNotes = patch.notes !== undefined ? patch.notes.trim() || null : cur.notes ?? null
  const { rows } = await pool.query(
    `UPDATE website.contact_enquiries SET status = $2, notes = $3, updated_at = NOW() WHERE id = $1 RETURNING ${COLUMNS}`,
    [id, nextStatus, nextNotes],
  )
  return rows.length ? rowToEnquiry(rows[0]) : null
}

export async function deleteEnquiry(id: string): Promise<boolean> {
  const { rows } = await (await db()).query('DELETE FROM website.contact_enquiries WHERE id = $1 RETURNING id', [id])
  return rows.length > 0
}
