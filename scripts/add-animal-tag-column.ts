import 'dotenv/config'
import { db } from '../server/db/index'
import { user } from '../server/db/schema'
import { isNull } from 'drizzle-orm'
import { generateAnimalTag } from '../server/utils/animalTag'

async function main() {
  // 1. Ajouter la colonne si elle n'existe pas
  try {
    await db.execute('ALTER TABLE `user` ADD COLUMN `animal_tag` VARCHAR(64) UNIQUE')
    console.log('✅ Colonne animal_tag ajoutée')
  } catch (e: any) {
    if (e?.message?.includes('Duplicate column name') || e?.message?.includes('already exists')) {
      console.log('ℹ️  Colonne animal_tag déjà présente')
    } else {
      throw e
    }
  }

  // 2. Backfill : générer un tag pour les utilisateurs qui n'en ont pas
  const users = await db.select({ id: user.id }).from(user).where(isNull(user.animalTag))
  console.log(`🔄 ${users.length} utilisateur(s) sans tag à backfiller`)

  for (const u of users) {
    let tag: string | null = null
    for (let attempt = 0; attempt < 10; attempt++) {
      tag = generateAnimalTag()
      try {
        await db.execute(`UPDATE \`user\` SET \`animal_tag\` = '${tag}' WHERE \`id\` = '${u.id}'`)
        console.log(`  ✅ ${u.id} → ${tag}`)
        break
      } catch {
        console.log(`  ⚠️  Collision sur ${tag}, nouvel essai…`)
        tag = null
      }
    }
    if (!tag) console.error(`  ❌ Impossible de générer un tag pour ${u.id}`)
  }

  console.log('✅ Migration terminée')
  process.exit(0)
}

main().catch((err) => {
  console.error('Erreur:', err)
  process.exit(1)
})
