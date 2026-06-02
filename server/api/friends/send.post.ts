import { auth } from '../../utils/auth'
import { db } from '../../db/index'
import { user, friendship } from '../../db/schema'
import { sql, eq, or, and } from 'drizzle-orm'
import { randomUUID } from 'crypto'

export default defineEventHandler(async (event) => {
  const session = await auth.api.getSession({ headers: event.headers })
  if (!session?.user) throw createError({ statusCode: 401, message: 'Non authentifié' })

  const body = await readBody<{ targetTag: string }>(event)
  if (!body?.targetTag) throw createError({ statusCode: 400, message: 'Tag manquant' })

  const userId = session.user.id

  // Trouver la cible par son animalTag
  const [target] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.animalTag, body.targetTag.trim()))

  if (!target) throw createError({ statusCode: 404, message: 'Joueur introuvable' })
  if (target.id === userId)
    throw createError({ statusCode: 400, message: "Tu ne peux pas t'ajouter toi-même" })

  // Vérifier qu'il n'y a pas déjà une relation
  const [existing] = await db
    .select({ id: friendship.id, status: friendship.status })
    .from(friendship)
    .where(
      or(
        and(eq(friendship.requesterId, userId), eq(friendship.receiverId, target.id)),
        and(eq(friendship.requesterId, target.id), eq(friendship.receiverId, userId)),
      ),
    )

  if (existing) {
    if (existing.status === 'accepted') throw createError({ statusCode: 409, message: 'Déjà ami' })
    throw createError({ statusCode: 409, message: 'Demande déjà envoyée' })
  }

  const id = randomUUID()
  await db
    .insert(friendship)
    .values({ id, requesterId: userId, receiverId: target.id, status: 'pending' })

  return { ok: true }
})
