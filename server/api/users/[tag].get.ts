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
  const tag = getRouterParam(event, 'tag')
  if (!tag) throw createError({ statusCode: 400, message: 'Tag manquant' })

  const [dbUser] = await db
    .select({ id: user.id, username: user.username, animalTag: user.animalTag })
    .from(user)
    .where(eq(user.animalTag, tag))

  if (!dbUser) throw createError({ statusCode: 404, message: 'Joueur introuvable' })

  const userId = dbUser.id

  const selectStats = {
    gamesPlayed: sql<number>`COUNT(*)`,
    wins: sql<number>`SUM(${gameResult.isWinner})`,
    avgScore: sql<number>`ROUND(AVG(${gameResult.totalScore}), 1)`,
    bestScore: sql<number>`MIN(${gameResult.totalScore})`,
  }

  const [allStats, soloStats, onlineStats] = await Promise.all([
    db.select(selectStats).from(gameResult).where(eq(gameResult.userId, userId)),
    db
      .select(selectStats)
      .from(gameResult)
      .where(sql`${gameResult.userId} = ${userId} AND ${gameResult.gameMode} = 'solo'`),
    db
      .select(selectStats)
      .from(gameResult)
      .where(sql`${gameResult.userId} = ${userId} AND ${gameResult.gameMode} = 'online'`),
  ])

  return {
    user: {
      animalTag: dbUser.animalTag,
      username: dbUser.username,
    },
    stats: {
      all: buildStatsBlock(allStats),
      solo: buildStatsBlock(soloStats),
      online: buildStatsBlock(onlineStats),
    },
  }
})
