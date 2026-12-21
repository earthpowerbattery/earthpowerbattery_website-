import Link from 'next/link'
import Image from 'next/image'
import { APP_LINKS, SITE } from '@/lib/site'
import AppPhone from '@/components/ep/AppPhone'
import PlayBadge from '@/components/ep/PlayBadge'
import { DealerScreenshotGallery } from './DealerScreenshotGallery'
import { DealerFaqAccordion } from './DealerFaqAccordion'

// Checkmark Icon
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true" style={{ flexShrink: 0 }}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

// Shield Icon
const ShieldIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" style={{ flexShrink: 0 }}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
)

// Lock Icon
const LockIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" style={{ flexShrink: 0 }}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
)

export function DealerAppSection({ hidden, style }: { hidden?: boolean; style?: React.CSSProperties } = {}) {
  return (
    <div id="panel-dealer" role="tabpanel" aria-labelledby="tab-dealer" hidden={hidden} style={style}>
      {/* 2. App header: icon, Play badge and QR */}
      <section className="ps-header-section ps-hero">
        <div className="wrap">
          <div className="ps-hero-grid">
            <div className="ps-hero-main">
              <div className="ps-hero-id">
                <div className="ps-app-icon ps-dealer-icon">
                  <div className="ps-dealer-icon-wrapper">
                    <Image src="/app/app-icon.png" alt="EarthPower Dealer App Icon" width={160} height={160} priority />
                    <span className="ps-dealer-tag">DEALER</span>
                  </div>
                </div>
                <div className="ps-title-row">
                  <span className="ps-avail">
                    <i aria-hidden="true" /> Now on Google Play
                  </span>
                  <h1 className="ps-app-title">EarthPower Dealer App</h1>
                  <div className="ps-dev-row">
                    <span className="ps-dev-link">EarthPower</span>
                    <span className="ps-dev-badge">
                      <CheckIcon /> Authorized Partner Portal
                    </span>
                  </div>
                </div>
              </div>

              <p className="ps-hero-lead">
                Register batteries and customers at the point of sale, work offline with automatic sync, and confirm incoming shipments, all from your phone.
              </p>

              <div className="ps-get-row" id="dealer-download-qr">
                <div className="ps-get-actions">
                  <PlayBadge href={APP_LINKS.dealerPlayStore} label="Get EarthPower Dealer App on Google Play" />
                  <span className="ps-apk-note">
                    <LockIcon /> Sign-in needs dealer credentials issued by EarthPower
                  </span>
                </div>
                <div className="ps-qr-chip">
                  <Image src={APP_LINKS.dealerPlayStoreQr} alt="QR code for the EarthPower Dealer App on Google Play" width={96} height={96} priority />
                  <span>
                    <b>Scan to open</b>
                    on Google Play
                  </span>
                </div>
              </div>

              <div className="ps-tags-line">
                <span>Enterprise Suite</span>
                <span>Dealer Credentials Required</span>
                <span>Offline Sync</span>
                <span>B2B Logistics</span>
              </div>

              <div className="ps-stats-strip">
                <div className="ps-stat-col">
                  <div className="ps-stat-val">Dealers &amp; Techs</div>
                  <span className="ps-stat-sub">Who it&apos;s for</span>
                </div>
                <div className="ps-stat-col">
                  <div className="ps-stat-val"><span className="ps-age-box">B2B</span></div>
                  <span className="ps-stat-sub">Access tier</span>
                </div>
                <div className="ps-stat-col">
                  <div className="ps-stat-val">Offline</div>
                  <span className="ps-stat-sub">Syncs when online</span>
                </div>
                <div className="ps-stat-col">
                  <div className="ps-stat-val">Android 8.0+</div>
                  <span className="ps-stat-sub">Requires</span>
                </div>
              </div>

              <div className="ps-safety-tagline">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" style={{ flexShrink: 0 }}>
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <polyline points="9 12 11 14 15 10" />
                </svg>
                <span>Published by EarthPower · Dedicated partner access</span>
              </div>
            </div>

            <div className="ps-hero-visual">
              <div className="app-showcase-glow" aria-hidden="true" />
              <AppPhone src="/app/dealer-registrations.jpg" alt="EarthPower Dealer App: My registrations screen" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Play Store Screenshots Strip (Dealer Preview Mirror) */}
      <section className="wrap">
        <DealerScreenshotGallery />
      </section>

      {/* 4. Play Store "About this app" Section */}
      <section className="ps-about-section">
        <div className="wrap">
          <div className="ps-section-header">
            <h2 className="ps-section-title">
              About this app
              <span className="ps-arrow-circle" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ flexShrink: 0 }}>
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </span>
            </h2>
          </div>

          <p className="ps-about-lead">
            A unified mobile platform engineered specifically for authorized EarthPower dealers, retail store managers, and certified field technicians across India.
          </p>

          <div className="ps-about-body">
            <p>
              The <strong>EarthPower Dealer App</strong> transforms battery warranty onboarding, customer registrations, and stock consignment management into a streamlined, paperless mobile workflow. Designed to operate both online and in zero-reception offline environments, it gives authorized partners direct integration with EarthPower manufacturing and warranty operations.
            </p>
            <p>
              From scanning incoming factory shipments to instantly registering retail customer batteries at the point of sale, the app ensures every EarthPower pack is accurately recorded, tracked, and protected.
            </p>

            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#202124', marginTop: 12, marginBottom: 4 }}>
              Key Application Features
            </h3>
            <ul style={{ paddingLeft: 22, display: 'grid', gap: 8, margin: 0 }}>
              <li>
                <strong>1. Secure Dealer Login:</strong> Role-based dealer authentication using verified credentials with mandatory password change on first login.
              </li>
              <li>
                <strong>2. Quick Battery Registration:</strong> Scan battery serial barcode/QR and BMS QR code to associate its MAC address, with automatic model identification and manual fallback.
              </li>
              <li>
                <strong>3. Customer Registration:</strong> Capture customer name, mobile number, installation address, and date of sale attached directly to the battery record.
              </li>
              <li>
                <strong>4. Offline Registration:</strong> Save customer and battery registrations securely when internet connectivity is unavailable, with automatic background sync upon reconnecting.
              </li>
              <li>
                <strong>5. My Registrations:</strong> View registered batteries. Search and filter records by serial number, customer name, mobile number, or battery model.
              </li>
              <li>
                <strong>6. Registration Corrections:</strong> Allow eligible registration details to be corrected within the defined post-sale correction window without administrative delay.
              </li>
              <li>
                <strong>7. Shipment Management:</strong> View incoming battery shipments, inspect models, quantities, and serials, confirm receipt, and report missing or damaged stock.
              </li>
              <li>
                <strong>8. Notifications:</strong> Real-time operational alerts for incoming battery shipments, warranty approvals, dealer policy updates, and manufacturer technical bulletins.
              </li>
            </ul>
          </div>

          {/* Play Store Topic Pills */}
          <div className="ps-topic-pills">
            <span className="ps-topic-pill">#Dealer Portal</span>
            <span className="ps-topic-pill">#Battery Registration</span>
            <span className="ps-topic-pill">#BMS MAC Pairing</span>
            <span className="ps-topic-pill">#Offline Sync</span>
            <span className="ps-topic-pill">#Shipment Tracking</span>
            <span className="ps-topic-pill">#Warranty Management</span>
            <span className="ps-topic-pill">#Google Play</span>
          </div>

          {/* Play Store Metadata Strip */}
          <div className="ps-meta-strip">
            <div className="ps-meta-item">
              <span className="ps-meta-label">Status</span>
              <span className="ps-meta-val" style={{ color: '#01875f', fontWeight: 600 }}>Available on Google Play</span>
            </div>
            <div className="ps-meta-item">
              <span className="ps-meta-label">Requires Android</span>
              <span className="ps-meta-val">8.0 and up</span>
            </div>
            <div className="ps-meta-item">
              <span className="ps-meta-label">Distribution</span>
              <span className="ps-meta-val">Google Play</span>
            </div>
            <div className="ps-meta-item">
              <span className="ps-meta-label">Offered by</span>
              <span className="ps-meta-val">EarthPower Battery</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Play Store "Data safety" Section */}
      <section className="ps-safety-section">
        <div className="wrap">
          <div className="ps-section-header">
            <h2 className="ps-section-title">
              Data safety
              <span className="ps-arrow-circle" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ flexShrink: 0 }}>
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </span>
            </h2>
          </div>

          <div className="ps-safety-card">
            <p className="ps-safety-card-intro">
              Safety starts with understanding how developers collect and share your data. Data privacy and security practices for enterprise partner applications.
            </p>

            <div className="ps-safety-grid">
              <div className="ps-safety-item">
                <div className="ps-safety-icon">
                  <ShieldIcon />
                </div>
                <div>
                  <div className="ps-safety-item-title">Authorized partner authentication only</div>
                  <p className="ps-safety-item-desc">
                    Access is restricted strictly to verified franchise dealers and technicians using encrypted credentials.
                  </p>
                </div>
              </div>

              <div className="ps-safety-item">
                <div className="ps-safety-icon">
                  <ShieldIcon />
                </div>
                <div>
                  <div className="ps-safety-item-title">Encrypted offline storage</div>
                  <p className="ps-safety-item-desc">
                    Pending registrations stored locally on mobile devices are protected with device-level encryption.
                  </p>
                </div>
              </div>

              <div className="ps-safety-item">
                <div className="ps-safety-icon">
                  <ShieldIcon />
                </div>
                <div>
                  <div className="ps-safety-item-title">Direct factory synchronization</div>
                  <p className="ps-safety-item-desc">
                    Registrations and shipment confirmations synchronize directly with EarthPower secure servers over TLS.
                  </p>
                </div>
              </div>
            </div>

            <div className="ps-safety-link-row">
              <Link className="ps-safety-link" href="/privacy-app">
                See details in App Privacy Policy
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ flexShrink: 0 }}>
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Get the app, then onboard */}
      <section className="ps-install-section">
        <div className="wrap">
          <div className="ps-section-header">
            <h2 className="ps-section-title">Get the app &amp; onboard</h2>
          </div>

          <div className="ps-get-card">
            <div>
              <h3>Install from Google Play</h3>
              <p>Open the listing on your Android phone and tap Install. You will need the dealer credentials issued to you by EarthPower to sign in.</p>
              <ol className="ps-play-steps">
                <li>Open Google Play on your phone, or tap the button below.</li>
                <li>Tap <strong>Install</strong> and wait for it to finish.</li>
                <li>Sign in with your dealer credentials and set a new password.</li>
              </ol>
              <PlayBadge href={APP_LINKS.dealerPlayStore} label="Get EarthPower Dealer App on Google Play" />
            </div>
            <div className="ps-get-qr">
              <Image src={APP_LINKS.dealerPlayStoreQr} alt="QR code for the EarthPower Dealer App on Google Play" width={168} height={168} />
              <span>Scan with your phone camera</span>
            </div>
          </div>

          <div className="ps-steps-grid">
            <div className="ps-step-card">
              <div className="ps-step-num">1</div>
              <h3>Account Provisioning</h3>
              <p>
                Receive your official dealer ID, retail credentials, and account activation instructions from EarthPower.
              </p>
            </div>

            <div className="ps-step-card">
              <div className="ps-step-num">2</div>
              <h3>Install the App</h3>
              <p>
                Download the EarthPower Dealer App from Google Play on the Android phone your store or team will use.
              </p>
            </div>

            <div className="ps-step-card">
              <div className="ps-step-num">3</div>
              <h3>Mandatory First Login</h3>
              <p>
                Sign in with issued credentials and perform the mandatory initial password change for store security.
              </p>
            </div>

            <div className="ps-step-card">
              <div className="ps-step-num">4</div>
              <h3>Begin Onboarding</h3>
              <p>
                Scan battery barcodes and BMS QR labels to instantly register customer warranties and confirm consignments.
              </p>
            </div>
          </div>

          <div className="ps-notice-box">
            <svg className="ps-notice-icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" style={{ flexShrink: 0 }}>
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div>
              <h4>Don&apos;t have dealer credentials yet?</h4>
              <p>
                The app is for verified EarthPower franchise partners, retail store managers, and certified technicians. If you would like to become a dealer, <Link href="/dealer#become-a-dealer" style={{ color: '#01875f', fontWeight: 600, textDecoration: 'underline' }}>send a dealer enquiry</Link> and our team will get in touch.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Play Store App Support */}
      <section className="ps-support-section">
        <div className="wrap">
          <div className="ps-section-header">
            <h2 className="ps-section-title">App support &amp; commercial desk</h2>
          </div>

          <div className="ps-support-grid">
            <div className="ps-support-card">
              <span className="ps-support-card-label">Website</span>
              <span className="ps-support-card-val">
                <a href={SITE.url} target="_blank" rel="noopener noreferrer">
                  {SITE.url.replace('https://', '')}
                </a>
              </span>
            </div>

            <div className="ps-support-card">
              <span className="ps-support-card-label">Dealer Inquiries</span>
              <span className="ps-support-card-val">
                <Link href="/dealer#become-a-dealer">Become a dealer</Link>
              </span>
            </div>

            <div className="ps-support-card">
              <span className="ps-support-card-label">Factory Hotline</span>
              <span className="ps-support-card-val">
                <a href={SITE.phoneHref}>{SITE.phone}</a>
              </span>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div style={{ marginTop: 36 }}>
            <h3 style={{ fontFamily: 'var(--f-d)', fontSize: '1.25rem', fontWeight: 700, color: '#202124', marginBottom: 16 }}>
              Frequently asked questions
            </h3>
            <DealerFaqAccordion />
          </div>
        </div>
      </section>
    </div>
  )
}
