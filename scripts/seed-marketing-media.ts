/**
 * Copy visuals/ → public/brand/, upload to Cloudinary, seed marketing_media_slots.
 * Run: pnpm db:seed-marketing
 */
import { config } from 'dotenv'
import { existsSync, mkdirSync, copyFileSync, readFileSync } from 'fs'
import { join } from 'path'
import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import { marketingMediaSlots } from '../lib/db/schema'
import { MARKETING_SLOT_DEFINITIONS } from '../lib/marketing-media-slots'
import { isCloudinaryConfigured, uploadMarketingAsset } from '../lib/cloudinary'

config({ path: '.env.local' })

const root = process.cwd()
const visualsDir = join(root, 'visuals')
const brandDir = join(root, 'public', 'brand')

const MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL missing')
    process.exit(1)
  }

  mkdirSync(brandDir, { recursive: true })

  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
  const db = drizzle(pool)

  const cloudinary = isCloudinaryConfigured()
  console.log(cloudinary ? 'Cloudinary: configured — uploading assets' : 'Cloudinary: skip upload (not configured)')

  for (const def of MARKETING_SLOT_DEFINITIONS) {
    let url = def.defaultLocal
    let cloudinaryPublicId = def.cloudinaryId

    if (def.sourceFile) {
      const sourcePath = join(visualsDir, def.sourceFile)
      if (!existsSync(sourcePath)) {
        console.warn(`  skip ${def.slot}: missing ${def.sourceFile}`)
        continue
      }

      if (def.mediaType === 'image' && def.defaultLocal) {
        const dest = join(root, 'public', def.defaultLocal.replace(/^\//, ''))
        mkdirSync(join(dest, '..'), { recursive: true })
        copyFileSync(sourcePath, dest)
        console.log(`  copied → ${def.defaultLocal}`)
      }

      if (cloudinary) {
        const ext = def.sourceFile.slice(def.sourceFile.lastIndexOf('.'))
        const mime = MIME[ext] ?? 'application/octet-stream'
        const buffer = readFileSync(sourcePath)
        try {
          const uploaded = await uploadMarketingAsset(
            buffer,
            def.cloudinaryId,
            def.mediaType,
            mime,
          )
          url = uploaded.url
          cloudinaryPublicId = uploaded.publicId
          console.log(`  uploaded ${def.slot} → ${uploaded.publicId}`)
        } catch (err) {
          console.error(`  upload failed ${def.slot}:`, err)
        }
      }
    }

    await db
      .insert(marketingMediaSlots)
      .values({
        slot: def.slot,
        label: def.label,
        description: def.description,
        usageHint: def.usageHint,
        mediaType: def.mediaType,
        url,
        cloudinaryPublicId,
        alt: def.defaultAlt,
        sortOrder: def.sortOrder,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: marketingMediaSlots.slot,
        set: {
          url,
          cloudinaryPublicId,
          alt: def.defaultAlt,
          updatedAt: new Date(),
        },
      })
  }

  await pool.end()
  console.log('\nMarketing media seeded. Set NEXT_PUBLIC_CLOUDINARY_MARKETING_VIDEO=dofvicto/marketing/videos/dofvic-film if using env fallback.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
