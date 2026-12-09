import { Pool } from 'pg'
import { serverConfig } from './server-config'

/**
 * Shared PostgreSQL (Neon) pool for the website's API routes.
 *
 * Website-owned tables live in their own `website` schema so they never clash with
 * the Earth Power app's Prisma-managed `public` schema. The app's tables (battery,
 * battery_model, dealer) are only READ for validation.
 */

const globalForDb = globalThis as unknown as { __epPool?: Pool; __epSchemaReady?: Promise<void>; __epSchemaSql?: string }

export function getPool(): Pool {
  if (!serverConfig.databaseUrl) {
    throw new Error('DATABASE_URL is not configured.')
  }
  if (!globalForDb.__epPool) {
    globalForDb.__epPool = new Pool({
      connectionString: serverConfig.databaseUrl,
      max: 3,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
    })
  }
  return globalForDb.__epPool
}

export const WEBSITE_SCHEMA_SQL = `
CREATE SCHEMA IF NOT EXISTS website;

CREATE TABLE IF NOT EXISTS website.contact_enquiries (
  id            TEXT PRIMARY KEY,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  name          TEXT NOT NULL,
  phone         TEXT NOT NULL,
  email         TEXT NOT NULL,
  city          TEXT,
  state         TEXT,
  business_type TEXT NOT NULL,
  model         TEXT,
  message       TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'new',
  notes         TEXT
);
ALTER TABLE website.contact_enquiries ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE website.contact_enquiries ADD COLUMN IF NOT EXISTS state TEXT;
ALTER TABLE website.contact_enquiries ADD COLUMN IF NOT EXISTS enquiry_type TEXT NOT NULL DEFAULT 'contact';
ALTER TABLE website.contact_enquiries ADD COLUMN IF NOT EXISTS business_name TEXT;
ALTER TABLE website.contact_enquiries ADD COLUMN IF NOT EXISTS product_categories TEXT[];
ALTER TABLE website.contact_enquiries ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS contact_enquiries_created_at_idx ON website.contact_enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS contact_enquiries_live_page_idx
  ON website.contact_enquiries (created_at DESC, id DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS contact_enquiries_live_type_page_idx
  ON website.contact_enquiries (enquiry_type, created_at DESC, id DESC) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS contact_enquiries_trash_idx
  ON website.contact_enquiries (deleted_at) WHERE deleted_at IS NOT NULL;

CREATE TABLE IF NOT EXISTS website.warranty_registration (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status            TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  source            TEXT NOT NULL DEFAULT 'website',
  battery_serial    TEXT NOT NULL,
  serial_on_record  BOOLEAN NOT NULL,
  battery_id        UUID,
  model_code        TEXT NOT NULL,
  battery_model_id  UUID,
  customer_name     TEXT NOT NULL,
  customer_phone    TEXT NOT NULL,
  customer_address  TEXT NOT NULL,
  date_of_sale      DATE NOT NULL,
  dealer_code       TEXT NOT NULL,
  dealer_id         UUID,
  invoice_key       TEXT NOT NULL,
  invoice_mime      TEXT NOT NULL,
  invoice_size      INTEGER NOT NULL,
  reviewed_at       TIMESTAMPTZ,
  reject_reason     TEXT,
  notes             TEXT
);
CREATE INDEX IF NOT EXISTS warranty_registration_created_at_idx ON website.warranty_registration (created_at DESC);
CREATE INDEX IF NOT EXISTS warranty_registration_serial_idx ON website.warranty_registration (UPPER(battery_serial));
CREATE UNIQUE INDEX IF NOT EXISTS warranty_registration_one_pending_per_serial
  ON website.warranty_registration (UPPER(battery_serial)) WHERE status = 'pending';
`

/** Creates the website schema/tables once per server instance (idempotent); re-runs if the schema SQL changes. */
export function ensureWebsiteSchema(): Promise<void> {
  if (!globalForDb.__epSchemaReady || globalForDb.__epSchemaSql !== WEBSITE_SCHEMA_SQL) {
    globalForDb.__epSchemaSql = WEBSITE_SCHEMA_SQL
    globalForDb.__epSchemaReady = getPool()
      .query(WEBSITE_SCHEMA_SQL)
      .then(() => undefined)
      .catch((err) => {
        globalForDb.__epSchemaReady = undefined
        throw err
      })
  }
  return globalForDb.__epSchemaReady
}
