import 'dotenv/config'
import { db } from '../server/db/index'

async function main() {
  const result = await db.execute('SHOW COLUMNS FROM `user` LIKE "username"')
  console.log('username column:', JSON.stringify(result[0], null, 2))
  process.exit(0)
}

main().catch((err) => {
  console.error('Error:', err)
  process.exit(1)
})
