import { auth } from '../../../utils/auth'
import { db } from '../../../db/index'
import { friendship } from '../../../db/schema'
import { eq, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await auth.api.getSession({ headers: event.headers })
  if (!session?.user) throw createError({ statusCode: 401, message: 'Non authentifié' })

  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: 'ID manquant' })

  const [req] = await db
    .select({ receiverId: friendship.receiverId })
    .from(friendship)
    .where(and(eq(friendship.id, id), eq(friendship.status, 'pending')))

  if (!req) throw createError({ statusCode: 404, message: 'Demande introuvable' })
  if (req.receiverId !== session.user.id)
    throw createError({ statusCode: 403, message: 'Interdit' })

  await db.update(friendship).set({ status: 'accepted' }).where(eq(friendship.id, id))

  return { ok: true }
})
