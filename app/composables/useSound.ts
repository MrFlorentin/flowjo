/**
 * useSound – sons générés via Web Audio API (pas de fichiers externes)
 */
export function useSound() {
  let ctx: AudioContext | null = null

  function getCtx(): AudioContext | null {
    if (!import.meta.client) return null
    if (!ctx) ctx = new AudioContext()
    if (ctx.state === 'suspended') ctx.resume()
    return ctx
  }

  /** Bref sweep de retournement de carte : 300→150 Hz, 60 ms */
  function playFlip() {
    try {
      const c = getCtx()
      if (!c) return
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.connect(gain)
      gain.connect(c.destination)
      osc.type = 'sine'
      osc.frequency.setValueAtTime(300, c.currentTime)
      osc.frequency.exponentialRampToValueAtTime(150, c.currentTime + 0.06)
      gain.gain.setValueAtTime(0.18, c.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.06)
      osc.start(c.currentTime)
      osc.stop(c.currentTime + 0.07)
    } catch {
      /* pas de son si Web Audio indispo */
    }
  }

  /** Son de notification / C'est ton tour : 440 Hz, 200 ms */
  function playBell() {
    try {
      const c = getCtx()
      if (!c) return
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.connect(gain)
      gain.connect(c.destination)
      osc.type = 'sine'
      osc.frequency.setValueAtTime(440, c.currentTime)
      gain.gain.setValueAtTime(0, c.currentTime)
      gain.gain.linearRampToValueAtTime(0.25, c.currentTime + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.2)
      osc.start(c.currentTime)
      osc.stop(c.currentTime + 0.22)
    } catch {}
  }

  /** Arpège de victoire : Do-Mi-Sol-Do (C4-E4-G4-C5), 400 ms */
  function playVictory() {
    try {
      const c = getCtx()
      if (!c) return
      const notes = [261.63, 329.63, 392.0, 523.25]
      notes.forEach((freq, i) => {
        const osc = c.createOscillator()
        const gain = c.createGain()
        osc.connect(gain)
        gain.connect(c.destination)
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(freq, c.currentTime)
        const start = c.currentTime + i * 0.1
        gain.gain.setValueAtTime(0, start)
        gain.gain.linearRampToValueAtTime(0.22, start + 0.02)
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.15)
        osc.start(start)
        osc.stop(start + 0.18)
      })
    } catch {}
  }

  /** Son d'erreur / malus : 300→200 Hz, 150 ms */
  function playError() {
    try {
      const c = getCtx()
      if (!c) return
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.connect(gain)
      gain.connect(c.destination)
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(300, c.currentTime)
      osc.frequency.exponentialRampToValueAtTime(200, c.currentTime + 0.15)
      gain.gain.setValueAtTime(0.15, c.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.15)
      osc.start(c.currentTime)
      osc.stop(c.currentTime + 0.17)
    } catch {}
  }

  return { playFlip, playBell, playVictory, playError }
}
