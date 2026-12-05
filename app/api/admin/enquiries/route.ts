import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { getStorageMode, isValidStatus, listEnquiries } from '@/lib/enquiries'
import { isValidEnquiryType } from '@/lib/enquiry-types'

export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  if (!isAdminAuthenticated(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const all = await listEnquiries()
    const url = request.nextUrl
    const q = (url.searchParams.get('q') ?? '').trim().toLowerCase()
    const status = url.searchParams.get('status') ?? 'all'
    const businessType = (url.searchParams.get('businessType') ?? 'all').trim()
    const type = url.searchParams.get('type') ?? 'all'

    const counts = {
      all: all.length,
      new: all.filter((e) => e.status === 'new').length,
      in_progress: all.filter((e) => e.status === 'in_progress').length,
      resolved: all.filter((e) => e.status === 'resolved').length,
      archived: all.filter((e) => e.status === 'archived').length,
    }

    const enquiries = all.filter((e) => {
      if (isValidEnquiryType(type) && e.enquiryType !== type) return false
      if (status !== 'all' && isValidStatus(status) && e.status !== status) return false
      if (businessType !== 'all' && e.businessType.toLowerCase() !== businessType.toLowerCase()) return false
      if (q) {
        const hay = `${e.name} ${e.businessName ?? ''} ${(e.productCategories ?? []).join(' ')} ${e.email} ${e.phone} ${e.city ?? ''} ${e.state ?? ''} ${e.businessType} ${e.model ?? ''} ${e.message} ${e.notes ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return NextResponse.json({
      enquiries,
      counts,
      storageMode: getStorageMode(),
    })
  } catch (error) {
    console.error('Admin enquiries GET error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load enquiries.' },
      { status: 500 },
    )
  }
}
