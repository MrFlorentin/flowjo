import { auth } from '../../../utils/auth'
import { db } from '../../../db/index'
import { friendship } from '../../../db/schema'
import { eq, and, or } from 'drizzle-orm'

/** Supprime un ami ou refuse une demande */
export default defineEventHandler(async (event) => {
  const session = await auth.api.getSession({ headers: event.headers })
  if (!session?.user) throw createError({ statusCode: 401, message: 'Non authentifié' })

  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: 'ID manquant' })

  const userId = session.user.id

  const [row] = await db
    .select({ requesterId: friendship.requesterId, receiverId: friendship.receiverId })
    .from(friendship)
    .where(eq(friendship.id, id))

  if (!row) throw createError({ statusCode: 404, message: 'Relation introuvable' })
  if (row.requesterId !== userId && row.receiverId !== userId) {
    throw createError({ statusCode: 403, message: 'Interdit' })
  }

  await db.delete(friendship).where(eq(friendship.id, id))

  return { ok: true }
})
