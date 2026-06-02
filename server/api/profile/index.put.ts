import { auth } from '../../utils/auth'
import { db } from '../../db/index'
import { user } from '../../db/schema'
import { eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await auth.api.getSession({ headers: event.headers })
  if (!session?.user) {
    throw createError({ statusCode: 401, message: 'Non authentifié' })
  }

  const body = await readBody<{ pseudo: string }>(event)
  const pseudo = (body.pseudo ?? '')
    .replace(/[<>&"'\\]/g, '')
    .trim()
    .slice(0, 20)

  if (!pseudo || pseudo.length < 2) {
    throw createError({ statusCode: 400, message: 'Pseudo invalide (2–20 caractères)' })
  }

  await db.update(user).set({ username: pseudo }).where(eq(user.id, session.user.id))

  return { ok: true }
})
