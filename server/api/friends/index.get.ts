import { auth } from '../../utils/auth'
import { db } from '../../db/index'
import { user, friendship } from '../../db/schema'
import { sql, eq, or, and } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await auth.api.getSession({ headers: event.headers })
  if (!session?.user) throw createError({ statusCode: 401, message: 'Non authentifié' })

  const userId = session.user.id

  const rows = await db
    .select({
      friendshipId: friendship.id,
      friendId: sql<string>`IF(${friendship.requesterId} = ${userId}, ${friendship.receiverId}, ${friendship.requesterId})`,
      username: user.username,
      animalTag: user.animalTag,
      image: user.image,
    })
    .from(friendship)
    .innerJoin(
      user,
      sql`${user.id} = IF(${friendship.requesterId} = ${userId}, ${friendship.receiverId}, ${friendship.requesterId})`,
    )
    .where(
      and(
        eq(friendship.status, 'accepted'),
        or(eq(friendship.requesterId, userId), eq(friendship.receiverId, userId)),
      ),
    )

  return rows.map((r) => ({
    friendshipId: r.friendshipId,
    id: r.friendId,
    name: r.username ?? r.animalTag ?? 'Joueur',
    animalTag: r.animalTag,
    image: r.image,
  }))
})
