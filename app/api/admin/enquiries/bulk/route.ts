import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import {
  isValidStatus,
  MAX_BULK_IDS,
  purgeEnquiries,
  restoreEnquiries,
  setEnquiriesStatus,
  trashEnquiries,
} from '@/lib/enquiries'

export const runtime = 'nodejs'

/**
 * POST { action: 'status' | 'trash' | 'restore' | 'purge', ids: string[], status?: EnquiryStatus }
 * 'purge' only removes enquiries that are already in the trash.
 */
export async function POST(request: NextRequest) {
  if (!isAdminAuthenticated(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  let body: { action?: unknown; ids?: unknown; status?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const ids = Array.isArray(body.ids)
    ? Array.from(new Set(body.ids.filter((v): v is string => typeof v === 'string' && v.length > 0 && v.length <= 64)))
    : []
  if (!ids.length) return NextResponse.json({ error: 'No enquiries selected.' }, { status: 400 })
  if (ids.length > MAX_BULK_IDS) {
    return NextResponse.json({ error: `Select at most ${MAX_BULK_IDS} enquiries at a time.` }, { status: 400 })
  }

  try {
    let affected: number
    switch (body.action) {
      case 'status':
        if (!isValidStatus(body.status)) return NextResponse.json({ error: 'Invalid enquiry status.' }, { status: 400 })
        affected = await setEnquiriesStatus(ids, body.status)
        break
      case 'trash':
        affected = await trashEnquiries(ids)
        break
      case 'restore':
        affected = await restoreEnquiries(ids)
        break
      case 'purge':
        affected = await purgeEnquiries(ids)
        break
      default:
        return NextResponse.json({ error: 'Unknown action.' }, { status: 400 })
    }
    return NextResponse.json({ affected })
  } catch (error) {
    console.error('Admin enquiries bulk error:', error)
    return NextResponse.json({ error: 'Bulk update failed.' }, { status: 500 })
  }
}
