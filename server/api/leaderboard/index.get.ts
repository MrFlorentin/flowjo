import { db } from '../../db/index'
import { user, gameResult } from '../../db/schema'
import { sql, eq } from 'drizzle-orm'
import { computeXp, getLevelInfo } from '../../../app/utils/xp'

export default defineEventHandler(async () => {
  const rows = await db
    .select({
      id: user.id,
      name: user.name,
      username: user.username,
      animalTag: user.animalTag,
      image: user.image,
      gamesPlayed: sql<number>`COUNT(${gameResult.id})`.as('games_played'),
      wins: sql<number>`SUM(${gameResult.isWinner})`.as('wins'),
      avgScore: sql<number>`ROUND(AVG(${gameResult.totalScore}), 1)`.as('avg_score'),
      bestScore: sql<number>`MIN(${gameResult.totalScore})`.as('best_score'),
    })
    .from(user)
    .innerJoin(gameResult, eq(gameResult.userId, user.id))
    .groupBy(user.id, user.name, user.username, user.animalTag, user.image)
    .orderBy(
      sql`SUM(${gameResult.isWinner}) / COUNT(${gameResult.id}) DESC`,
      sql`ROUND(AVG(${gameResult.totalScore}), 1) ASC`,
    )
    .limit(50)

  return rows.map((r, i) => {
    const gp = Number(r.gamesPlayed),
      w = Number(r.wins),
      bs = r.bestScore != null ? Number(r.bestScore) : null
    const xp = computeXp(gp, w, bs)
    const lvl = getLevelInfo(xp)
    return {
      rank: i + 1,
      id: r.id,
      name: r.username ?? r.name,
      animalTag: r.animalTag,
      image: r.image,
      gamesPlayed: gp,
      wins: w,
      winRate: gp > 0 ? Math.round((w / gp) * 100) : 0,
      avgScore: Number(r.avgScore),
      bestScore: Number(r.bestScore),
      level: lvl.level,
      levelName: lvl.name,
      levelEmoji: lvl.icon,
    }
  })
})
