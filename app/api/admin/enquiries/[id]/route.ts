import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { isValidStatus, trashEnquiries, updateEnquiry } from '@/lib/enquiries'

export const runtime = 'nodejs'

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthenticated(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = (await request.json()) as { status?: unknown; notes?: unknown }
    const patch: { status?: 'new' | 'in_progress' | 'resolved' | 'archived'; notes?: string } = {}

    if (body.status !== undefined) {
      if (!isValidStatus(body.status)) {
        return NextResponse.json({ error: 'Invalid enquiry status.' }, { status: 400 })
      }
      patch.status = body.status
    }
    if (body.notes !== undefined) {
      if (typeof body.notes !== 'string') {
        return NextResponse.json({ error: 'Notes must be text.' }, { status: 400 })
      }
      patch.notes = body.notes
    }

    const updated = await updateEnquiry(params.id, patch)
    if (!updated) {
      return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 })
    }
    return NextResponse.json({ enquiry: updated })
  } catch (error) {
    console.error('Admin enquiry PATCH error:', error)
    return NextResponse.json({ error: 'Failed to update enquiry.' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthenticated(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Moves the enquiry to the trash; permanent deletion goes through the bulk 'purge' action.
  try {
    const moved = await trashEnquiries([params.id])
    if (!moved) {
      return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 })
    }
    return NextResponse.json({ trashed: true, id: params.id })
  } catch (error) {
    console.error('Admin enquiry DELETE error:', error)
    return NextResponse.json({ error: 'Failed to delete enquiry.' }, { status: 500 })
  }
}
