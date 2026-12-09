'use client'

import { usePathname } from 'next/navigation'
import { Toaster } from 'react-hot-toast'

export default function ClientProviders({
  children,
  header,
  footer,
}: {
  children: React.ReactNode
  header?: React.ReactNode
  footer?: React.ReactNode
}) {
  const pathname = usePathname() || '/'
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/')

  return (
    <>
      {!isAdmin && header}
      <main id="main" tabIndex={-1} className="relative flex-1">
        {children}
      </main>
      {!isAdmin && footer}
      <Toaster
        position="bottom-right"
        toastOptions={
          isAdmin
            ? {
                style: {
                  background: '#0b2416',
                  color: '#eef4ef',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '12px',
                  fontSize: '0.88rem',
                  boxShadow: '0 18px 40px -16px rgba(0,0,0,0.85)',
                },
                success: { iconTheme: { primary: '#4ade80', secondary: '#03140a' } },
                error: { iconTheme: { primary: '#ff8a73', secondary: '#03140a' } },
              }
            : undefined
        }
      />
    </>
  )
}
