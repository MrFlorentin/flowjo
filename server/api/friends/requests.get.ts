import { auth } from '../../utils/auth'
import { db } from '../../db/index'
import { user, friendship } from '../../db/schema'
import { sql, eq } from 'drizzle-orm'

/** Demandes d'amitié reçues en attente */
export default defineEventHandler(async (event) => {
  const session = await auth.api.getSession({ headers: event.headers })
  if (!session?.user) throw createError({ statusCode: 401, message: 'Non authentifié' })

  const userId = session.user.id

  const rows = await db
    .select({
      friendshipId: friendship.id,
      requesterId: friendship.requesterId,
      username: user.username,
      animalTag: user.animalTag,
      image: user.image,
    })
    .from(friendship)
    .innerJoin(user, eq(user.id, friendship.requesterId))
    .where(sql`${friendship.receiverId} = ${userId} AND ${friendship.status} = 'pending'`)

  return rows.map((r) => ({
    friendshipId: r.friendshipId,
    id: r.requesterId,
    name: r.username ?? r.animalTag ?? 'Joueur',
    animalTag: r.animalTag,
    image: r.image,
  }))
})
