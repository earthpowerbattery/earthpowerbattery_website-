import { ScreenshotGallery, type ScreenshotItem } from './ScreenshotGallery'

const DEALER_SCREENSHOTS: ScreenshotItem[] = [
  {
    id: 'login',
    src: '/app/dealer-login.jpg',
    title: 'Dealer Sign-in',
    description: 'Sign in with the phone number or email and password issued by EarthPower or your distributor. A forgot-password option and a built-in "how it works" guide are one tap away.',
    caption: 'Phone or email + password · Forgot password · How it works',
    badge: 'Sign in',
  },
  {
    id: 'registrations',
    src: '/app/dealer-registrations.jpg',
    title: 'My Registrations',
    description: 'Every battery your store has registered, with serial number, customer, model, date of sale and sync status. Search by serial, name or mobile, and see at a glance when a shipment is waiting for receipt.',
    caption: 'Search by serial, name or mobile · Synced status · Shipment alerts',
    badge: 'Registrations',
  },
  {
    id: 'register-sale',
    src: '/app/dealer-register-sale.jpg',
    title: 'Register a Sale',
    description: 'A three-step form: scan the EarthPower label for the battery identity, optionally scan the BMS QR to link its MAC address, then capture the customer and sale details.',
    caption: 'Scan label · Scan BMS QR · Customer & sale details',
    badge: 'Point of sale',
  },
  {
    id: 'shipments',
    src: '/app/dealer-shipments.jpg',
    title: 'Shipments',
    description: 'Incoming consignments with order number, models, quantities and status. Open a shipment that is awaiting receipt to confirm what arrived.',
    caption: 'Order number · Models & quantities · Awaiting receipt / Received',
    badge: 'Logistics',
  },
  {
    id: 'messages',
    src: '/app/dealer-messages.jpg',
    title: 'Messages',
    description: 'Notifications from EarthPower, such as a new shipment on its way and a reminder to confirm when it arrives. Unread messages are highlighted.',
    caption: 'Shipment notices · Unread highlights',
    badge: 'Notifications',
  },
  {
    id: 'settings',
    src: '/app/dealer-settings.jpg',
    title: 'Settings',
    description: 'Choose a System, Light or Dark appearance, change your password, sign out, and open the in-app guide to how EarthPower Dealer works.',
    caption: 'System / Light / Dark · Change password · Sign out',
    badge: 'Settings',
  },
]

export function DealerScreenshotGallery() {
  return <ScreenshotGallery items={DEALER_SCREENSHOTS} id="dealer-screenshots" ariaLabel="Dealer App screenshot gallery" />
}
