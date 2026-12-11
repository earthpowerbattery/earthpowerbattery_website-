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
        containerClassName={isAdmin ? 'adm-toaster' : undefined}
        toastOptions={
          isAdmin
            ? {
                style: {
                  background: '#FFFFFF',
                  color: '#0E1A13',
                  border: '1px solid #DDE2DA',
                  borderRadius: '4px',
                  fontSize: '0.88rem',
                  boxShadow: '0 1px 2px rgba(11,31,20,.06), 0 12px 30px -12px rgba(11,31,20,.25)',
                },
                success: { iconTheme: { primary: '#1F7A2E', secondary: '#FFFFFF' } },
                error: { iconTheme: { primary: '#C4412F', secondary: '#FFFFFF' } },
              }
            : undefined
        }
      />
    </>
  )
}
