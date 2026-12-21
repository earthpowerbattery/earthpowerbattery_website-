import type { Metadata } from 'next'
import Link from 'next/link'
import DealerForm from '@/components/ep/DealerForm'
import { Arrow, PageHero, Reveal, SectionHead } from '@/components/ep/ui'
import { CATEGORIES, STATS } from '@/data/products'
import { DEALER_BENEFITS, WHY3 } from '@/data/content'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Become a Dealer',
  description: `Become an Earth Power dealer for LiFePO4 batteries — ${STATS.count} models across inverter, ESS, two-wheeler, high-voltage, rack and BESS systems. Send a dealer enquiry.`,
}

/* All claims on this page are taken from existing site content (About, App, Warranty, product data). */

export default function DealerPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Dealers' }]}
        title={<>Become an <em>Earth Power dealer</em></>}
        lead="Partner with Earth Power to bring advanced LiFePO4 battery solutions to customers in your region."
      >
        <div style={{ marginTop: 28 }}>
          <Link href="#become-a-dealer" className="btn btn-primary">Send a dealer enquiry <Arrow /></Link>
        </div>
      </PageHero>

      {/* 1. Dealer information */}
      <section className="sec" id="dealer-info">
        <div className="wrap">
          <div className="intro">
            <div>
              <div className="eyebrow">Dealership opportunity</div>
              <h2>Partner with <span className="hl">Earth Power</span></h2>
            </div>
            <Reveal className="body">
              <p className="big">Earth Power is building the foundation for India&apos;s sustainable transportation and energy-storage future, one cell at a time.</p>
              <p>Our range covers {STATS.count} LiFePO4 models — inverter &amp; ESS, two-wheeler, high-voltage, rack and BESS systems — from {STATS.voltageRange}, with a datasheet for every model.</p>
              <p>Authorised dealers are part of how every Earth Power battery is recorded and protected: customers register their warranty with the dealer&apos;s code, and the EarthPower Dealer App, now on Google Play, is built for battery and customer registration, shipment management and notifications.</p>
            </Reveal>
          </div>
          <Reveal className="dl2">
            {CATEGORIES.map((c) => (
              <div key={c.id}><small>{c.label}</small><b>{c.blurb}</b></div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* 2. Become a dealer — enquiry form */}
      <section className="sec paper" id="become-a-dealer">
        <div className="wrap">
          <div className="contact">
            <div>
              <div className="eyebrow">Become a dealer</div>
              <h2 style={{ marginBottom: 6 }}>Start the <span className="hl">conversation</span></h2>
              <p style={{ color: 'var(--tx-2)', marginTop: 14 }}>
                Share your business details and the product categories you&apos;re interested in. We respond to all enquiries within 24 hours.
              </p>
              <div className="cinfo">
                <div><small>Email</small><div><a href={`mailto:${SITE.email}`}>{SITE.email}</a><em>24/7 Support Available</em></div></div>
                <div><small>Call</small><div><a href={SITE.phoneHref}>{SITE.phone}</a><em>{SITE.hours}</em></div></div>
                <div><small>Visit</small><div><span style={{ fontWeight: 600, display: 'block' }}>{SITE.address}</span></div></div>
              </div>
            </div>
            <DealerForm />
          </div>
        </div>
      </section>

      {/* 3. Why partner with Earth Power */}
      <section className="sec" id="why-partner">
        <div className="wrap">
          <SectionHead
            eyebrow="Why partner with us"
            title={<>Why partner with <span className="hl">Earth Power</span></>}
            lead="A complete LiFePO4 range, smart batteries your customers can monitor themselves, and the registration, warranty and support processes behind every sale."
          />
          <div className="adv">
            {DEALER_BENEFITS.map((b, i) => (
              <Reveal key={b.t} delay={(i % 3) * 80}>
                <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d={b.i} /></svg>
                <h3>{b.t}</h3>
                <p>{b.d}</p>
              </Reveal>
            ))}
          </div>

          <div style={{ marginTop: 'clamp(56px,7vw,88px)' }}>
            <SectionHead
              eyebrow="What your customers get"
              title={<>Advantages you can <span className="hl">sell</span></>}
              lead="The benefits of Earth Power LFP batteries over traditional lead-acid, as published on our homepage."
            />
            <div className="why3">
              {WHY3.map((w, i) => (
                <Reveal key={w.t} delay={i * 80}>
                  <small>{String(i + 1).padStart(2, '0')}</small>
                  <h3>{w.t}</h3>
                  <ul>{w.l.map((x) => <li key={x}>{x}</li>)}</ul>
                </Reveal>
              ))}
            </div>
            <p style={{ marginTop: 34, display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              <Link className="link" href="#become-a-dealer">Send a dealer enquiry <Arrow /></Link>
              <Link className="link" href="/technology">Technology in detail <Arrow /></Link>
            </p>
          </div>
        </div>
      </section>
    </>
  )
}
