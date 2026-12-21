import type { Metadata } from 'next'
import { AppView } from './AppView'
import './app.css'

export const metadata: Metadata = {
  title: 'EarthPower Mobile Applications — Customer & Dealer App | Official Portal',
  description:
    'Explore EarthPower mobile applications: get the Customer App for live Bluetooth BMS monitoring or the Dealer App for battery registration and shipments. Both are on Google Play.',
  openGraph: {
    title: 'EarthPower Mobile Applications — Customer & Dealer App',
    description:
      'Smart Bluetooth monitoring, live telemetry & protection for EarthPower LiFePO4 batteries. Get the Customer App and the Dealer App on Google Play.',
    images: ['/app/brand-lockup.png'],
  },
}

export default function AppPage() {
  return <AppView />
}
