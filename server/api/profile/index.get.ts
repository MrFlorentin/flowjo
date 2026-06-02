import { auth } from '../../utils/auth'
import { db } from '../../db/index'
import { user, gameResult } from '../../db/schema'
import { sql, eq, desc } from 'drizzle-orm'

function buildStatsBlock(
  rows: { gamesPlayed: number; wins: number; avgScore: number; bestScore: number | null }[],
) {
  const r = rows[0]
  const gamesPlayed = Number(r?.gamesPlayed ?? 0)
  const wins = Number(r?.wins ?? 0)
  return {
    gamesPlayed,
    wins,
    winRate: gamesPlayed > 0 ? Math.round((wins / gamesPlayed) * 100) : 0,
    avgScore: Number(r?.avgScore ?? 0),
    bestScore: r?.bestScore != null ? Number(r.bestScore) : null,
  }
}

export default defineEventHandler(async (event) => {
  const session = await auth.api.getSession({ headers: event.headers })
  if (!session?.user) {
    throw createError({ statusCode: 401, message: 'Non authentifié' })
  }

  const userId = session.user.id

  // Récupérer le pseudo depuis la table user
  const [dbUser] = await db
    .select({ username: user.username, animalTag: user.animalTag })
    .from(user)
    .where(eq(user.id, userId))

  const selectStats = {
    gamesPlayed: sql<number>`COUNT(*)`,
    wins: sql<number>`SUM(${gameResult.isWinner})`,
    avgScore: sql<number>`ROUND(AVG(${gameResult.totalScore}), 1)`,
    bestScore: sql<number>`MIN(${gameResult.totalScore})`,
  }

  // Agrégats globaux
  const allStats = await db
    .select(selectStats)
    .from(gameResult)
    .where(eq(gameResult.userId, userId))

  // Stats solo (vs IA uniquement)
  const soloStats = await db
    .select(selectStats)
    .from(gameResult)
    .where(sql`${gameResult.userId} = ${userId} AND ${gameResult.gameMode} = 'solo'`)

  // Stats multijoueur
  const onlineStats = await db
    .select(selectStats)
    .from(gameResult)
    .where(sql`${gameResult.userId} = ${userId} AND ${gameResult.gameMode} = 'online'`)

  // 20 dernières parties
  const recentGames = await db
    .select({
      id: gameResult.id,
      totalScore: gameResult.totalScore,
      isWinner: gameResult.isWinner,
      rounds: gameResult.rounds,
      gameMode: gameResult.gameMode,
      playedAt: gameResult.playedAt,
    })
    .from(gameResult)
    .where(eq(gameResult.userId, userId))
    .orderBy(desc(gameResult.playedAt))
    .limit(20)

  return {
    user: {
      id: session.user.id,
      name: session.user.name,
      image: session.user.image,
      username: dbUser?.username ?? null,
      animalTag: dbUser?.animalTag ?? null,
    },
    stats: {
      all: buildStatsBlock(allStats),
      solo: buildStatsBlock(soloStats),
      online: buildStatsBlock(onlineStats),
    },
    recentGames,
  }
})
