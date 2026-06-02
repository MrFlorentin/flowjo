import 'dotenv/config'
import { db } from '../server/db/index'

async function main() {
  // Créer la table friendship si elle n'existe pas
  try {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS \`friendship\` (
        \`id\`           VARCHAR(36)  NOT NULL PRIMARY KEY,
        \`requester_id\` VARCHAR(36)  NOT NULL,
        \`receiver_id\`  VARCHAR(36)  NOT NULL,
        \`status\`       VARCHAR(16)  NOT NULL DEFAULT 'pending',
        \`created_at\`   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT \`friendship_requester_fk\` FOREIGN KEY (\`requester_id\`) REFERENCES \`user\` (\`id\`) ON DELETE CASCADE,
        CONSTRAINT \`friendship_receiver_fk\`  FOREIGN KEY (\`receiver_id\`)  REFERENCES \`user\` (\`id\`) ON DELETE CASCADE
      )
    `)
    console.log('✅ Table friendship créée (ou déjà présente)')
  } catch (e: any) {
    console.error('❌ Erreur :', e?.message ?? e)
    process.exit(1)
  }

  console.log('✅ Migration friendship terminée')
  process.exit(0)
}

main()
