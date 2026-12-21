import Link from 'next/link'
import Image from 'next/image'
import { APP_LINKS, SITE } from '@/lib/site'
import AppPhone from '@/components/ep/AppPhone'
import PlayBadge from '@/components/ep/PlayBadge'
import { ScreenshotGallery } from './ScreenshotGallery'
import { FaqAccordion } from './FaqAccordion'

// Download APK Icon
const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" style={{ flexShrink: 0 }}>
    <path d="M12 3v12M7 11l5 5 5-5M4 21h16" />
  </svg>
)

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

export function CustomerAppSection({ hidden, style }: { hidden?: boolean; style?: React.CSSProperties } = {}) {
  return (
    <div id="panel-customer" role="tabpanel" aria-labelledby="tab-customer" hidden={hidden} style={style}>
      {/* 2. App header: icon, Play badge, QR and a phone preview */}
      <section className="ps-header-section ps-hero">
        <div className="wrap">
          <div className="ps-hero-grid">
            <div className="ps-hero-main">
              <div className="ps-hero-id">
                <div className="ps-app-icon">
                  <Image src="/app/app-icon.png" alt="EarthPower Customer App Icon" width={160} height={160} priority />
                </div>
                <div className="ps-title-row">
                  <span className="ps-avail">
                    <i aria-hidden="true" /> Now on Google Play
                  </span>
                  <h1 className="ps-app-title">EarthPower Customer</h1>
                  <div className="ps-dev-row">
                    <span className="ps-dev-link">EarthPower</span>
                    <span className="ps-dev-badge">
                      <CheckIcon /> Official BMS Client
                    </span>
                  </div>
                </div>
              </div>

              <p className="ps-hero-lead">
                Live voltage, current, state of charge and cell health for your EarthPower LiFePO4 battery, straight from your phone over Bluetooth.
              </p>

              <div className="ps-get-row" id="download-qr">
                <div className="ps-get-actions">
                  <PlayBadge />
                  <a
                    className="ps-apk-link"
                    href={APP_LINKS.directApk}
                    target="_blank"
                    rel="noopener noreferrer"
                    download="earthpower-customer.apk"
                  >
                    <DownloadIcon /> Or download the APK directly
                  </a>
                </div>
                <div className="ps-qr-chip">
                  <Image src={APP_LINKS.playStoreQr} alt="QR code for the EarthPower Customer app on Google Play" width={96} height={96} priority />
                  <span>
                    <b>Scan to open</b>
                    on Google Play
                  </span>
                </div>
              </div>

              <div className="ps-tags-line">
                <span>Free</span>
                <span>Contains no ads</span>
                <span>In-app diagnostics</span>
                <span>Tools &amp; Utilities</span>
              </div>

              <div className="ps-stats-strip">
                <div className="ps-stat-col">
                  <div className="ps-stat-val">v1.0.4</div>
                  <span className="ps-stat-sub">Latest version</span>
                </div>
                <div className="ps-stat-col">
                  <div className="ps-stat-val">18 MB</div>
                  <span className="ps-stat-sub">Download size</span>
                </div>
                <div className="ps-stat-col">
                  <div className="ps-stat-val"><span className="ps-age-box">3+</span></div>
                  <span className="ps-stat-sub">Rated for 3+</span>
                </div>
                <div className="ps-stat-col">
                  <div className="ps-stat-val">BLE 4.2+</div>
                  <span className="ps-stat-sub">Bluetooth LE</span>
                </div>
              </div>

              <div className="ps-safety-tagline">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" style={{ flexShrink: 0 }}>
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <polyline points="9 12 11 14 15 10" />
                </svg>
                <span>Published by EarthPower · Contains no ads · Free to install</span>
              </div>
            </div>

            <div className="ps-hero-visual">
              <div className="app-showcase-glow" aria-hidden="true" />
              <AppPhone src="/app/screenshot-home-dark.jpg" alt="EarthPower Customer app live telemetry dashboard" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Play Store Screenshots Strip */}
      <section className="wrap">
        <ScreenshotGallery />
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
            Smart Bluetooth monitoring, live telemetry &amp; protection for EarthPower LiFePO4 batteries.
          </p>

          <div className="ps-about-body">
            <p>
              The <strong>EarthPower Customer</strong> mobile application pairs directly over <strong>Bluetooth Low Energy (BLE 4.2+)</strong> with the on-board Battery Management System inside your EarthPower LiFePO4 battery pack. It provides real-time telemetry, individual cell diagnostics, safety alarms, and customer support access.
            </p>
            <p>
              Whether tracking a 48V home inverter battery, managing an electric vehicle pack, or monitoring a solar energy storage rack, EarthPower Customer delivers precision visibility over your pack&apos;s health and operating parameters.
            </p>

            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#202124', marginTop: 12, marginBottom: 4 }}>
              Key Application Features
            </h3>
            <ul style={{ paddingLeft: 22, display: 'grid', gap: 8, margin: 0 }}>
              <li>
                <strong>Live Battery Dashboard:</strong> State of Charge (SOC %) circular dial, instantaneous kW power output/input, pack bus voltage (53.0V), charge/discharge current (11.3A), and internal temperature (31°C).
              </li>
              <li>
                <strong>Dynamic Backup Estimator:</strong> Real-time projection of remaining backup runtime based on active load calculations.
              </li>
              <li>
                <strong>Cell Series Diagnostics:</strong> Millivolt-grade tracking of individual cells in series, with minimum, maximum, and delta balance health indicators.
              </li>
              <li>
                <strong>Safety &amp; Protection Status:</strong> Live monitoring of Charge and Discharge MOSFET gates, high-temperature cutoff alerts, and deep-discharge protection barriers.
              </li>
              <li>
                <strong>Help Centre &amp; Customer Support:</strong> Built-in support chat, complaint registration with attached battery telemetry records, and appointment scheduling.
              </li>
              <li>
                <strong>Customizable Profiles &amp; Themes:</strong> Tailored profiles for Home Inverter, EV, and Solar ESS modes with Dark and Light appearance themes.
              </li>
            </ul>
          </div>

          {/* Play Store Topic Pills */}
          <div className="ps-topic-pills">
            <span className="ps-topic-pill">#Battery Management</span>
            <span className="ps-topic-pill">#LiFePO4 BMS</span>
            <span className="ps-topic-pill">#Bluetooth Telemetry</span>
            <span className="ps-topic-pill">#JK BMS</span>
            <span className="ps-topic-pill">#JBD BMS</span>
            <span className="ps-topic-pill">#Energy Storage</span>
            <span className="ps-topic-pill">#Solar Inverter</span>
            <span className="ps-topic-pill">#Tools &amp; Diagnostics</span>
          </div>

          {/* Play Store Metadata Strip */}
          <div className="ps-meta-strip">
            <div className="ps-meta-item">
              <span className="ps-meta-label">Updated on</span>
              <span className="ps-meta-val">Nov 20, 2026</span>
            </div>
            <div className="ps-meta-item">
              <span className="ps-meta-label">Requires Android</span>
              <span className="ps-meta-val">8.0 and up</span>
            </div>
            <div className="ps-meta-item">
              <span className="ps-meta-label">Distribution</span>
              <span className="ps-meta-val">Google Play &amp; direct APK</span>
            </div>
            <div className="ps-meta-item">
              <span className="ps-meta-label">Offered by</span>
              <span className="ps-meta-val">Earth Power</span>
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
              Safety starts with understanding how developers collect and share your data. Data privacy and security practices may vary based on your use, region, and age. The developer provided this information and may update it over time.
            </p>

            <div className="ps-safety-grid">
              <div className="ps-safety-item">
                <div className="ps-safety-icon">
                  <ShieldIcon />
                </div>
                <div>
                  <div className="ps-safety-item-title">No data shared with third parties</div>
                  <p className="ps-safety-item-desc">
                    The developer states this app doesn&apos;t share user data with other companies or organizations.
                  </p>
                </div>
              </div>

              <div className="ps-safety-item">
                <div className="ps-safety-icon">
                  <ShieldIcon />
                </div>
                <div>
                  <div className="ps-safety-item-title">No personal data or location collected</div>
                  <p className="ps-safety-item-desc">
                    The app streams battery telemetry locally over Bluetooth. It does not track, store, or log GPS coordinates or personal identities.
                  </p>
                </div>
              </div>

              <div className="ps-safety-item">
                <div className="ps-safety-icon">
                  <ShieldIcon />
                </div>
                <div>
                  <div className="ps-safety-item-title">Data is encrypted in transit</div>
                  <p className="ps-safety-item-desc">
                    Your local Bluetooth Low Energy communications are transmitted with encrypted hardware framing.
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

      {/* 7. Install guide: Google Play first, direct APK as the fallback */}
      <section className="ps-install-section">
        <div className="wrap">
          <div className="ps-section-header">
            <h2 className="ps-section-title">Get the app</h2>
          </div>

          <div className="ps-get-card">
            <div>
              <h3>Install from Google Play</h3>
              <p>The easiest way to install and keep the app up to date. Open the listing on your Android phone and tap Install.</p>
              <ol className="ps-play-steps">
                <li>Open Google Play on your phone, or tap the button below.</li>
                <li>Tap <strong>Install</strong> and wait for it to finish.</li>
                <li>Turn on Bluetooth, bring your phone near the battery, and tap it to start live monitoring.</li>
              </ol>
              <PlayBadge />
            </div>
            <div className="ps-get-qr">
              <Image src={APP_LINKS.playStoreQr} alt="QR code for the EarthPower Customer app on Google Play" width={168} height={168} />
              <span>Scan with your phone camera</span>
            </div>
          </div>

          <details className="ps-apk-details">
            <summary>
              <span>Can&apos;t use Google Play? Install the APK directly</span>
              <span className="ps-apk-chev" aria-hidden="true" />
            </summary>

            <div className="ps-steps-grid">
              <div className="ps-step-card">
                <div className="ps-step-num">1</div>
                <h3>Download APK</h3>
                <p>
                  <a className="ps-apk-inline" href={APP_LINKS.directApk} target="_blank" rel="noopener noreferrer" download="earthpower-customer.apk">Download <code>earthpower-customer.apk</code></a> (18 MB) to your phone.
                </p>
              </div>

              <div className="ps-step-card">
                <div className="ps-step-num">2</div>
                <h3>Allow Installation</h3>
                <p>
                  If Android prompts &quot;For your security, your phone is not allowed to install unknown apps&quot;, tap <strong>Settings</strong> and enable <strong>Allow from this source</strong>.
                </p>
              </div>

              <div className="ps-step-card">
                <div className="ps-step-num">3</div>
                <h3>Install Package</h3>
                <p>
                  Tap the downloaded file in your notification drawer or Downloads folder, then select <strong>Install</strong> and <strong>Open</strong>.
                </p>
              </div>

              <div className="ps-step-card">
                <div className="ps-step-num">4</div>
                <h3>Pair Your Battery</h3>
                <p>
                  Turn on Bluetooth on your phone, bring it near your EarthPower battery pack, and tap your battery to begin live monitoring.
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
                <h4>Why does Android display &quot;File might be harmful&quot;?</h4>
                <p>
                  Android shows this standard security alert for any application package downloaded through a web browser instead of an app store. The EarthPower Customer APK is signed by EarthPower and contains no adware or telemetry tracking. Installing from Google Play avoids this prompt.
                </p>
              </div>
            </div>
          </details>
        </div>
      </section>

      {/* 8. Play Store App Support */}
      <section className="ps-support-section">
        <div className="wrap">
          <div className="ps-section-header">
            <h2 className="ps-section-title">App support</h2>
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
              <span className="ps-support-card-label">Support Email</span>
              <span className="ps-support-card-val">
                <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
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
            <FaqAccordion />
          </div>
        </div>
      </section>
    </div>
  )
}
