'use client'

import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { CATEGORIES } from '@/data/products'
import { Arrow } from './ui'

/** Become a Dealer form — saved via /api/contact as enquiry_type 'dealer' and listed under Dealer Enquiries in /admin. */

const SUCCESS_MESSAGE = 'Thank you for your interest in becoming an EarthPower dealer. Our team will get back to you soon.'

const BUSINESS_TYPES = [
  'Battery / inverter retailer',
  'Distributor',
  'Solar installer / EPC',
  'EV / two-wheeler dealer',
  'Other',
]

interface F {
  name: string
  businessName: string
  phone: string
  email: string
  state: string
  city: string
  businessType: string
  productCategories: string[]
  message: string
}

const required = (msg: string) => ({ required: msg, validate: (v: string) => v.trim().length > 0 || msg })

export default function DealerForm() {
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const inFlightRef = useRef(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<F>({
    defaultValues: { businessType: '', productCategories: [] },
  })

  const onSubmit = async (d: F) => {
    if (inFlightRef.current) return
    inFlightRef.current = true
    setBusy(true)
    setSent(false)
    setApiError(null)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiryType: 'dealer',
          name: d.name.trim(),
          businessName: d.businessName.trim(),
          phone: d.phone.replace(/\D/g, '').slice(-10),
          email: d.email.trim(),
          state: d.state.trim(),
          city: d.city.trim(),
          businessType: d.businessType,
          productCategories: d.productCategories,
          message: d.message.trim(),
        }),
      })
      const data = await response.json().catch(() => null)

      if (response.ok && data?.success) {
        toast.success(SUCCESS_MESSAGE)
        setSent(true)
        reset()
      } else {
        const msg =
          typeof data?.error === 'string' && data.error.trim()
            ? data.error.trim()
            : 'We could not send your dealer enquiry right now. Please try again or email us directly.'
        setApiError(msg)
        toast.error(msg)
      }
    } catch {
      const msg = 'Unable to reach our enquiry service right now. Please check your internet connection and try again.'
      setApiError(msg)
      toast.error(msg)
    } finally {
      inFlightRef.current = false
      setBusy(false)
    }
  }

  const Err = ({ m }: { m?: string }) => (m ? <span className="err" role="alert">{m}</span> : null)

  return (
    <form className="f" onSubmit={handleSubmit(onSubmit)} noValidate aria-label="Become a dealer enquiry">
      <h3>Become a Dealer</h3>
      <p>Tell us about your business and we&apos;ll get back to you within 24 hours.</p>

      <div className="fld"><label htmlFor="dn">Full Name *</label>
        <input id="dn" autoComplete="name" className={errors.name ? 'bad' : ''} {...register('name', required('Please enter your name'))} /><Err m={errors.name?.message} /></div>
      <div className="fld"><label htmlFor="dbn">Business Name *</label>
        <input id="dbn" autoComplete="organization" className={errors.businessName ? 'bad' : ''} {...register('businessName', required('Please enter your business name'))} /><Err m={errors.businessName?.message} /></div>
      <div className="fld"><label htmlFor="dp">Phone Number *</label>
        <input id="dp" inputMode="numeric" autoComplete="tel" placeholder="10-digit number" className={errors.phone ? 'bad' : ''} {...register('phone', { required: 'Please enter your phone number', validate: (v) => /^[0-9]{10}$/.test(v.replace(/[\s\-()]/g, '').replace(/^\+?91/, '')) || 'Enter a 10-digit phone number' })} /><Err m={errors.phone?.message} /></div>
      <div className="fld"><label htmlFor="de">Email Address *</label>
        <input id="de" type="email" autoComplete="email" className={errors.email ? 'bad' : ''} {...register('email', { required: 'Please enter your email', validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Enter a valid email address' })} /><Err m={errors.email?.message} /></div>
      <div className="fld"><label htmlFor="ds">State *</label>
        <input id="ds" autoComplete="address-level1" className={errors.state ? 'bad' : ''} {...register('state', required('Please enter your state'))} /><Err m={errors.state?.message} /></div>
      <div className="fld"><label htmlFor="dc">City *</label>
        <input id="dc" autoComplete="address-level2" className={errors.city ? 'bad' : ''} {...register('city', required('Please enter your city'))} /><Err m={errors.city?.message} /></div>
      <div className="fld full"><label htmlFor="dbt">Business Type *</label>
        <select id="dbt" className={errors.businessType ? 'bad' : ''} {...register('businessType', { required: 'Please select your business type' })}>
          <option value="">Select business type</option>
          {BUSINESS_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select><Err m={errors.businessType?.message} /></div>
      <fieldset className="fld full dl-cats-fs" aria-invalid={errors.productCategories ? 'true' : 'false'}>
        <legend>Interested Product Categories *</legend>
        <div className="dl-cats">
          {CATEGORIES.map((c) => (
            <label key={c.id} className="chk2">
              <input type="checkbox" value={c.label} {...register('productCategories', { validate: (v) => (Array.isArray(v) && v.length > 0) || 'Please choose at least one product category' })} />
              <span>{c.label}</span>
            </label>
          ))}
        </div>
        <Err m={errors.productCategories?.message} />
      </fieldset>
      <div className="fld full"><label htmlFor="dm">Message *</label>
        <textarea id="dm" placeholder="Tell us about your business, current brands and coverage area" className={errors.message ? 'bad' : ''} {...register('message', required('Please enter a message'))} /><Err m={errors.message?.message} /></div>

      <div className="fsub">
        <small>Fields marked * are required.</small>
        <button className="btn btn-dark" type="submit" disabled={busy} aria-busy={busy}>
          {busy ? 'Submitting…' : <>Submit Enquiry <Arrow /></>}
        </button>
      </div>
      {sent && <div className="ok" role="status">{SUCCESS_MESSAGE}</div>}
      {apiError && <div className="bad-box" role="alert">{apiError}</div>}
    </form>
  )
}
