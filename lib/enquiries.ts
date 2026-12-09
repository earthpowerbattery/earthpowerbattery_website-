import { randomUUID } from 'node:crypto'
import {
  emptyEnquiryCounts,
  isValidStatus,
  isValidView,
  TRASH_RETENTION_DAYS,
  type Enquiry,
  type EnquiryCounts,
  type EnquiryStatus,
  type EnquiryType,
  type EnquiryView,
} from './enquiry-types'
import { ensureWebsiteSchema, getPool } from './db'

export type { Enquiry, EnquiryStatus, EnquiryType }
export { ENQUIRY_STATUSES, isValidStatus } from './enquiry-types'

/**
 * Contact Us and Become a Dealer enquiries, stored in the Neon database
 * (website.contact_enquiries) and told apart by enquiry_type.
 * Deleting moves an enquiry to the trash (deleted_at); it is purged after TRASH_RETENTION_DAYS.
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

export interface EnquiryFilters {
  view: EnquiryView
  status?: EnquiryStatus
  businessType?: string
  q?: string
}

export const getStorageMode = (): 'postgres' => 'postgres'

export const MAX_PAGE_SIZE = 100
export const MAX_EXPORT_ROWS = 20_000
export const MAX_BULK_IDS = 500

const TABLE = 'website.contact_enquiries'
const COLUMNS =
  'id, created_at, updated_at, enquiry_type, name, business_name, phone, email, city, state, business_type, product_categories, model, message, status, notes, deleted_at'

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
    deletedAt: r.deleted_at ? new Date(String(r.deleted_at)).toISOString() : undefined,
  }
}

/** Reads ?view=&status=&businessType=&q= (shared by the list and export routes). */
export function filtersFromSearchParams(sp: URLSearchParams): EnquiryFilters {
  const view = sp.get('view') ?? sp.get('type') ?? 'all'
  const status = sp.get('status')
  const businessType = (sp.get('businessType') ?? '').trim()
  return {
    view: isValidView(view) ? view : 'all',
    status: isValidStatus(status) ? status : undefined,
    businessType: businessType && businessType !== 'all' ? businessType.slice(0, 120) : undefined,
    q: (sp.get('q') ?? '').trim().slice(0, 200) || undefined,
  }
}

const escapeLike =(s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`)

/** Builds the WHERE clause for a filter set; pushes its values onto `params`. */
function buildWhere(f: EnquiryFilters, params: unknown[]): string {
  const where = [f.view === 'trash' ? 'deleted_at IS NOT NULL' : 'deleted_at IS NULL']
  const add = (v: unknown) => {
    params.push(v)
    return `$${params.length}`
  }
  if (f.view === 'contact' || f.view === 'dealer') where.push(`enquiry_type = ${add(f.view)}`)
  if (f.status) where.push(`status = ${add(f.status)}`)
  if (f.businessType) where.push(`LOWER(business_type) = LOWER(${add(f.businessType)})`)
  const q = f.q?.trim()
  if (q) {
    const p = add(`%${escapeLike(q)}%`)
    where.push(
      `(${['name', 'business_name', 'email', 'phone', 'city', 'state', 'business_type', 'model', 'message', 'notes', "array_to_string(product_categories, ' ')"]
        .map((c) => `${c} ILIKE ${p}`)
        .join(' OR ')})`,
    )
  }
  return where.join(' AND ')
}

function encodeCursor(createdAtRaw: string, id: string) {
  return Buffer.from(JSON.stringify([createdAtRaw, id]), 'utf8').toString('base64url')
}

function decodeCursor(cursor: string): [string, string] | null {
  try {
    const v = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'))
    return Array.isArray(v) && typeof v[0] === 'string' && typeof v[1] === 'string' ? [v[0], v[1]] : null
  } catch {
    return null
  }
}

export interface EnquiryPage {
  enquiries: Enquiry[]
  nextCursor: string | null
}

/** One page, newest first, using keyset pagination on (created_at, id). */
export async function listEnquiryPage(filters: EnquiryFilters, limit: number, cursor?: string | null): Promise<EnquiryPage> {
  const params: unknown[] = []
  let where = buildWhere(filters, params)
  const after = cursor ? decodeCursor(cursor) : null
  if (after) {
    params.push(after[0], after[1])
    where += ` AND (created_at, id) < ($${params.length - 1}::timestamptz, $${params.length})`
  }
  const size = Math.min(Math.max(1, Math.floor(limit) || 50), MAX_PAGE_SIZE)
  params.push(size + 1)
  const { rows } = await (await db()).query(
    `SELECT ${COLUMNS}, created_at::text AS cursor_ts FROM ${TABLE}
     WHERE ${where} ORDER BY created_at DESC, id DESC LIMIT $${params.length}`,
    params,
  )
  const hasMore = rows.length > size
  const pageRows = hasMore ? rows.slice(0, size) : rows
  const last = pageRows[pageRows.length - 1]
  return {
    enquiries: pageRows.map(rowToEnquiry),
    nextCursor: hasMore && last ? encodeCursor(String(last.cursor_ts), String(last.id)) : null,
  }
}

export async function countEnquiries(filters: EnquiryFilters): Promise<number> {
  const params: unknown[] = []
  const where = buildWhere(filters, params)
  const { rows } = await (await db()).query(`SELECT COUNT(*)::int AS n FROM ${TABLE} WHERE ${where}`, params)
  return rows[0]?.n ?? 0
}

/** Every match for a CSV export, capped at MAX_EXPORT_ROWS. */
export async function listAllEnquiries(filters: EnquiryFilters): Promise<Enquiry[]> {
  const params: unknown[] = []
  const where = buildWhere(filters, params)
  params.push(MAX_EXPORT_ROWS)
  const { rows } = await (await db()).query(
    `SELECT ${COLUMNS} FROM ${TABLE} WHERE ${where} ORDER BY created_at DESC, id DESC LIMIT $${params.length}`,
    params,
  )
  return rows.map(rowToEnquiry)
}

export async function listEnquiriesByIds(ids: string[]): Promise<Enquiry[]> {
  if (!ids.length) return []
  const { rows } = await (await db()).query(
    `SELECT ${COLUMNS} FROM ${TABLE} WHERE id = ANY($1::text[]) ORDER BY created_at DESC, id DESC`,
    [ids],
  )
  return rows.map(rowToEnquiry)
}

export interface EnquirySummary {
  counts: EnquiryCounts
  /** Newest live enquiry's created_at, used by the panel to spot new arrivals. */
  latestCreatedAt: string | null
  /** Live enquiries created after `since`, when given. */
  newSince: number
}

export async function getEnquirySummary(since?: string | null): Promise<EnquirySummary> {
  await purgeExpiredTrash()
  const pool = await db()
  const sinceDate = since && !Number.isNaN(Date.parse(since)) ? new Date(since).toISOString() : null
  const [grouped, latest] = await Promise.all([
    pool.query(
      `SELECT enquiry_type, status, (deleted_at IS NOT NULL) AS trashed, COUNT(*)::int AS n
       FROM ${TABLE} GROUP BY 1, 2, 3`,
    ),
    pool.query(
      `SELECT MAX(created_at) AS latest,
              COUNT(*) FILTER (WHERE $1::timestamptz IS NOT NULL AND created_at > $1::timestamptz)::int AS new_since
       FROM ${TABLE} WHERE deleted_at IS NULL`,
      [sinceDate],
    ),
  ])
  const counts = emptyEnquiryCounts()
  for (const r of grouped.rows as { enquiry_type: string; status: string; trashed: boolean; n: number }[]) {
    if (r.trashed) {
      counts.trash += r.n
      continue
    }
    const type = r.enquiry_type === 'dealer' ? 'dealer' : 'contact'
    const status = isValidStatus(r.status) ? r.status : 'new'
    for (const bucket of [counts.all, counts[type]]) {
      bucket.all += r.n
      bucket[status] += r.n
    }
  }
  const l = latest.rows[0]
  return {
    counts,
    latestCreatedAt: l?.latest ? new Date(String(l.latest)).toISOString() : null,
    newSince: l?.new_since ?? 0,
  }
}

export async function listBusinessTypes(): Promise<string[]> {
  const { rows } = await (await db()).query(
    `SELECT DISTINCT business_type FROM ${TABLE} WHERE deleted_at IS NULL AND business_type <> '' ORDER BY 1`,
  )
  return rows.map((r) => String(r.business_type))
}

let lastPurge = 0
/** Permanently removes trash older than the retention window; runs at most hourly per server instance. */
async function purgeExpiredTrash() {
  if (Date.now() - lastPurge < 60 * 60 * 1000) return
  lastPurge = Date.now()
  try {
    await (await db()).query(
      `DELETE FROM ${TABLE} WHERE deleted_at IS NOT NULL AND deleted_at < NOW() - ($1::int * INTERVAL '1 day')`,
      [TRASH_RETENTION_DAYS],
    )
  } catch (err) {
    lastPurge = 0
    console.warn('Trash purge failed:', err)
  }
}

export async function createEnquiry(input: CreateEnquiryInput): Promise<Enquiry> {
  const now = new Date().toISOString()
  const { rows } = await (await db()).query(
    `INSERT INTO ${TABLE}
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
  const status = patch.status && isValidStatus(patch.status) ? patch.status : null
  const notesGiven = patch.notes !== undefined
  const { rows } = await (await db()).query(
    `UPDATE ${TABLE}
     SET status = COALESCE($2::text, status),
         notes = CASE WHEN $3::boolean THEN $4::text ELSE notes END,
         updated_at = NOW()
     WHERE id = $1 RETURNING ${COLUMNS}`,
    [id, status, notesGiven, notesGiven ? patch.notes!.trim() || null : null],
  )
  return rows.length ? rowToEnquiry(rows[0]) : null
}

/** Moves enquiries to the trash. Returns how many were moved. */
export async function trashEnquiries(ids: string[]): Promise<number> {
  const { rowCount } = await (await db()).query(
    `UPDATE ${TABLE} SET deleted_at = NOW() WHERE id = ANY($1::text[]) AND deleted_at IS NULL`,
    [ids],
  )
  return rowCount ?? 0
}

export async function restoreEnquiries(ids: string[]): Promise<number> {
  const { rowCount } = await (await db()).query(
    `UPDATE ${TABLE} SET deleted_at = NULL WHERE id = ANY($1::text[]) AND deleted_at IS NOT NULL`,
    [ids],
  )
  return rowCount ?? 0
}

/** Deletes for good, but only enquiries that are already in the trash. */
export async function purgeEnquiries(ids: string[]): Promise<number> {
  const { rowCount } = await (await db()).query(
    `DELETE FROM ${TABLE} WHERE id = ANY($1::text[]) AND deleted_at IS NOT NULL`,
    [ids],
  )
  return rowCount ?? 0
}

export async function setEnquiriesStatus(ids: string[], status: EnquiryStatus): Promise<number> {
  const { rowCount } = await (await db()).query(
    `UPDATE ${TABLE} SET status = $2, updated_at = NOW() WHERE id = ANY($1::text[]) AND deleted_at IS NULL AND status <> $2`,
    [ids, status],
  )
  return rowCount ?? 0
}
