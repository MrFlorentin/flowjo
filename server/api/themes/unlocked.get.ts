import { auth } from '../../utils/auth'
import { db } from '../../db/index'
import { gameResult } from '../../db/schema'
import { sql, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const session = await auth.api.getSession({ headers: event.headers })

  if (!session?.user?.id) {
    return { unlocked: ['flamme'], gamesPlayed: 0, wins: 0, bestScore: null as number | null }
  }

  const userId = session.user.id

  const [stats] = await db
    .select({
      gamesPlayed: sql<number>`COUNT(*)`,
      wins: sql<number>`SUM(${gameResult.isWinner})`,
      bestScore: sql<number>`MIN(${gameResult.totalScore})`,
    })
    .from(gameResult)
    .where(eq(gameResult.userId, userId))

  const gamesPlayed = Number(stats?.gamesPlayed ?? 0)
  const wins = Number(stats?.wins ?? 0)
  const bestScore = stats?.bestScore != null ? Number(stats.bestScore) : null

  const unlocked: string[] = ['flamme']
  if (gamesPlayed >= 5) unlocked.push('ocean')
  if (wins >= 3) unlocked.push('foret')
  if (gamesPlayed >= 20) unlocked.push('cosmos')
  if (bestScore !== null && bestScore <= 10) unlocked.push('soleil')

  return { unlocked, gamesPlayed, wins, bestScore }
})
