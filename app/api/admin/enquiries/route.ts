import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import {
  countEnquiries,
  filtersFromSearchParams,
  getEnquirySummary,
  listBusinessTypes,
  listEnquiryPage,
} from '@/lib/enquiries'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET ?view=all|contact|dealer|trash&status=&businessType=&q=&cursor=&limit=
 * Returns one page. The first page (no cursor) also carries the total match count,
 * per-view counts and the business-type filter options.
 */
export async function GET(request: NextRequest) {
  if (!isAdminAuthenticated(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const sp = request.nextUrl.searchParams
    const filters = filtersFromSearchParams(sp)
    const cursor = sp.get('cursor')
    const limit = Number(sp.get('limit') ?? 50)

    if (cursor) {
      const page = await listEnquiryPage(filters, limit, cursor)
      return NextResponse.json(page)
    }

    const [page, total, summary, businessTypes] = await Promise.all([
      listEnquiryPage(filters, limit),
      countEnquiries(filters),
      getEnquirySummary(),
      listBusinessTypes(),
    ])
    return NextResponse.json({ ...page, total, ...summary, businessTypes })
  } catch (error) {
    console.error('Admin enquiries GET error:', error)
    return NextResponse.json({ error: 'Failed to load enquiries.' }, { status: 500 })
  }
}
