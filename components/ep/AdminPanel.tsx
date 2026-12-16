'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, ArrowUp, Check, Download, Eye, EyeOff, Inbox, Layers, Lock, LogOut, Mail,
  MapPin, MessageCircle, Minus, Package, Phone, RefreshCw, RotateCcw, Search, Store, Trash2, X,
  type LucideIcon,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { CATEGORIES } from '@/data/products'
import { csvFilename, enquiriesToCsv } from '@/lib/enquiry-csv'
import {
  emptyEnquiryCounts,
  ENQUIRY_STATUSES,
  isDealerEnquiry,
  TRASH_RETENTION_DAYS,
  type BulkAction,
  type Enquiry,
  type EnquiryCounts,
  type EnquiryStatus,
  type EnquiryView,
  type StatusCounts,
} from '@/lib/enquiry-types'

type InboxView = Exclude<EnquiryView, 'trash'>

const VIEWS: { value: InboxView; label: string; short: string; icon: LucideIcon }[] = [
  { value: 'all', label: 'All Enquiries', short: 'All', icon: Layers },
  { value: 'contact', label: 'Contact Us', short: 'Contact', icon: Mail },
  { value: 'dealer', label: 'Dealer Enquiries', short: 'Dealers', icon: Store },
]

const VIEW_TITLES: Record<EnquiryView, string> = {
  all: 'All Enquiries',
  contact: 'Contact Us',
  dealer: 'Dealer Enquiries',
  trash: 'Trash',
}

const STAT_CARDS: [keyof StatusCounts, string][] = [
  ['all', 'Total'],
  ['new', 'New'],
  ['in_progress', 'In Progress'],
  ['resolved', 'Resolved'],
  ['archived', 'Archived'],
]

const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: 'New',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  archived: 'Archived',
}

const PAGE_SIZE = 50
const POLL_MS = 30_000
const DAY_MS = 86_400_000

function initials(name: string) {
  const p = name.trim().split(/\s+/).filter(Boolean)
  return ((p[0]?.[0] ?? '?') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase()
}

function timeAgo(iso: string | number) {
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return ''
  const s = Math.max(0, (Date.now() - t) / 1000)
  if (s < 60) return 'Just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(new Date(t))
}

function formatDate(iso: string | number) {
  try {
    return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
  } catch {
    return String(iso)
  }
}

function whatsappLink(phone: string) {
  let d = phone.replace(/\D/g, '')
  if (d.length === 10) d = '91' + d
  return `https://wa.me/${d}`
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

const isCompactLayout = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 1024px)').matches

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Visual checkbox used by the row picker and the select-all control. */
function CheckMark({ state }: { state: boolean | 'mixed' }) {
  return (
    <span className={`adm-checkbox${state ? ' on' : ''}`} aria-hidden="true">
      {state === 'mixed' ? <Minus size={12} strokeWidth={3} /> : state ? <Check size={12} strokeWidth={3} /> : null}
    </span>
  )
}

export default function AdminPanel() {
  const [checking, setChecking] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [configured, setConfigured] = useState(true)

  // Login form state
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [signingIn, setSigningIn] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  // List state (server-paginated)
  const [enquiries, setEnquiries] = useState<Enquiry[]>([])
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [total, setTotal] = useState(0)
  const [counts, setCounts] = useState<EnquiryCounts>(emptyEnquiryCounts)
  const [businessTypes, setBusinessTypes] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [exporting, setExporting] = useState(false)

  // Filters
  const [view, setView] = useState<EnquiryView>('all')
  const [qInput, setQInput] = useState('')
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all')
  const [bizFilter, setBizFilter] = useState('all')

  // Selection
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [checked, setChecked] = useState<Set<string>>(() => new Set())
  const [bulkBusy, setBulkBusy] = useState(false)
  const [bulkConfirmPurge, setBulkConfirmPurge] = useState(false)

  // Live updates
  const [unseen, setUnseen] = useState(0)
  const [lastSync, setLastSync] = useState<number | null>(null)

  // Detail edit state
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('new')
  const [editNotes, setEditNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmPurge, setConfirmPurge] = useState(false)
  const [busyItem, setBusyItem] = useState(false)

  const reqRef = useRef(0)
  const latestRef = useRef<string | null>(null)
  const loadingMoreRef = useRef(false)
  const lastPollRef = useRef(0)
  const lastPickRef = useRef<number | null>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const detailRef = useRef<HTMLElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const baseTitleRef = useRef<string | null>(null)

  const inTrash = view === 'trash'

  const filterQuery = useMemo(() => {
    const p = new URLSearchParams({ view })
    if (statusFilter !== 'all') p.set('status', statusFilter)
    if (bizFilter !== 'all') p.set('businessType', bizFilter)
    if (q) p.set('q', q)
    return p.toString()
  }, [view, statusFilter, bizFilter, q])

  const handleUnauthorized = useCallback(() => {
    setAuthenticated(false)
    setEnquiries([])
    setSelectedId(null)
    setMobileOpen(false)
    toast.error('Your session has expired. Please sign in again.', { id: 'adm-session' })
  }, [])

  const loadFresh = useCallback(async () => {
    const id = ++reqRef.current
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/enquiries?${filterQuery}&limit=${PAGE_SIZE}`, { cache: 'no-store' })
      if (res.status === 401) return handleUnauthorized()
      const data = await res.json().catch(() => null)
      if (id !== reqRef.current) return
      if (!res.ok || !data) {
        toast.error(data?.error || 'Could not load enquiries.')
        return
      }
      setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : [])
      setNextCursor(data.nextCursor ?? null)
      setTotal(Number(data.total) || 0)
      setCounts(data.counts ?? emptyEnquiryCounts())
      setBusinessTypes(Array.isArray(data.businessTypes) ? data.businessTypes : [])
      latestRef.current = data.latestCreatedAt ?? null
      setUnseen(0)
      setLastSync(Date.now())
      setLoaded(true)
    } catch {
      if (id === reqRef.current) toast.error('Failed to connect to the enquiries service.')
    } finally {
      if (id === reqRef.current) setLoading(false)
    }
  }, [filterQuery, handleUnauthorized])

  const loadMore = useCallback(async () => {
    if (!nextCursor || loadingMoreRef.current) return
    const id = reqRef.current
    loadingMoreRef.current = true
    setLoadingMore(true)
    try {
      const res = await fetch(
        `/api/admin/enquiries?${filterQuery}&limit=${PAGE_SIZE}&cursor=${encodeURIComponent(nextCursor)}`,
        { cache: 'no-store' },
      )
      if (res.status === 401) return handleUnauthorized()
      const data = await res.json().catch(() => null)
      if (id !== reqRef.current) return
      if (!res.ok || !data) {
        toast.error(data?.error || 'Could not load more enquiries.')
        return
      }
      const more: Enquiry[] = Array.isArray(data.enquiries) ? data.enquiries : []
      setEnquiries((prev) => {
        const seen = new Set(prev.map((e) => e.id))
        return [...prev, ...more.filter((e) => !seen.has(e.id))]
      })
      setNextCursor(data.nextCursor ?? null)
    } catch {
      toast.error('Network error while loading more.')
    } finally {
      loadingMoreRef.current = false
      setLoadingMore(false)
    }
  }, [nextCursor, filterQuery, handleUnauthorized])

  const loadMoreRef = useRef(loadMore)
  loadMoreRef.current = loadMore

  const poll = useCallback(async () => {
    if (Date.now() - lastPollRef.current < 5000) return
    lastPollRef.current = Date.now()
    try {
      const since = latestRef.current
      const res = await fetch(`/api/admin/enquiries/summary${since ? `?since=${encodeURIComponent(since)}` : ''}`, {
        cache: 'no-store',
      })
      if (res.status === 401) return handleUnauthorized()
      if (!res.ok) return
      const data = await res.json()
      const c: EnquiryCounts = data.counts ?? emptyEnquiryCounts()
      setCounts(c)
      setUnseen(since ? Number(data.newSince) || 0 : data.latestCreatedAt ? c.all.all : 0)
      setLastSync(Date.now())
    } catch {
      /* offline: the next tick retries */
    }
  }, [handleUnauthorized])

  const refreshCounts = useCallback(() => {
    lastPollRef.current = 0
    void poll()
  }, [poll])

  // Session check on mount
  useEffect(() => {
    let live = true
    fetch('/api/admin/auth', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { authenticated?: boolean; configured?: boolean }) => {
        if (!live) return
        setConfigured(d.configured !== false)
        setAuthenticated(Boolean(d.authenticated))
      })
      .catch(() => {})
      .finally(() => {
        if (live) setChecking(false)
      })
    return () => {
      live = false
    }
  }, [])

  // Debounce the search box
  useEffect(() => {
    const t = setTimeout(() => setQ(qInput.trim()), 300)
    return () => clearTimeout(t)
  }, [qInput])

  // (Re)load the first page whenever the filters change
  useEffect(() => {
    if (!authenticated) return
    setChecked(new Set())
    setBulkConfirmPurge(false)
    lastPickRef.current = null
    void loadFresh()
  }, [authenticated, loadFresh])

  // Live updates: poll while the tab is visible, and right away when it regains focus
  useEffect(() => {
    if (!authenticated) return
    const onWake = () => {
      if (document.visibilityState === 'visible') void poll()
    }
    const iv = setInterval(onWake, POLL_MS)
    document.addEventListener('visibilitychange', onWake)
    window.addEventListener('focus', onWake)
    return () => {
      clearInterval(iv)
      document.removeEventListener('visibilitychange', onWake)
      window.removeEventListener('focus', onWake)
    }
  }, [authenticated, poll])

  // Unread count in the browser tab title
  useEffect(() => {
    if (baseTitleRef.current === null) baseTitleRef.current = document.title
    const base = baseTitleRef.current
    document.title = authenticated && unseen > 0 ? `(${unseen}) ${base}` : base
  }, [authenticated, unseen])

  // An empty inbox has no list to show the "new enquiries" notice above, so just load them.
  useEffect(() => {
    if (unseen > 0 && loaded && !loading && enquiries.length === 0 && view !== 'trash') void loadFresh()
  }, [unseen, loaded, loading, enquiries.length, view, loadFresh])

  useEffect(() => {
    return () => {
      if (baseTitleRef.current !== null) document.title = baseTitleRef.current
    }
  }, [])

  // Infinite scroll
  useEffect(() => {
    const el = sentinelRef.current
    if (!el || !nextCursor) return
    const io = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) void loadMoreRef.current()
    }, { rootMargin: '480px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [nextCursor, enquiries.length])

  const selected = useMemo(
    () => enquiries.find((e) => e.id === selectedId) ?? enquiries[0] ?? null,
    [enquiries, selectedId],
  )

  // Reset the editor only when the server's values change, so a background refresh never wipes typing.
  const selId = selected?.id
  const selStatus = selected?.status
  const selNotes = selected?.notes
  useEffect(() => {
    if (!selId) return
    setEditStatus(selStatus ?? 'new')
    setEditNotes(selNotes ?? '')
    setConfirmPurge(false)
  }, [selId, selStatus, selNotes])

  // Each newly opened enquiry starts at the top of the detail panel
  useEffect(() => {
    if (detailRef.current) detailRef.current.scrollTop = 0
  }, [selId])

  // Mobile detail sheet: lock page scroll behind it
  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileOpen])

  // Mobile detail sheet: swipe down to close. Only starts when the sheet is scrolled to the
  // top (or on the Back bar), so swiping further down the page still scrolls normally.
  useEffect(() => {
    const sheet = detailRef.current
    if (!mobileOpen || !sheet) return
    let startX = 0
    let startY = 0
    let startTime = 0
    let offset = 0
    let armed = false
    let dragging = false

    const reset = () => {
      armed = false
      dragging = false
      offset = 0
      sheet.style.transition = ''
      sheet.style.transform = ''
    }
    const onStart = (e: TouchEvent) => {
      reset()
      if (e.touches.length !== 1 || !isCompactLayout()) return
      const t = e.target as HTMLElement
      const onBar = !!t.closest('.adm-sheet-bar')
      const inScrolledField = t.tagName === 'TEXTAREA' && t.scrollTop > 0
      armed = onBar || (sheet.scrollTop <= 0 && !inScrolledField)
      startX = e.touches[0].clientX
      startY = e.touches[0].clientY
      startTime = e.timeStamp
    }
    const onMove = (e: TouchEvent) => {
      if (!armed) return
      if (e.touches.length !== 1) return reset()
      const dx = e.touches[0].clientX - startX
      const dy = e.touches[0].clientY - startY
      if (!dragging) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
        // Sideways or upward gesture: leave it to the browser
        if (dy <= Math.abs(dx)) return reset()
        dragging = true
        sheet.style.transition = 'none'
      }
      if (e.cancelable) e.preventDefault()
      offset = Math.max(0, dy)
      sheet.style.transform = `translateY(${offset}px)`
    }
    const onEnd = (e: TouchEvent) => {
      const flick = offset > 40 && offset / Math.max(1, e.timeStamp - startTime) > 0.5
      const close = dragging && (offset > 120 || flick)
      reset()
      if (close) setMobileOpen(false)
    }

    sheet.addEventListener('touchstart', onStart, { passive: true })
    sheet.addEventListener('touchmove', onMove, { passive: false })
    sheet.addEventListener('touchend', onEnd)
    sheet.addEventListener('touchcancel', reset)
    return () => {
      sheet.removeEventListener('touchstart', onStart)
      sheet.removeEventListener('touchmove', onMove)
      sheet.removeEventListener('touchend', onEnd)
      sheet.removeEventListener('touchcancel', reset)
      reset()
    }
  }, [mobileOpen, selId])

  // Keyboard: "/" focuses search, Escape closes the sheet or clears the selection
  useEffect(() => {
    if (!authenticated) return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)
      if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        searchRef.current?.focus()
      } else if (e.key === 'Escape') {
        if (mobileOpen) setMobileOpen(false)
        else if (!typing && checked.size) setChecked(new Set())
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [authenticated, mobileOpen, checked.size])

  const businessOptions = useMemo(() => {
    const set = new Set<string>(CATEGORIES.map((c) => c.label))
    businessTypes.forEach((b) => set.add(b))
    if (bizFilter !== 'all') set.add(bizFilter)
    return Array.from(set)
  }, [businessTypes, bizFilter])

  const viewCounts: StatusCounts = inTrash ? { ...counts.all, all: counts.trash } : counts[view as InboxView]
  const hasFilters = qInput !== '' || statusFilter !== 'all' || bizFilter !== 'all'
  const dirty = selected ? editStatus !== selected.status || editNotes !== (selected.notes ?? '') : false
  const checkedList = enquiries.filter((e) => checked.has(e.id))
  const allChecked = enquiries.length > 0 && checkedList.length === enquiries.length
  const selectAllState: boolean | 'mixed' = allChecked ? true : checked.size ? 'mixed' : false

  const clearFilters = () => {
    setQInput('')
    setQ('')
    setStatusFilter('all')
    setBizFilter('all')
  }

  const changeView = (v: EnquiryView) => {
    setView(v)
    setBizFilter('all')
    setStatusFilter('all')
    setSelectedId(null)
    setMobileOpen(false)
  }

  const openItem = (id: string) => {
    setSelectedId(id)
    if (isCompactLayout()) setMobileOpen(true)
  }

  const toggleChecked = (index: number, range: boolean) => {
    const id = enquiries[index]?.id
    if (!id) return
    setChecked((prev) => {
      const next = new Set(prev)
      const on = !prev.has(id)
      const anchor = lastPickRef.current
      if (range && anchor !== null && anchor !== index) {
        const [a, b] = anchor < index ? [anchor, index] : [index, anchor]
        for (let i = a; i <= b; i++) {
          const rid = enquiries[i]?.id
          if (rid) on ? next.add(rid) : next.delete(rid)
        }
      } else {
        on ? next.add(id) : next.delete(id)
      }
      return next
    })
    lastPickRef.current = index
    setBulkConfirmPurge(false)
  }

  const toggleAll = () => {
    setChecked(allChecked ? new Set() : new Set(enquiries.map((e) => e.id)))
    setBulkConfirmPurge(false)
  }

  /** Drops enquiries from the loaded list and moves the selection to a neighbour. */
  const removeLocal = (ids: string[]) => {
    const gone = new Set(ids)
    if (selected && gone.has(selected.id)) {
      const idx = enquiries.findIndex((e) => e.id === selected.id)
      const next =
        enquiries.slice(idx + 1).find((e) => !gone.has(e.id)) ??
        enquiries.slice(0, Math.max(0, idx)).reverse().find((e) => !gone.has(e.id))
      setSelectedId(next?.id ?? null)
      setMobileOpen(false)
    }
    const remaining = enquiries.filter((e) => !gone.has(e.id))
    setTotal((t) => Math.max(0, t - (enquiries.length - remaining.length)))
    setEnquiries(remaining)
    setChecked((prev) => {
      const next = new Set(prev)
      ids.forEach((id) => next.delete(id))
      return next
    })
  }

  const runBulk = async (action: BulkAction, ids: string[], status?: EnquiryStatus): Promise<number | null> => {
    setBulkBusy(true)
    try {
      const res = await fetch('/api/admin/enquiries/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ids, status }),
      })
      if (res.status === 401) {
        handleUnauthorized()
        return null
      }
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        toast.error(data?.error || 'That action could not be completed.')
        return null
      }
      return Number(data?.affected) || 0
    } catch {
      toast.error('Network error. Please try again.')
      return null
    } finally {
      setBulkBusy(false)
    }
  }

  const undoTrash = async (ids: string[]) => {
    const n = await runBulk('restore', ids)
    if (n === null) return
    toast.success(`Restored ${plural(n, 'enquiry', 'enquiries')}.`)
    void loadFresh()
  }

  const trashWithUndo = async (ids: string[]) => {
    const n = await runBulk('trash', ids)
    if (n === null) return
    removeLocal(ids)
    refreshCounts()
    toast(
      (t) => (
        <span className="adm-toast">
          Moved {plural(n, 'enquiry', 'enquiries')} to trash
          <button
            type="button"
            onClick={() => {
              toast.dismiss(t.id)
              void undoTrash(ids)
            }}
          >
            Undo
          </button>
        </span>
      ),
      { duration: 7000, icon: <Trash2 size={16} aria-hidden="true" /> },
    )
  }

  const restore = async (ids: string[]) => {
    const n = await runBulk('restore', ids)
    if (n === null) return
    removeLocal(ids)
    refreshCounts()
    toast.success(`Restored ${plural(n, 'enquiry', 'enquiries')}.`)
  }

  const purge = async (ids: string[]) => {
    const n = await runBulk('purge', ids)
    if (n === null) return
    removeLocal(ids)
    refreshCounts()
    setBulkConfirmPurge(false)
    setConfirmPurge(false)
    toast.success(`Deleted ${plural(n, 'enquiry', 'enquiries')} for good.`)
  }

  const bulkSetStatus = async (status: EnquiryStatus) => {
    const ids = Array.from(checked)
    const n = await runBulk('status', ids, status)
    if (n === null) return
    const now = new Date().toISOString()
    const set = new Set(ids)
    setEnquiries((prev) => prev.map((e) => (set.has(e.id) && e.status !== status ? { ...e, status, updatedAt: now } : e)))
    setChecked(new Set())
    refreshCounts()
    toast.success(`Marked ${plural(ids.length, 'enquiry', 'enquiries')} as ${STATUS_LABELS[status]}.`)
  }

  const exportSelected = () => {
    if (!checkedList.length) return
    downloadBlob(new Blob([enquiriesToCsv(checkedList)], { type: 'text/csv;charset=utf-8' }), csvFilename('selected'))
    toast.success(`Exported ${plural(checkedList.length, 'enquiry', 'enquiries')}.`)
  }

  const exportFiltered = async () => {
    if (exporting) return
    setExporting(true)
    try {
      const res = await fetch(`/api/admin/enquiries/export?${filterQuery}`, { cache: 'no-store' })
      if (res.status === 401) return handleUnauthorized()
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        toast.error(data?.error || 'Export failed.')
        return
      }
      const rows = Number(res.headers.get('X-Row-Count')) || 0
      downloadBlob(await res.blob(), csvFilename(view))
      toast.success(`Exported ${plural(rows, 'enquiry', 'enquiries')}.`)
    } catch {
      toast.error('Network error while exporting.')
    } finally {
      setExporting(false)
    }
  }

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    if (signingIn) return
    setAuthError(null)
    if (!password) {
      setAuthError('Please enter the admin password.')
      return
    }
    setSigningIn(true)
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json().catch(() => null)
      if (res.ok && data?.authenticated) {
        setPassword('')
        setAuthenticated(true)
      } else {
        setAuthError(data?.error || 'Incorrect admin password.')
      }
    } catch {
      setAuthError('Unable to reach authentication service.')
    } finally {
      setSigningIn(false)
    }
  }

  const handleSignOut = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' }).catch(() => {})
    setAuthenticated(false)
    setEnquiries([])
    setSelectedId(null)
    setLoaded(false)
  }

  const handleSave = async () => {
    if (!selected || saving || !dirty) return
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(selected.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: editStatus, notes: editNotes }),
      })
      if (res.status === 401) return handleUnauthorized()
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.enquiry) {
        toast.error(data?.error || 'Could not update enquiry.')
        return
      }
      const updated = data.enquiry as Enquiry
      setEnquiries((prev) => prev.map((e) => (e.id === updated.id ? updated : e)))
      refreshCounts()
      toast.success('Changes saved.')
    } catch {
      toast.error('Network error while saving.')
    } finally {
      setSaving(false)
    }
  }

  const handleItemTrash = async () => {
    if (!selected || busyItem) return
    setBusyItem(true)
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(selected.id)}`, { method: 'DELETE' })
      if (res.status === 401) return handleUnauthorized()
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        toast.error(data?.error || 'Could not move the enquiry to trash.')
        return
      }
      const id = selected.id
      removeLocal([id])
      refreshCounts()
      toast(
        (t) => (
          <span className="adm-toast">
            Moved to trash
            <button
              type="button"
              onClick={() => {
                toast.dismiss(t.id)
                void undoTrash([id])
              }}
            >
              Undo
            </button>
          </span>
        ),
        { duration: 7000, icon: <Trash2 size={16} aria-hidden="true" /> },
      )
    } catch {
      toast.error('Network error. Please try again.')
    } finally {
      setBusyItem(false)
    }
  }

  const navItems: { value: EnquiryView; label: string; short: string; icon: LucideIcon; total: number; fresh: number }[] = [
    ...VIEWS.map((v) => ({ ...v, total: counts[v.value].all, fresh: counts[v.value].new })),
    { value: 'trash', label: 'Trash', short: 'Trash', icon: Trash2, total: counts.trash, fresh: 0 },
  ]

  const showFullContact = view === 'contact' || inTrash
  const purgeDate = (e: Enquiry) =>
    e.deletedAt ? formatDate(new Date(e.deletedAt).getTime() + TRASH_RETENTION_DAYS * DAY_MS) : ''

  return (
    <div className={`adm-shell${authenticated ? ' is-auth' : ''}`}>
      {!authenticated && (
        <div className="adm-bg" aria-hidden="true">
          <div className="adm-bg-grid" />
        </div>
      )}

      {checking ? (
        <div className="adm-login-stage" aria-label="Earth Power Admin Panel">
          <div className="adm-login-box adm-login-box--loading">
            <div className="adm-brand-lockup">
              <img
                src="/brand/earthpower-mark.png"
                alt="Earth Power"
                className="adm-brand-mark"
                width={38}
                height={38}
              />
              <div className="adm-login-brand">EARTH <b>POWER</b></div>
              <p className="adm-login-sub">Admin Console</p>
            </div>
            <p className="adm-loading-msg">Verifying session…</p>
          </div>
        </div>
      ) : !authenticated ? (
        <div className="adm-login-stage">
          <section className="adm-login-box" aria-labelledby="adm-login-heading">
            <header className="adm-brand-lockup">
              <img
                src="/brand/earthpower-mark.png"
                alt="Earth Power"
                className="adm-brand-mark"
                width={38}
                height={38}
              />
              <h1 id="adm-login-heading" className="adm-login-brand">
                EARTH <b>POWER</b>
              </h1>
              <p className="adm-login-sub">Admin Console</p>
            </header>

            <form className="adm-login-form" onSubmit={handleSignIn} noValidate>
              <label className="sr" htmlFor="adm-pw">Admin password</label>
              <div className="adm-pw-wrap">
                <span className="adm-lock-ico" aria-hidden="true">
                  <Lock size={16} strokeWidth={1.85} />
                </span>
                <input
                  id="adm-pw"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={signingIn}
                  aria-invalid={authError ? 'true' : 'false'}
                />
                <button
                  type="button"
                  className="adm-eye-btn"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  aria-pressed={showPw}
                  onClick={() => setShowPw((s) => !s)}
                >
                  {showPw ? <Eye size={16} strokeWidth={1.85} aria-hidden="true" /> : <EyeOff size={16} strokeWidth={1.85} aria-hidden="true" />}
                </button>
              </div>

              {authError && <div className="adm-login-err" role="alert">{authError}</div>}

              <button type="submit" className="adm-signin-btn" disabled={signingIn}>
                <span>{signingIn ? 'Signing in…' : 'Sign In'}</span>
                {!signingIn && <ArrowRight size={17} strokeWidth={2.2} className="adm-signin-arrow" aria-hidden="true" />}
              </button>
            </form>

            {!configured && (
              <p className="adm-login-note">
                Admin authentication requires <code>ADMIN_PASSWORD</code> in your environment configuration.
              </p>
            )}
          </section>
        </div>
      ) : (
        <div className="adm-app">
          <aside className="adm-side" aria-label="Admin navigation">
            <div className="adm-side-brand">
              <img src="/brand/earthpower-mark.png" alt="" width={30} height={30} />
              <div>
                <b>EARTH <i>POWER</i></b>
                <small>Admin Console</small>
              </div>
            </div>

            <nav className="adm-nav" aria-label="Enquiry views">
              <span className="adm-nav-label">Enquiries</span>
              {navItems.map((v) => {
                const Icon = v.icon
                const on = view === v.value
                return (
                  <button
                    key={v.value}
                    type="button"
                    aria-current={on ? 'page' : undefined}
                    className={`adm-nav-item${v.value === 'trash' ? ' adm-nav-item--trash' : ''}${on ? ' on' : ''}`}
                    onClick={() => changeView(v.value)}
                    title={v.fresh ? `${v.fresh} new` : undefined}
                  >
                    <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                    <span className="adm-nl">{v.label}</span>
                    <span className="adm-ns">{v.short}</span>
                    {v.fresh > 0 && <i className="adm-nav-dot" aria-label={`${v.fresh} new`} />}
                    <em>{v.total}</em>
                  </button>
                )
              })}
            </nav>

            <div className="adm-side-foot">
              <div className="adm-store" title={lastSync ? `Last synced ${formatDate(lastSync)}` : undefined}>
                <i className="adm-live" aria-hidden="true" />
                <span>Live updates</span>
                <small>{lastSync ? timeAgo(lastSync) : '…'}</small>
              </div>
              <button type="button" className="adm-signout" onClick={() => void handleSignOut()} aria-label="Sign out">
                <LogOut size={16} aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          </aside>

          {/* Phones: views move to a bottom tab bar within thumb reach */}
          <nav className="adm-tabbar" aria-label="Enquiry views">
            {navItems.map((v) => {
              const Icon = v.icon
              const on = view === v.value
              return (
                <button
                  key={v.value}
                  type="button"
                  aria-current={on ? 'page' : undefined}
                  className={`adm-tab${v.value === 'trash' ? ' adm-tab--trash' : ''}${on ? ' on' : ''}`}
                  onClick={() => {
                    changeView(v.value)
                    window.scrollTo({ top: 0 })
                  }}
                >
                  <span className="adm-tab-ico">
                    <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
                    {v.fresh > 0 && <i aria-label={`${v.fresh} new`}>{v.fresh > 99 ? '99+' : v.fresh}</i>}
                  </span>
                  <span>{v.short}</span>
                </button>
              )
            })}
          </nav>

          <div className="adm-main">
            <header className="adm-head">
              <div>
                <h1>{VIEW_TITLES[view]}</h1>
                <p>
                  {inTrash
                    ? `${plural(counts.trash, 'enquiry', 'enquiries')} · deleted for good after ${TRASH_RETENTION_DAYS} days`
                    : `${viewCounts.all} total · ${viewCounts.new} awaiting first response`}
                </p>
              </div>
              <div className="adm-head-acts">
                <button
                  type="button"
                  className="adm-btn adm-btn--ghost"
                  onClick={() => void exportFiltered()}
                  disabled={exporting || total === 0}
                  title={hasFilters ? 'Export every enquiry matching the current filters' : 'Export every enquiry in this view'}
                  aria-label="Export CSV"
                >
                  <Download size={15} aria-hidden="true" />
                  <span className="adm-hide-sm">{exporting ? 'Exporting…' : 'Export CSV'}</span>
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn--ghost"
                  onClick={() => void loadFresh()}
                  disabled={loading}
                  aria-label="Refresh"
                >
                  <RefreshCw size={15} className={loading ? 'adm-spin' : ''} aria-hidden="true" />
                  <span className="adm-hide-sm">{loading ? 'Refreshing' : 'Refresh'}</span>
                </button>
              </div>
            </header>

            {!inTrash && (
              <div className="adm-stats">
                {STAT_CARDS.map(([key, label]) => {
                  const on = statusFilter === key
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`adm-stat st-${key}${on ? ' on' : ''}`}
                      aria-pressed={on}
                      onClick={() => setStatusFilter(on && key !== 'all' ? 'all' : key)}
                    >
                      <small>{label}</small>
                      <b>{viewCounts[key]}</b>
                      <span className="adm-stat-bar" aria-hidden="true">
                        <i style={{ width: `${viewCounts.all ? (viewCounts[key] / viewCounts.all) * 100 : 0}%` }} />
                      </span>
                    </button>
                  )
                })}
              </div>
            )}

            <div className="adm-toolbar">
              <div className="adm-search">
                <Search size={16} aria-hidden="true" />
                <label className="sr" htmlFor="adm-q">Search enquiries</label>
                <input
                  ref={searchRef}
                  id="adm-q"
                  type="search"
                  placeholder="Search name, business, email, phone, city, message…"
                  value={qInput}
                  onChange={(e) => setQInput(e.target.value)}
                />
                {!qInput && <kbd className="adm-kbd" aria-hidden="true">/</kbd>}
              </div>
              <div className="adm-filter">
                <label className="sr" htmlFor="adm-status">Filter by status</label>
                <select id="adm-status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | EnquiryStatus)}>
                  <option value="all">All statuses</option>
                  {ENQUIRY_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div className="adm-filter">
                <label className="sr" htmlFor="adm-biz">Filter by business type</label>
                <select id="adm-biz" value={bizFilter} onChange={(e) => setBizFilter(e.target.value)}>
                  <option value="all">All business types</option>
                  {businessOptions.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              {hasFilters && (
                <button type="button" className="adm-btn adm-btn--ghost" onClick={clearFilters}>
                  <X size={14} aria-hidden="true" /> Clear
                </button>
              )}
            </div>

            {inTrash && (
              <p className="adm-trash-banner">
                <Trash2 size={15} aria-hidden="true" />
                Enquiries stay in the trash for {TRASH_RETENTION_DAYS} days, then they are deleted for good. Restore one to move it back to its inbox.
              </p>
            )}

            {!loaded ? (
              <div className="adm-skel-list" aria-busy="true" aria-label="Loading enquiries">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="adm-skel">
                    <span className="adm-skel-av" />
                    <span className="adm-skel-lines"><i /><i /><i /></span>
                  </div>
                ))}
              </div>
            ) : enquiries.length === 0 ? (
              <div className="adm-empty">
                <span className="adm-empty-ico">
                  {inTrash ? <Trash2 size={26} strokeWidth={1.6} aria-hidden="true" /> : <Inbox size={26} strokeWidth={1.6} aria-hidden="true" />}
                </span>
                <h3>{hasFilters ? 'No matching enquiries' : inTrash ? 'Trash is empty' : 'Nothing here yet'}</h3>
                <p>
                  {hasFilters
                    ? 'Try a different search term or clear your filters.'
                    : inTrash
                      ? 'Enquiries you delete stay here for 30 days, so you can restore them.'
                      : view === 'dealer'
                        ? 'Submissions from the Become a Dealer form will appear here automatically.'
                        : 'Submissions from the Contact and Dealer pages will appear here automatically.'}
                </p>
                {hasFilters && (
                  <button type="button" className="adm-btn adm-btn--ghost" onClick={clearFilters}>
                    <X size={14} aria-hidden="true" /> Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="adm-grid">
                <div className="adm-list-col">
                  <div className={`adm-listbar${checked.size ? ' is-bulk' : ''}`} role="toolbar" aria-label="List actions">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={selectAllState}
                      className="adm-selall"
                      onClick={toggleAll}
                      title={allChecked ? 'Clear selection' : `Select all ${enquiries.length} loaded`}
                    >
                      <CheckMark state={selectAllState} />
                      <span className="sr">Select all loaded enquiries</span>
                    </button>

                    {checked.size === 0 ? (
                      <p className="adm-list-count">
                        Showing {enquiries.length} of {total}
                        {loading && <RefreshCw size={12} className="adm-spin" aria-hidden="true" />}
                      </p>
                    ) : (
                      <div className="adm-bulk">
                        <b>{checked.size} selected</b>
                        {inTrash ? (
                          <div className="adm-bulk-acts">
                            <button type="button" className="adm-chip-btn" disabled={bulkBusy} onClick={() => void restore(Array.from(checked))}>
                              <RotateCcw size={14} aria-hidden="true" /> Restore
                            </button>
                            {!bulkConfirmPurge ? (
                              <button type="button" className="adm-chip-btn danger" disabled={bulkBusy} onClick={() => setBulkConfirmPurge(true)}>
                                <Trash2 size={14} aria-hidden="true" /> Delete forever
                              </button>
                            ) : (
                              <button type="button" className="adm-chip-btn danger-solid" disabled={bulkBusy} onClick={() => void purge(Array.from(checked))}>
                                Confirm delete
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="adm-bulk-acts">
                            <label className="sr" htmlFor="adm-bulk-status">Set status for selected</label>
                            <select
                              id="adm-bulk-status"
                              className="adm-chip-select"
                              value=""
                              disabled={bulkBusy}
                              onChange={(e) => {
                                if (e.target.value) void bulkSetStatus(e.target.value as EnquiryStatus)
                              }}
                            >
                              <option value="">Status…</option>
                              {ENQUIRY_STATUSES.map((s) => (
                                <option key={s.value} value={s.value}>{s.label}</option>
                              ))}
                            </select>
                            <button type="button" className="adm-chip-btn" disabled={bulkBusy} onClick={exportSelected}>
                              <Download size={14} aria-hidden="true" /> Export
                            </button>
                            <button type="button" className="adm-chip-btn danger" disabled={bulkBusy} onClick={() => void trashWithUndo(Array.from(checked))}>
                              <Trash2 size={14} aria-hidden="true" /> Trash
                            </button>
                          </div>
                        )}
                        <button
                          type="button"
                          className="adm-icon-btn"
                          aria-label="Clear selection"
                          onClick={() => {
                            setChecked(new Set())
                            setBulkConfirmPurge(false)
                          }}
                        >
                          <X size={15} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>

                  {unseen > 0 && !inTrash && (
                    <button type="button" className="adm-new-pill" onClick={() => void loadFresh()}>
                      <ArrowUp size={14} aria-hidden="true" />
                      {plural(unseen, 'new enquiry', 'new enquiries')} · Show
                    </button>
                  )}

                  <div className={`adm-list${checked.size ? ' selecting' : ''}`} role="list" aria-label="Enquiries">
                    {enquiries.map((item, index) => {
                      const place = [item.city, item.state].filter(Boolean).join(', ')
                      const isChecked = checked.has(item.id)
                      const isOpen = selected?.id === item.id
                      return (
                        <div
                          key={item.id}
                          role="listitem"
                          className={`adm-item st-${item.status}${isOpen ? ' on' : ''}${isChecked ? ' checked' : ''}`}
                        >
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={isChecked}
                            aria-label={`Select ${item.name}`}
                            className="adm-pick"
                            onClick={(e) => toggleChecked(index, e.shiftKey)}
                          >
                            <span className="adm-avatar">{initials(item.name)}</span>
                            <CheckMark state={isChecked} />
                          </button>
                          <button
                            type="button"
                            className="adm-item-main"
                            aria-current={isOpen ? 'true' : undefined}
                            onClick={() => openItem(item.id)}
                          >
                            <span className="adm-item-head">
                              <b>{item.name}</b>
                              <time dateTime={inTrash && item.deletedAt ? item.deletedAt : item.createdAt} title={formatDate(item.createdAt)}>
                                {inTrash && item.deletedAt ? `Deleted ${timeAgo(item.deletedAt)}` : timeAgo(item.createdAt)}
                              </time>
                            </span>
                            {view === 'contact' ? (
                              <span className="adm-item-contact">
                                <span><Phone size={13} aria-hidden="true" />{item.phone}</span>
                                <span><Mail size={13} aria-hidden="true" />{item.email}</span>
                                <span><MapPin size={13} aria-hidden="true" />{place || 'Location not given'}</span>
                                <span><Package size={13} aria-hidden="true" />{item.businessType}{item.model ? ` · ${item.model}` : ''}</span>
                              </span>
                            ) : (
                              <span className="adm-item-sub">
                                {item.businessName ? `${item.businessName} · ` : ''}
                                {item.businessType}
                                {place ? ` · ${place}` : ''}
                              </span>
                            )}
                            <span className={`adm-item-msg${view === 'contact' ? ' adm-item-msg--1' : ''}`}>{item.message}</span>
                            <span className="adm-item-tags">
                              <span className={`adm-badge s-${item.status}`}>{STATUS_LABELS[item.status]}</span>
                              {view === 'all' || inTrash ? <span className="adm-tag">{isDealerEnquiry(item) ? 'Dealer' : 'Contact'}</span> : null}
                              {item.model && view !== 'contact' && <span className="adm-tag">{item.model}</span>}
                              {item.productCategories?.slice(0, 2).map((c) => (
                                <span key={c} className="adm-tag">{c}</span>
                              ))}
                              {(item.productCategories?.length ?? 0) > 2 && (
                                <span className="adm-tag">+{(item.productCategories?.length ?? 0) - 2}</span>
                              )}
                            </span>
                          </button>
                        </div>
                      )
                    })}
                  </div>

                  {nextCursor && (
                    <div ref={sentinelRef} className="adm-more">
                      <button type="button" className="adm-btn adm-btn--ghost" onClick={() => void loadMore()} disabled={loadingMore}>
                        {loadingMore ? <RefreshCw size={14} className="adm-spin" aria-hidden="true" /> : null}
                        {loadingMore ? 'Loading…' : `Load more (${total - enquiries.length} left)`}
                      </button>
                    </div>
                  )}
                  {!nextCursor && enquiries.length > PAGE_SIZE && (
                    <p className="adm-end">You’ve reached the end · {plural(total, 'enquiry', 'enquiries')}</p>
                  )}
                </div>

                {selected && (
                  <aside ref={detailRef} className={`adm-detail${mobileOpen ? ' open' : ''}`} aria-label="Enquiry details">
                    <div className="adm-sheet-bar">
                      <button type="button" className="adm-back" onClick={() => setMobileOpen(false)}>
                        <ArrowLeft size={18} aria-hidden="true" /> Back
                      </button>
                      <b>{selected.name}</b>
                    </div>

                    <div className="adm-detail-top">
                      <span className="adm-avatar adm-avatar--lg" aria-hidden="true">{initials(selected.name)}</span>
                      <div>
                        <h2>{selected.name}</h2>
                        <p>
                          {isDealerEnquiry(selected)
                            ? `Dealer application${selected.businessName ? ` · ${selected.businessName}` : ''}`
                            : 'Customer enquiry'}
                        </p>
                      </div>
                      <span className={`adm-badge s-${selected.status}`}>{STATUS_LABELS[selected.status]}</span>
                    </div>

                    {inTrash && selected.deletedAt && (
                      <div className="adm-trash-note" role="note">
                        <Trash2 size={15} aria-hidden="true" />
                        <span>
                          In trash since {formatDate(selected.deletedAt)}. It will be deleted for good on {purgeDate(selected)}.
                        </span>
                      </div>
                    )}

                    <div className="adm-quick">
                      <a className="adm-btn adm-btn--solid" href={`tel:${selected.phone}`}>
                        <Phone size={15} aria-hidden="true" /> Call
                      </a>
                      <a className="adm-btn adm-btn--ghost" href={`mailto:${selected.email}`}>
                        <Mail size={15} aria-hidden="true" /> Email
                      </a>
                      <a className="adm-btn adm-btn--ghost" href={whatsappLink(selected.phone)} target="_blank" rel="noopener noreferrer">
                        <MessageCircle size={15} aria-hidden="true" /> WhatsApp
                      </a>
                    </div>

                    {isDealerEnquiry(selected) ? (
                      <dl className="adm-info">
                        <div className="wide"><dt>Business name</dt><dd>{selected.businessName || 'Not specified'}</dd></div>
                        <div><dt>Contact person</dt><dd>{selected.name}</dd></div>
                        <div><dt>Business type</dt><dd>{selected.businessType}</dd></div>
                        <div><dt>Phone</dt><dd><a href={`tel:${selected.phone}`}>{selected.phone}</a></dd></div>
                        <div><dt>Email</dt><dd><a className="adm-ellip" href={`mailto:${selected.email}`} title={selected.email}>{selected.email}</a></dd></div>
                        <div className="wide"><dt>Territory</dt><dd>{[selected.city, selected.state].filter(Boolean).join(', ') || 'Not specified'}</dd></div>
                        <div className="wide">
                          <dt>Interested in</dt>
                          <dd>
                            {selected.productCategories?.length ? (
                              <span className="adm-chips">
                                {selected.productCategories.map((c) => <span key={c} className="adm-tag">{c}</span>)}
                              </span>
                            ) : 'Not specified'}
                          </dd>
                        </div>
                        <div><dt>Applied</dt><dd>{formatDate(selected.createdAt)}</dd></div>
                        <div><dt>Last updated</dt><dd>{formatDate(selected.updatedAt)}</dd></div>
                      </dl>
                    ) : showFullContact ? (
                      <dl className="adm-info">
                        <div className="wide"><dt>Full name</dt><dd>{selected.name}</dd></div>
                        <div><dt>Phone</dt><dd><a href={`tel:${selected.phone}`}>{selected.phone}</a></dd></div>
                        <div><dt>Email</dt><dd><a className="adm-ellip" href={`mailto:${selected.email}`} title={selected.email}>{selected.email}</a></dd></div>
                        <div><dt>City</dt><dd>{selected.city || 'Not specified'}</dd></div>
                        <div><dt>State</dt><dd>{selected.state || 'Not specified'}</dd></div>
                        <div><dt>Product interest</dt><dd>{selected.businessType}</dd></div>
                        <div><dt>Model</dt><dd>{selected.model || 'Not specified'}</dd></div>
                        <div className="wide"><dt>Enquiry ID</dt><dd className="adm-mono">{selected.id}</dd></div>
                        <div><dt>Received</dt><dd>{formatDate(selected.createdAt)}</dd></div>
                        <div><dt>Last updated</dt><dd>{formatDate(selected.updatedAt)}</dd></div>
                      </dl>
                    ) : (
                      <dl className="adm-info">
                        <div className="wide"><dt>Product interest</dt><dd>{selected.businessType}{selected.model ? ` · ${selected.model}` : ''}</dd></div>
                        <div><dt>Phone</dt><dd><a href={`tel:${selected.phone}`}>{selected.phone}</a></dd></div>
                        <div><dt>Email</dt><dd><a className="adm-ellip" href={`mailto:${selected.email}`} title={selected.email}>{selected.email}</a></dd></div>
                        <div className="wide"><dt>Location</dt><dd>{[selected.city, selected.state].filter(Boolean).join(', ') || 'Not specified'}</dd></div>
                        <div><dt>Received</dt><dd>{formatDate(selected.createdAt)}</dd></div>
                        <div><dt>Last updated</dt><dd>{formatDate(selected.updatedAt)}</dd></div>
                      </dl>
                    )}

                    <section>
                      <h3 className="adm-sec">{isDealerEnquiry(selected) ? 'Dealer pitch' : 'Customer message'}</h3>
                      <div className="adm-msg-box">{selected.message}</div>
                    </section>

                    {inTrash ? (
                      <section className="adm-manage">
                        {selected.notes && (
                          <>
                            <h3 className="adm-sec">Internal notes</h3>
                            <div className="adm-msg-box adm-msg-box--notes">{selected.notes}</div>
                          </>
                        )}
                        <div className="adm-manage-acts">
                          <button type="button" className="adm-btn adm-btn--solid" disabled={bulkBusy} onClick={() => void restore([selected.id])}>
                            <RotateCcw size={15} aria-hidden="true" /> Restore
                          </button>
                          {!confirmPurge ? (
                            <button type="button" className="adm-btn adm-btn--danger" onClick={() => setConfirmPurge(true)}>
                              <Trash2 size={15} aria-hidden="true" /> Delete forever
                            </button>
                          ) : (
                            <div className="adm-confirm" role="alert">
                              <span>This can’t be undone.</span>
                              <button type="button" className="adm-btn adm-btn--danger-solid" onClick={() => void purge([selected.id])} disabled={bulkBusy}>
                                {bulkBusy ? 'Deleting…' : 'Delete forever'}
                              </button>
                              <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setConfirmPurge(false)}>
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      </section>
                    ) : (
                      <section className="adm-manage">
                        <h3 className="adm-sec">Manage</h3>
                        <div role="radiogroup" aria-label="Status" className="adm-seg">
                          {ENQUIRY_STATUSES.map((s) => (
                            <button
                              key={s.value}
                              type="button"
                              role="radio"
                              aria-checked={editStatus === s.value}
                              className={`seg-${s.value}${editStatus === s.value ? ' on' : ''}`}
                              onClick={() => setEditStatus(s.value)}
                            >
                              {s.label}
                            </button>
                          ))}
                        </div>

                        <label htmlFor="adm-edit-notes">Internal notes</label>
                        <textarea
                          id="adm-edit-notes"
                          placeholder="Add follow-up notes, call outcomes, quotes…"
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                              e.preventDefault()
                              void handleSave()
                            }
                          }}
                        />

                        <div className="adm-manage-acts">
                          <div className="adm-save">
                            <button type="button" className="adm-btn adm-btn--solid" onClick={() => void handleSave()} disabled={saving || !dirty}>
                              <Check size={15} aria-hidden="true" />
                              {saving ? 'Saving…' : dirty ? 'Save changes' : 'Saved'}
                            </button>
                            {dirty && (
                              <button
                                type="button"
                                className="adm-link-btn"
                                onClick={() => {
                                  setEditStatus(selected.status)
                                  setEditNotes(selected.notes ?? '')
                                }}
                              >
                                Discard
                              </button>
                            )}
                          </div>
                          <button type="button" className="adm-btn adm-btn--danger" onClick={() => void handleItemTrash()} disabled={busyItem}>
                            <Trash2 size={15} aria-hidden="true" /> Move to trash
                          </button>
                        </div>
                      </section>
                    )}
                  </aside>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
