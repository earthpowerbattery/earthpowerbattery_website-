import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { filtersFromSearchParams, listAllEnquiries } from '@/lib/enquiries'
import { csvFilename, enquiriesToCsv } from '@/lib/enquiry-csv'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** GET with the same filters as the list route; downloads every match as CSV. */
export async function GET(request: NextRequest) {
  if (!isAdminAuthenticated(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const filters = filtersFromSearchParams(request.nextUrl.searchParams)
    const rows = await listAllEnquiries(filters)
    return new NextResponse(enquiriesToCsv(rows), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${csvFilename(filters.view)}"`,
        'Cache-Control': 'no-store',
        'X-Row-Count': String(rows.length),
      },
    })
  } catch (error) {
    console.error('Admin enquiries export error:', error)
    return NextResponse.json({ error: 'Export failed.' }, { status: 500 })
  }
}
