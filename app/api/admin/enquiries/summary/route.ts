import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { getEnquirySummary } from '@/lib/enquiries'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Lightweight poll for the admin panel: counts, newest enquiry time and arrivals since `?since=`. */
export async function GET(request: NextRequest) {
  if (!isAdminAuthenticated(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const summary = await getEnquirySummary(request.nextUrl.searchParams.get('since'))
    return NextResponse.json(summary, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('Admin enquiries summary error:', error)
    return NextResponse.json({ error: 'Failed to load summary.' }, { status: 500 })
  }
}
