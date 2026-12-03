/**
 * SERVER-ONLY configuration, read from environment variables.
 *
 * Locally these come from `.env.local` (gitignored); in production set them in
 * Vercel → Project → Settings → Environment Variables. See `.env.example`.
 *
 * Never import this file from a client component ('use client').
 */

if (typeof window !== 'undefined') {
  throw new Error('lib/server-config must never be imported in the browser')
}

const env = (k: string): string => (process.env[k] ?? '').trim()

const r2AccountId = env('R2_ACCOUNT_ID')
const r2Endpoint = (
  env('R2_ENDPOINT') || (r2AccountId ? `https://${r2AccountId}.r2.cloudflarestorage.com` : '')
).replace(/\/+$/, '')

export const serverConfig = {
  databaseUrl: env('DATABASE_URL'),
  directUrl: env('DIRECT_URL'),
  r2: {
    accountId: r2AccountId,
    accessKeyId: env('R2_ACCESS_KEY_ID'),
    secretAccessKey: env('R2_SECRET_ACCESS_KEY'),
    bucket: env('R2_BUCKET_NAME'),
    endpoint: r2Endpoint,
    publicUrl: env('R2_PUBLIC_URL').replace(/\/+$/, ''),
    region: env('R2_REGION') || 'auto',
  },
  admin: {
    password: env('ADMIN_PASSWORD'),
    sessionSecret: env('ADMIN_SESSION_SECRET'),
  },
}
