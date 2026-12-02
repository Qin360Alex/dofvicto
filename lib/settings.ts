import { cache } from 'react'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { appSettings } from '@/lib/db/schema'
import { DEFAULT_SETTINGS, type AppSettings } from '@/lib/settings-types'
import { isTaxCode } from '@/lib/tax'

const SETTINGS_KEY = 'app'

function merge(stored: unknown): AppSettings {
  const s = (stored && typeof stored === 'object' ? stored : {}) as Partial<Record<keyof AppSettings, object>>
  const out = {} as AppSettings
  for (const section of Object.keys(DEFAULT_SETTINGS) as (keyof AppSettings)[]) {
    out[section] = { ...DEFAULT_SETTINGS[section], ...(s[section] ?? {}) } as never
  }
  if (!isTaxCode(out.tax.defaultTaxCode)) out.tax.defaultTaxCode = DEFAULT_SETTINGS.tax.defaultTaxCode
  return out
}

/** Settings merged over defaults. Cached per request. */
export const getSettings = cache(async (): Promise<AppSettings> => {
  try {
    const [row] = await db.select().from(appSettings).where(eq(appSettings.key, SETTINGS_KEY)).limit(1)
    return merge(row?.value)
  } catch (err) {
    console.error('[settings] falling back to defaults:', err instanceof Error ? err.message : err)
    return merge(null)
  }
})

export async function saveSettings(next: AppSettings): Promise<void> {
  const value = merge(next)
  await db
    .insert(appSettings)
    .values({ key: SETTINGS_KEY, value, updatedAt: new Date() })
    .onConflictDoUpdate({ target: appSettings.key, set: { value, updatedAt: new Date() } })
}
