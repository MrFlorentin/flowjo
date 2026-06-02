import { generateRoomCode, createRoom, getRoom } from '../../utils/rooms'

export default defineEventHandler(async (event) => {
  const body = await readBody<{
    playerName: string
    playerId: string
    maxPlayers?: number
    aiCount?: number
    maxScore?: number
    mode?: string
  }>(event)

  // Validation
  const name = (body.playerName ?? '')
    .replace(/[<>&"']/g, '')
    .trim()
    .slice(0, 20)
  if (!name) {
    throw createError({ statusCode: 400, message: 'Prénom requis.' })
  }

  const playerId = (body.playerId ?? '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64)
  if (!playerId) {
    throw createError({ statusCode: 400, message: 'playerId requis.' })
  }

  const maxPlayers = Math.min(Math.max(Number(body.maxPlayers ?? 6), 2), 8)
  const maxScore = Math.min(Math.max(Number(body.maxScore ?? 100), 50), 200)
  const mode = body.mode === 'joker-maudit' ? 'joker-maudit' : 'classic'

  const code = generateRoomCode()
  createRoom(code, playerId, name, {
    maxPlayers,
    maxScore,
    aiCount: 0, // les IA sont ajoutées via WS
    mode,
  })

  return { code }
})
