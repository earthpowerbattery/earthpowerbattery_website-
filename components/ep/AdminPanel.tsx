'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, Check, Database, Eye, EyeOff, Inbox, Layers, Lock, LogOut, Mail,
  MapPin, MessageCircle, Package, Phone, RefreshCw, Search, Store, Trash2, X, type LucideIcon,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { CATEGORIES } from '@/data/products'
import { ENQUIRY_STATUSES, isDealerEnquiry, type Enquiry, type EnquiryStatus } from '@/lib/enquiry-types'

type View = 'all' | 'contact' | 'dealer'

const VIEWS: { value: View; label: string; icon: LucideIcon }[] = [
  { value: 'all', label: 'All Enquiries', icon: Layers },
  { value: 'contact', label: 'Contact Us', icon: Mail },
  { value: 'dealer', label: 'Dealer Enquiries', icon: Store },
]

const STAT_CARDS: ['all' | EnquiryStatus, string][] = [
  ['all', 'Total'],
  ['new', 'New'],
  ['in_progress', 'In Progress'],
  ['resolved', 'Resolved'],
  ['archived', 'Archived'],
]

function initials(name: string) {
  const p = name.trim().split(/\s+/).filter(Boolean)
  return ((p[0]?.[0] ?? '?') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase()
}

function timeAgo(iso: string) {
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return ''
  const s = Math.max(0, (Date.now() - t) / 1000)
  if (s < 60) return 'Just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(new Date(t))
}

function whatsappLink(phone: string) {
  let d = phone.replace(/\D/g, '')
  if (d.length === 10) d = '91' + d
  return `https://wa.me/${d}`
}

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
  const [mobileOpen, setMobileOpen] = useState(false)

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

  const hasFilters = q !== '' || statusFilter !== 'all' || bizFilter !== 'all'
  const dirty = selected ? editStatus !== selected.status || editNotes !== (selected.notes ?? '') : false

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
      setMobileOpen(false)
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
        <div className="adm-app">
          <aside className="adm-side" aria-label="Admin navigation">
            <div className="adm-side-brand">
              <img src="/brand/earthpower-mark.png" alt="" width={30} height={30} />
              <div>
                <b>EARTH POWER</b>
                <small>Admin Console</small>
              </div>
            </div>

            <nav className="adm-nav" role="tablist" aria-label="Enquiry type">
              <span className="adm-nav-label">Enquiries</span>
              {VIEWS.map((v) => {
                const Icon = v.icon
                const n = enquiries.filter((e) => inView(e, v.value)).length
                return (
                  <button
                    key={v.value}
                    type="button"
                    role="tab"
                    aria-selected={view === v.value}
                    className={`adm-nav-item${view === v.value ? ' on' : ''}`}
                    onClick={() => {
                      setView(v.value)
                      setBizFilter('all')
                      setMobileOpen(false)
                    }}
                  >
                    <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                    <span>{v.label}</span>
                    <em>{n}</em>
                  </button>
                )
              })}
            </nav>

            <div className="adm-side-foot">
              <div className="adm-store" title={storageMode === 'postgres' ? 'website.contact_enquiries' : 'Database'}>
                <Database size={14} aria-hidden="true" />
                <span>{storageMode === 'postgres' ? 'PostgreSQL connected' : 'Database'}</span>
                <i className="adm-live" aria-hidden="true" />
              </div>
              <button type="button" className="adm-signout" onClick={() => void handleSignOut()}>
                <LogOut size={16} aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          </aside>

          <main className="adm-main">
            <header className="adm-head">
              <div>
                <h1>{VIEWS.find((v) => v.value === view)?.label}</h1>
                <p>
                  {viewEnquiries.length} total · {counts.new} awaiting first response
                </p>
              </div>
              <button type="button" className="adm-btn adm-btn--ghost" onClick={() => void loadEnquiries()} disabled={loading}>
                <RefreshCw size={15} className={loading ? 'adm-spin' : ''} aria-hidden="true" />
                {loading ? 'Refreshing' : 'Refresh'}
              </button>
            </header>

            <div className="adm-stats">
              {STAT_CARDS.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={`adm-stat st-${key}${statusFilter === key ? ' on' : ''}`}
                  aria-pressed={statusFilter === key}
                  onClick={() => setStatusFilter(key)}
                >
                  <small>{label}</small>
                  <b>{counts[key]}</b>
                  <span className="adm-stat-bar" aria-hidden="true">
                    <i style={{ width: `${counts.all ? (counts[key] / counts.all) * 100 : 0}%` }} />
                  </span>
                </button>
              ))}
            </div>

            <div className="adm-toolbar">
              <div className="adm-search">
                <Search size={16} aria-hidden="true" />
                <label className="sr" htmlFor="adm-q">Search enquiries</label>
                <input
                  id="adm-q"
                  type="search"
                  placeholder="Search name, business, email, phone, city, message…"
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
              {hasFilters && (
                <button
                  type="button"
                  className="adm-btn adm-btn--ghost"
                  onClick={() => {
                    setQ('')
                    setStatusFilter('all')
                    setBizFilter('all')
                  }}
                >
                  <X size={14} aria-hidden="true" /> Clear
                </button>
              )}
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="adm-empty">
                <span className="adm-empty-ico"><Inbox size={26} strokeWidth={1.6} aria-hidden="true" /></span>
                <h3>{viewEnquiries.length === 0 ? 'Nothing here yet' : 'No matching enquiries'}</h3>
                <p>
                  {viewEnquiries.length === 0
                    ? view === 'dealer'
                      ? 'Submissions from the Become a Dealer form will appear here automatically.'
                      : 'Submissions from the Contact and Dealer pages will appear here automatically.'
                    : 'Try a different search term or clear your filters.'}
                </p>
              </div>
            ) : (
              <>
              <p className="adm-list-count">
                Showing {filteredEnquiries.length} of {viewEnquiries.length}
              </p>
              <div className="adm-grid">
                <div className="adm-list" role="list" aria-label="Enquiries list">
                  {filteredEnquiries.map((item) => {
                    const place = [item.city, item.state].filter(Boolean).join(', ')
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`adm-item st-${item.status}${selected?.id === item.id ? ' on' : ''}`}
                        onClick={() => {
                          setSelectedId(item.id)
                          setMobileOpen(true)
                        }}
                      >
                        <span className="adm-avatar" aria-hidden="true">{initials(item.name)}</span>
                        <span className="adm-item-body">
                          <span className="adm-item-head">
                            <b>{item.name}</b>
                            <time dateTime={item.createdAt} title={formatDate(item.createdAt)}>{timeAgo(item.createdAt)}</time>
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
                            <span className="adm-tag">{isDealerEnquiry(item) ? 'Dealer' : 'Contact'}</span>
                            {item.model && <span className="adm-tag">{item.model}</span>}
                            {item.productCategories?.slice(0, 2).map((c) => (
                              <span key={c} className="adm-tag">{c}</span>
                            ))}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>

                {selected && (
                  <aside className={`adm-detail${mobileOpen ? ' open' : ''}`} aria-label="Enquiry details">
                    <button type="button" className="adm-back" onClick={() => setMobileOpen(false)}>
                      <ArrowLeft size={16} aria-hidden="true" /> Back to list
                    </button>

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
                        <div><dt>Email</dt><dd><a href={`mailto:${selected.email}`}>{selected.email}</a></dd></div>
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
                    ) : view === 'contact' ? (
                      <dl className="adm-info">
                        <div className="wide"><dt>Full name</dt><dd>{selected.name}</dd></div>
                        <div><dt>Phone</dt><dd><a href={`tel:${selected.phone}`}>{selected.phone}</a></dd></div>
                        <div><dt>Email</dt><dd><a href={`mailto:${selected.email}`}>{selected.email}</a></dd></div>
                        <div><dt>City</dt><dd>{selected.city || 'Not specified'}</dd></div>
                        <div><dt>State</dt><dd>{selected.state || 'Not specified'}</dd></div>
                        <div><dt>Product interest</dt><dd>{selected.businessType}</dd></div>
                        <div><dt>Model</dt><dd>{selected.model || 'Not specified'}</dd></div>
                        <div><dt>Status</dt><dd>{STATUS_LABELS[selected.status]}</dd></div>
                        <div><dt>Enquiry ID</dt><dd className="adm-mono">{selected.id}</dd></div>
                        <div><dt>Received</dt><dd>{formatDate(selected.createdAt)}</dd></div>
                        <div><dt>Last updated</dt><dd>{formatDate(selected.updatedAt)}</dd></div>
                      </dl>
                    ) : (
                      <dl className="adm-info">
                        <div className="wide"><dt>Product interest</dt><dd>{selected.businessType}{selected.model ? ` · ${selected.model}` : ''}</dd></div>
                        <div><dt>Phone</dt><dd><a href={`tel:${selected.phone}`}>{selected.phone}</a></dd></div>
                        <div><dt>Email</dt><dd><a href={`mailto:${selected.email}`}>{selected.email}</a></dd></div>
                        <div className="wide"><dt>Location</dt><dd>{[selected.city, selected.state].filter(Boolean).join(', ') || 'Not specified'}</dd></div>
                        <div><dt>Received</dt><dd>{formatDate(selected.createdAt)}</dd></div>
                        <div><dt>Last updated</dt><dd>{formatDate(selected.updatedAt)}</dd></div>
                      </dl>
                    )}

                    <section>
                      <h3 className="adm-sec">{isDealerEnquiry(selected) ? 'Dealer pitch' : 'Customer message'}</h3>
                      <div className="adm-msg-box">{selected.message}</div>
                    </section>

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
                      />

                      <div className="adm-manage-acts">
                        <button type="button" className="adm-btn adm-btn--solid" onClick={() => void handleSave()} disabled={saving || !dirty}>
                          <Check size={15} aria-hidden="true" />
                          {saving ? 'Saving…' : dirty ? 'Save changes' : 'Saved'}
                        </button>

                        {!confirmDelete ? (
                          <button type="button" className="adm-btn adm-btn--danger" onClick={() => setConfirmDelete(true)}>
                            <Trash2 size={15} aria-hidden="true" /> Delete
                          </button>
                        ) : (
                          <div className="adm-confirm" role="alert">
                            <span>Delete permanently?</span>
                            <button type="button" className="adm-btn adm-btn--danger-solid" onClick={() => void handleDelete()} disabled={deleting}>
                              {deleting ? 'Deleting…' : 'Yes, delete'}
                            </button>
                            <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setConfirmDelete(false)}>
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </section>
                  </aside>
                )}
              </div>
              </>
            )}
          </main>
        </div>
      )}
    </div>
  )
}