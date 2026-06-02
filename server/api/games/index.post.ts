import { auth } from '../../utils/auth'
import { db } from '../../db/index'
import { gameResult } from '../../db/schema'

export default defineEventHandler(async (event) => {
  const session = await auth.api.getSession({ headers: event.headers })
  if (!session?.user) {
    throw createError({ statusCode: 401, message: 'Non authentifié' })
  }

  const body = await readBody<{
    totalScore: number
    isWinner: boolean
    rounds: number
    gameMode?: string
  }>(event)

  if (typeof body.totalScore !== 'number' || typeof body.rounds !== 'number') {
    throw createError({ statusCode: 400, message: 'Paramètres invalides' })
  }

  await db.insert(gameResult).values({
    id: crypto.randomUUID(),
    userId: session.user.id,
    totalScore: body.totalScore,
    isWinner: body.isWinner ?? false,
    rounds: body.rounds,
    gameMode: body.gameMode === 'solo' ? 'solo' : 'online',
  })

  return { ok: true }
})
