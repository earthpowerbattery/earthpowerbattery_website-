import { APP_LINKS } from '@/lib/site'

/** "Get it on Google Play" button linking to the customer app listing. */
export default function PlayBadge({
  className = '',
  href = APP_LINKS.playStore,
  label = 'Get EarthPower Customer on Google Play',
}: {
  className?: string
  href?: string
  label?: string
}) {
  return (
    <a
      className={`play-badge ${className}`.trim()}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
    >
      <svg viewBox="0 0 40 44" width="28" height="31" aria-hidden="true" focusable="false">
        <path fill="#00C3FF" d="M1.6 1.4 22 22 1.6 42.6C.6 42 0 41 0 39.6V4.4C0 3 .6 2 1.6 1.4Z" />
        <path fill="#00F076" d="M28 16 22 22 1.6 1.4C2.6.8 3.8.8 5 1.5L28 16Z" />
        <path fill="#FF3A44" d="M28 28 5 42.5c-1.2.7-2.4.7-3.4.1L22 22l6 6Z" />
        <path fill="#FFD500" d="m36.6 20.4-8.6-4.4-6 6 6 6 8.6-4.6c2-1.2 2-3.8 0-5Z" />
      </svg>
      <span>
        <small>GET IT ON</small>
        <b>Google Play</b>
      </span>
    </a>
  )
}
