import Link from 'next/link'
import Image from 'next/image'
import Hero3D from '@/components/ep/Hero3D'
import { APP_LINKS, BESS_CATALOGUE } from '@/lib/site'
import AppPhone from '@/components/ep/AppPhone'
import PlayBadge from '@/components/ep/PlayBadge'
import { Arrow, Reveal, SectionHead } from '@/components/ep/ui'
import { PRODUCTS, STATS } from '@/data/products'
import { ADV, APP_FEATURES, WHY3 } from '@/data/content'

const FEATURED = ['EPL121058H', 'EP51105ESS', 'EPL51304S', 'EPL60456S', 'EPL961050S', 'EPL1021050S', 'EP1211050S', 'EP4801050S']
  .map((id) => PRODUCTS.find((p) => p.id === id)!)

export default function HomePage() {
  return (
    <>
      {/* ============ HERO ============ */}
      <section className="hero dark" id="top">
        <div className="wrap">
          <div className="hero-grid">
            <div>
              <div className="tag mono"><i />Next-Generation Energy Storage</div>
              <h1 className="display">
                <span className="ln"><span>Powering The</span></span>
                <span className="ln"><span><em>Electric Future</em></span></span>
              </h1>
              <p className="lead">
                Experience the pinnacle of energy storage technology. <strong>Safe, efficient, and sustainable</strong> solutions engineered for tomorrow.
              </p>
              <div className="cta-row">
                <Link href="/products" className="btn btn-primary">Explore Products <Arrow /></Link>
                <Link href="/warranty" className="btn btn-outline">Warranty &amp; Registration</Link>
              </div>
            </div>
            <Hero3D />
          </div>
          <div className="kpis">
            <div><b>{STATS.count} models</b><span>{STATS.voltageRange}</span></div>
            <div><b>{STATS.energyRange}</b><span>Nominal energy range</span></div>
            <div><b>Warranty</b><span>Online registration</span></div>
            <div><b>−20 to 60 °C</b><span>Operating temperature</span></div>
            <div><b>Bluetooth BMS</b><span>Live monitoring in the app</span></div>
          </div>
        </div>
      </section>

      {/* ============ APP QR STRIP (top of page, easy to find) ============ */}
      <section className="qr-strip dark" id="get-the-app" aria-label="Download the EarthPower app">
        <div className="wrap">
          <div className="qr-strip-head">
            <div>
              <div className="eyebrow">EarthPower Battery apps</div>
              <h2>Now available on Google Play</h2>
            </div>
            <Link href="/app" className="btn btn-outline">App details <Arrow /></Link>
          </div>
          <div className="qr-strip-grid">
            <div className="qr-card">
              <Image src={APP_LINKS.playStoreQr} alt="Scan to get the EarthPower Battery customer app on Google Play" width={132} height={132} priority />
              <div className="qr-card-copy">
                <h3>Customer app</h3>
                <p>Live battery monitoring over Bluetooth, warranty and support.</p>
                <PlayBadge />
              </div>
            </div>
            <div className="qr-card">
              <Image src={APP_LINKS.dealerPlayStoreQr} alt="Scan to get the EarthPower Battery dealer app on Google Play" width={132} height={132} priority />
              <div className="qr-card-copy">
                <h3>Dealer app</h3>
                <p>Register sales, track shipments and manage customer registrations.</p>
                <PlayBadge href={APP_LINKS.dealerPlayStore} label="Get EarthPower Dealer App on Google Play" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ COMPANY ============ */}
      <section className="sec" id="company">
        <div className="wrap">
          <div className="intro">
            <div>
              <div className="eyebrow">About Earth Power</div>
              <h2>Engineered for India, <span className="hl">Built for the Future</span></h2>
            </div>
            <Reveal className="body">
              <p className="big">Pioneering India&apos;s transition to sustainable electric mobility through advanced LFP battery technology and unwavering commitment to excellence.</p>
              <p>Earth Power emerged from a vision to revolutionize India&apos;s energy storage landscape. We recognized the critical need for safer, more efficient battery solutions that could withstand our unique environmental challenges.</p>
              <p style={{ marginTop: 22 }}><Link className="link" href="/about">Company profile <Arrow /></Link></p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============ PRODUCT RANGE ============ */}
      <section className="sec paper" id="range">
        <div className="wrap">
          <SectionHead
            eyebrow="Product range"
            title={<>{STATS.count} models. <span className="hl">One platform.</span></>}
            lead="From 12.8 V inverter batteries and two-wheeler packs to 480 V rack systems and liquid-cooled BESS up to 5 MWh. Every model has its specifications and a datasheet or catalogue download."
          />
          <Reveal className="tiles">
            {FEATURED.map((p) => (
              <Link key={p.id} className="tile" href={`/products/${p.id}`}>
                <Image src={p.image} alt={`Earth Power ${p.id} LiFePO4 battery`} width={500} height={500} sizes="(max-width: 1180px) 50vw, 25vw" loading="lazy" />
                <div>
                  <b>{p.id}</b>
                  <span>{p.voltage} · {p.capacity} · {p.energy}</span>
                </div>
              </Link>
            ))}
          </Reveal>
          <p style={{ marginTop: 30, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link className="btn btn-dark" href="/products">View full catalogue <Arrow /></Link>
            <a className="btn btn-outline" href={BESS_CATALOGUE.href} download={BESS_CATALOGUE.fileName}>Download BESS Catalogue (PDF)</a>
          </p>
        </div>
      </section>

      {/* ============ BECOME A DEALER BANNER ============ */}
      <section className="dealer-banner dark" id="become-a-dealer" aria-label="Become an Earth Power dealer">
        <div className="wrap">
          <div className="dealer-banner-in">
            <div className="dealer-banner-copy">
              <div className="eyebrow">Dealership opportunity</div>
              <h2>Become an <span className="hl">Earth Power</span> dealer</h2>
              <p>An Earth Power dealer sells our LiFePO4 range to customers in their region and is part of how every battery is registered and protected. Partner with us and see how the process works.</p>
            </div>
            <div className="dealer-banner-cta">
              <Link href="/dealer" className="btn btn-primary">Become a Dealer <Arrow /></Link>
              <Link href="/dealer#why-partner" className="btn btn-outline dark">Why partner with us</Link>
            </div>
          </div>
          <ol className="dealer-steps">
            <li><b>Full range</b><span>{STATS.count} LiFePO4 models, with a datasheet for every model.</span></li>
            <li><b>Send an enquiry</b><span>Share your business details and the categories you&apos;re interested in.</span></li>
            <li><b>We respond</b><span>We respond to all dealer enquiries within 24 hours.</span></li>
            <li><b>Dealer code</b><span>Customers register their warranty with your dealer code.</span></li>
          </ol>
        </div>
      </section>

      {/* ============ LFP ============ */}
      <section className="sec" id="tech-home">
        <div className="wrap">
          <SectionHead
            eyebrow="Battery technology"
            title={<>Why Choose <span className="hl">LFP Technology?</span></>}
            lead="Lithium Iron Phosphate (LFP) batteries represent the future of energy storage - safer, longer-lasting, and more sustainable than traditional solutions."
          />
          <div className="adv">
            {ADV.map((a, i) => (
              <Reveal key={a.t} delay={(i % 3) * 80}>
                <svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d={a.i} /></svg>
                <h3>{a.t}</h3>
                <p>{a.d}</p>
              </Reveal>
            ))}
          </div>
          <p style={{ marginTop: 34 }}><Link className="link" href="/technology">Technology in detail <Arrow /></Link></p>
        </div>
      </section>

      {/* ============ APP SECTION ============ */}
      <section className="sec dark" id="app-home">
        <div className="wrap">
          <div className="appgrid">
            <div>
              <div className="eyebrow">EarthPower Mobile App</div>
              <h2 style={{ marginBottom: 22 }}>
                Monitor every battery, <span className="hl">over Bluetooth.</span>
              </h2>
              <p className="lead">
                Each EarthPower LiFePO4 battery includes a Bluetooth-enabled BMS that pairs with the EarthPower Battery mobile app for live telemetry of voltage, current, state of charge, individual cell voltages, and thermal safety alarms.
              </p>
              <ul className="chk">
                {APP_FEATURES.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <div className="cta-row" style={{ marginTop: 32 }}>
                <PlayBadge label="Get EarthPower Battery customer app on Google Play" />
                <PlayBadge href={APP_LINKS.dealerPlayStore} label="Get EarthPower Dealer App on Google Play" />
                <Link href="/app" className="btn btn-outline dark">
                  Explore App Listing <Arrow />
                </Link>
              </div>
            </div>

            <Reveal className="app-showcase-wrap">
              <div className="app-showcase-glow" />
              <AppPhone src="/app/screenshot-home-dark.jpg" alt="EarthPower Battery App Live Telemetry Dashboard" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============ WHY ============ */}
      <section className="sec paper" id="why">
        <div className="wrap">
          <SectionHead
            eyebrow="Why Earth Power"
            title={<>Why Choose <span className="hl">Earth Power?</span></>}
            lead="Experience the advantages of advanced LFP technology combined with our commitment to excellence and customer success."
          />
          <div className="why3">
            {WHY3.map((w, i) => (
              <Reveal key={w.t} delay={i * 90}>
                <small>{String(i + 1).padStart(2, '0')}</small>
                <h3>{w.t}</h3>
                <ul>{w.l.map((x) => <li key={x}>{x}</li>)}</ul>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
