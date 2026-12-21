/** Official company details (Website Changes.pdf, items 1 & 2). Single source of truth. */
export const SITE = {
  name: 'Earth Power',
  legalName: 'Earth Power Battery',
  email: 'contact@earthpowerbattery.com',
  phone: '+91 11414 35047',
  phoneHref: 'tel:+911141435047',
  address: 'G-960, DSIIDC Industrial Area Narela, New Delhi – 110040',
  addressShort: 'Narela, New Delhi',
  hours: 'Monday–Friday, 10:00 AM – 5:00 PM',
  url: 'https://www.earthpowerbattery.com',
} as const

/** Downloadable BESS company catalogue (PDF in /public/catalogues). */
export const BESS_CATALOGUE = {
  href: '/catalogues/EarthPower-BESS-Catalogue.pdf',
  fileName: 'EarthPower BESS Catalogue.pdf',
  title: 'BESS Catalogue',
} as const

export const MAP_URL =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent('G-960, DSIIDC Industrial Area Narela, New Delhi – 110040')

/**
 * App download links.
 */
export const APP_LINKS = {
  customer: 'https://pub-cc0109618c354dc782a659bd3b0589bb.r2.dev/earthpower-customer.apk',
  dealer: '',
  directApk: 'https://pub-cc0109618c354dc782a659bd3b0589bb.r2.dev/earthpower-customer.apk',
  packageId: 'com.earthpowerbattery.customer_app',
  /** Google Play listing for the customer app. */
  playStore: 'https://play.google.com/store/apps/details?id=com.earthpowerbattery.customer_app',
  playStoreQr: '/app/qr-play-store.png',
  /** Google Play listing for the dealer app. */
  dealerPlayStore: 'https://play.google.com/store/apps/details?id=com.earthpowerbattery.dealer_app',
  dealerPlayStoreQr: '/app/qr-play-store-dealer.png',
} as const

export const NAV = [
  { name: 'Home', href: '/' },
  { name: 'Products', href: '/products' },
  { name: 'Technology', href: '/technology' },
  { name: 'About Us', href: '/about' },
  { name: 'App', href: '/app' },
  { name: 'Warranty', href: '/warranty' },
  { name: 'FAQ', href: '/faq' },
  { name: 'Dealers', href: '/dealer' },
  { name: 'Contact', href: '/contact' },
] as const
