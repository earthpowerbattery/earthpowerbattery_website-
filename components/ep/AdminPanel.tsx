'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Eye, EyeOff, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import { CATEGORIES } from '@/data/products'
import { ENQUIRY_STATUSES, isDealerEnquiry, type Enquiry, type EnquiryStatus } from '@/lib/enquiry-types'

type View = 'all' | 'contact' | 'dealer'

const VIEWS: { value: View; label: string }[] = [
  { value: 'all', label: 'All Enquiries' },
  { value: 'contact', label: 'Contact Us' },
  { value: 'dealer', label: 'Dealer Enquiries' },
]

const inView = (e: Enquiry, v: View) => v === 'all' || (v === 'dealer') === isDealerEnquiry(e)

interface Counts {
  all: number
  new: number
  in_progress: number
  resolved: number
  archived: number
}

const EMPTY_COUNTS: Counts = { all: 0, new: 0, in_progress: 0, resolved: 0, archived: 0 }

const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: 'New',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  archived: 'Archived',
}

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso))
  } catch {
    return iso
  }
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

  // Dashboard state
  const [loading, setLoading] = useState(false)
  const [enquiries, setEnquiries] = useState<Enquiry[]>([])
  const [storageMode, setStorageMode] = useState<'local' | 'postgres'>('local')
  const [view, setView] = useState<View>('all')
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all')
  const [bizFilter, setBizFilter] = useState('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  // Detail edit state
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('new')
  const [editNotes, setEditNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const loadEnquiries = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/enquiries', { cache: 'no-store' })
      if (res.status === 401) {
        setAuthenticated(false)
        return
      }
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        toast.error(data?.error || 'Could not load enquiries.')
        return
      }
      const list = Array.isArray(data?.enquiries) ? (data.enquiries as Enquiry[]) : []
      setEnquiries(list)
      setStorageMode(data?.storageMode === 'postgres' ? 'postgres' : 'local')
      setSelectedId((prev) => (prev && list.some((e) => e.id === prev) ? prev : list[0]?.id ?? null))
    } catch {
      toast.error('Failed to connect to enquiries endpoint.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let live = true
    fetch('/api/admin/auth', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { authenticated?: boolean; configured?: boolean }) => {
        if (!live) return
        setConfigured(d.configured !== false)
        const isAuth = Boolean(d.authenticated)
        setAuthenticated(isAuth)
        if (isAuth) void loadEnquiries()
      })
      .catch(() => {})
      .finally(() => {
        if (live) setChecking(false)
      })
    return () => {
      live = false
    }
  }, [loadEnquiries])

  const viewEnquiries = useMemo(() => enquiries.filter((e) => inView(e, view)), [enquiries, view])

  const counts = useMemo<Counts>(() => {
    const c = { ...EMPTY_COUNTS, all: viewEnquiries.length }
    viewEnquiries.forEach((e) => { c[e.status] += 1 })
    return c
  }, [viewEnquiries])

  const filteredEnquiries = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return viewEnquiries.filter((e) => {
      if (statusFilter !== 'all' && e.status !== statusFilter) return false
      if (bizFilter !== 'all' && e.businessType.toLowerCase() !== bizFilter.toLowerCase()) return false
      if (needle) {
        const hay = `${e.name} ${e.businessName ?? ''} ${(e.productCategories ?? []).join(' ')} ${e.email} ${e.phone} ${e.city ?? ''} ${e.state ?? ''} ${e.businessType} ${e.model ?? ''} ${e.message} ${e.notes ?? ''}`.toLowerCase()
        if (!hay.includes(needle)) return false
      }
      return true
    })
  }, [viewEnquiries, q, statusFilter, bizFilter])

  const businessOptions = useMemo(() => {
    const set = new Set<string>(CATEGORIES.map((c) => c.label))
    enquiries.forEach((e) => {
      if (e.businessType) set.add(e.businessType)
    })
    return Array.from(set)
  }, [enquiries])

  const selected = useMemo(
    () => filteredEnquiries.find((e) => e.id === selectedId) ?? filteredEnquiries[0] ?? null,
    [filteredEnquiries, selectedId],
  )

  useEffect(() => {
    if (selected) {
      setEditStatus(selected.status)
      setEditNotes(selected.notes ?? '')
      setConfirmDelete(false)
    }
  }, [selected])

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
        await loadEnquiries()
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
  }

  const handleSave = async () => {
    if (!selected || saving) return
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(selected.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: editStatus, notes: editNotes }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        toast.error(data?.error || 'Could not update enquiry.')
        return
      }
      toast.success('Enquiry updated.')
      await loadEnquiries()
    } catch {
      toast.error('Network error while saving.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!selected || deleting) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(selected.id)}`, {
        method: 'DELETE',
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) {
        toast.error(data?.error || 'Could not delete enquiry.')
        return
      }
      toast.success('Enquiry deleted.')
      setConfirmDelete(false)
      setSelectedId(null)
      await loadEnquiries()
    } catch {
      toast.error('Network error while deleting.')
    } finally {
      setDeleting(false)
    }
  }

  const shellRef = useRef<HTMLDivElement>(null)

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = shellRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`)
    el.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`)
  }, [])

  return (
    <div ref={shellRef} className="adm-shell" onPointerMove={!authenticated ? handlePointerMove : undefined}>
      <div className={`adm-bg${authenticated ? ' adm-bg--auth' : ''}`} aria-hidden="true">
        <div className="adm-spotlight" />
        <div className="adm-bg-grid" />
        {!authenticated && (
          <div className="adm-halo">
            <span className="adm-halo-ring adm-halo-ring--outer">
              <i className="adm-halo-dot" />
            </span>
            <span className="adm-halo-ring adm-halo-ring--inner">
              <i className="adm-halo-dot adm-halo-dot--alt" />
            </span>
          </div>
        )}
      </div>

      {checking ? (
        <main className="adm-login-stage" aria-label="Earth Power Admin Panel">
          <div className="adm-login-box adm-login-box--loading">
            <div className="adm-brand-lockup">
              <img
                src="/brand/earthpower-mark.png"
                alt="Earth Power"
                className="adm-brand-mark"
                width={38}
                height={38}
              />
              <div className="adm-login-brand">EARTH POWER</div>
              <p className="adm-login-sub">Admin Panel</p>
            </div>
            <p className="adm-loading-msg">Verifying session…</p>
          </div>
        </main>
      ) : !authenticated ? (
        <main className="adm-login-stage" aria-label="Earth Power Admin Login">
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
                EARTH POWER
              </h1>
              <p className="adm-login-sub">Admin Panel</p>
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
        </main>
      ) : (
        <div className="adm-dash">
          <div className="wrap">
            <div className="adm-top">
              <div>
                <h1>{view === 'dealer' ? 'Dealer Enquiries' : view === 'contact' ? 'Contact Enquiries' : 'All Enquiries'}</h1>
                <div className="adm-top-sub">
                  <span className="adm-pill">
                    {storageMode === 'postgres' ? 'PostgreSQL · website.contact_enquiries' : 'PostgreSQL'}
                  </span>
                  <span>{viewEnquiries.length} stored {viewEnquiries.length === 1 ? 'enquiry' : 'enquiries'}</span>
                </div>
              </div>
              <div className="adm-top-acts">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => void loadEnquiries()} disabled={loading}>
                  {loading ? 'Refreshing…' : 'Refresh'}
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => void handleSignOut()}>
                  Sign out
                </button>
              </div>
            </div>

            <div className="adm-top-acts" role="tablist" aria-label="Enquiry type" style={{ marginBottom: 16 }}>
              {VIEWS.map((v) => (
                <button
                  key={v.value}
                  type="button"
                  role="tab"
                  aria-selected={view === v.value}
                  className={`btn btn-sm ${view === v.value ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => {
                    setView(v.value)
                    setBizFilter('all')
                  }}
                >
                  {v.label} ({enquiries.filter((e) => inView(e, v.value)).length})
                </button>
              ))}
            </div>

            <div className="adm-stats">
              {[
                ['all', 'Total', counts.all],
                ['new', 'New', counts.new],
                ['in_progress', 'In Progress', counts.in_progress],
                ['resolved', 'Resolved', counts.resolved],
                ['archived', 'Archived', counts.archived],
              ].map(([key, label, val]) => (
                <button
                  key={key}
                  type="button"
                  className={`adm-stat${statusFilter === key ? ' on' : ''}`}
                  onClick={() => setStatusFilter(key as 'all' | EnquiryStatus)}
                >
                  <small>{label}</small>
                  <b>{val}</b>
                </button>
              ))}
            </div>

            <div className="adm-controls">
              <div>
                <label className="sr" htmlFor="adm-q">Search enquiries</label>
                <input
                  id="adm-q"
                  type="search"
                  placeholder="Search by name, business, email, phone, city, state, model, or message…"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
              <div>
                <label className="sr" htmlFor="adm-status">Filter by status</label>
                <select id="adm-status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | EnquiryStatus)}>
                  <option value="all">All statuses</option>
                  {ENQUIRY_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="sr" htmlFor="adm-biz">Filter by business type</label>
                <select id="adm-biz" value={bizFilter} onChange={(e) => setBizFilter(e.target.value)}>
                  <option value="all">All business types</option>
                  {businessOptions.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="adm-empty">
                {viewEnquiries.length === 0
                  ? view === 'dealer'
                    ? 'No dealer enquiries yet. Submissions from the Become a Dealer form will appear here automatically.'
                    : 'No enquiries yet. Submissions from the Contact and Dealer pages will appear here automatically.'
                  : 'No enquiries match your current search or filter criteria.'}
              </div>
            ) : (
              <div className="adm-grid">
                <div className="adm-list" role="list" aria-label="Enquiries list">
                  {filteredEnquiries.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`adm-item${selected?.id === item.id ? ' on' : ''}`}
                      onClick={() => setSelectedId(item.id)}
                    >
                      <div className="adm-item-head">
                        <b>
                          {item.name}
                          {item.businessName && <span style={{ fontWeight: 400 }}> · {item.businessName}</span>}
                        </b>
                        <span className={`adm-badge s-${item.status}`}>{STATUS_LABELS[item.status]}</span>
                      </div>
                      <div className="adm-item-meta">
                        <span>{isDealerEnquiry(item) ? 'Dealer Enquiry' : 'Contact Us'}</span>
                        <span>· {item.businessType}</span>
                        {(item.city || item.state) && (
                          <span>· {[item.city, item.state].filter(Boolean).join(', ')}</span>
                        )}
                        {item.model && <span>· {item.model}</span>}
                        {item.productCategories && <span>· {item.productCategories.join(', ')}</span>}
                        <span>· {formatDate(item.createdAt)}</span>
                      </div>
                      <p className="adm-item-msg">{item.message}</p>
                    </button>
                  ))}
                </div>

                {selected && (
                  <aside className="adm-detail" aria-label="Enquiry details">
                    <div className="adm-item-head">
                      <h2>{selected.name}</h2>
                      <span className={`adm-badge s-${selected.status}`}>{STATUS_LABELS[selected.status]}</span>
                    </div>

                    <dl className="adm-detail-dl">
                      <div><dt>Enquiry Type</dt><dd>{isDealerEnquiry(selected) ? 'Dealer Enquiry' : 'Contact Us'}</dd></div>
                      {selected.businessName && <div><dt>Business Name</dt><dd>{selected.businessName}</dd></div>}
                      <div><dt>Phone</dt><dd><a href={`tel:${selected.phone}`}>{selected.phone}</a></dd></div>
                      <div><dt>Email</dt><dd><a href={`mailto:${selected.email}`}>{selected.email}</a></dd></div>
                      <div><dt>City</dt><dd>{selected.city || 'Not specified'}</dd></div>
                      <div><dt>State</dt><dd>{selected.state || 'Not specified'}</dd></div>
                      <div><dt>Business Type</dt><dd>{selected.businessType}</dd></div>
                      {isDealerEnquiry(selected) ? (
                        <div><dt>Product Categories</dt><dd>{selected.productCategories?.join(', ') || 'Not specified'}</dd></div>
                      ) : (
                        <div><dt>Model</dt><dd>{selected.model || 'Not specified'}</dd></div>
                      )}
                      <div><dt>Submitted</dt><dd>{formatDate(selected.createdAt)}</dd></div>
                      <div><dt>Updated</dt><dd>{formatDate(selected.updatedAt)}</dd></div>
                    </dl>

                    <div className="adm-msg-box">{selected.message}</div>

                    <div className="adm-manage">
                      <div>
                        <label htmlFor="adm-edit-status">Status</label>
                        <select
                          id="adm-edit-status"
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as EnquiryStatus)}
                        >
                          {ENQUIRY_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="adm-edit-notes">Internal Notes</label>
                        <textarea
                          id="adm-edit-notes"
                          placeholder="Add follow-up notes…"
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                        />
                      </div>

                      <div className="adm-manage-acts">
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => void handleSave()} disabled={saving}>
                          {saving ? 'Saving…' : 'Save Changes'}
                        </button>

                        {!confirmDelete ? (
                          <button type="button" className="adm-del-btn" onClick={() => setConfirmDelete(true)}>
                            Delete
                          </button>
                        ) : (
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <button type="button" className="adm-del-btn" onClick={() => void handleDelete()} disabled={deleting}>
                              {deleting ? 'Deleting…' : 'Confirm Delete'}
                            </button>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => setConfirmDelete(false)}>
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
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
