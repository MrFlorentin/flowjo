#!/usr/bin/env node
// Génère les icônes PWA (192×192 et 512×512) — DA fidèle au logo du site
// 3 cartes en éventail : verte (2) · rose/★ centre · ambre (7)
const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')
const os = require('os')

const outDir = path.join(__dirname, '../public/icons')
fs.mkdirSync(outDir, { recursive: true })

/**
 * Retourne une étoile à 5 branches centrée sur (cx, cy) avec rayon outer ro et inner ri
 */
function starPath(cx, cy, ro, ri) {
  const pts = []
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2
    const r = i % 2 === 0 ? ro : ri
    pts.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`)
  }
  return `M ${pts.join(' L ')} Z`
}

function makeSvg(size) {
  const S = size
  const pad = S * 0.06

  // Dimensions d'une carte
  const cw = S * 0.3 // largeur carte latérale
  const ch = S * 0.44 // hauteur carte latérale
  const cwr = S * 0.06 // rayon coins

  // Carte centrale (un peu plus grande)
  const ccw = S * 0.35
  const cch = S * 0.51

  // Centres
  const cy = S * 0.52 // centre vertical des cartes
  const leftX = S * 0.3
  const rightX = S * 0.7
  const midX = S * 0.5

  // Ombre douce commune
  const shadowY = S * 0.02

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">
  <defs>
    <!-- Fond blanc chaud -->
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff7ed"/>
      <stop offset="100%" stop-color="#fef3c7"/>
    </linearGradient>
    <!-- Carte verte -->
    <linearGradient id="gcard" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#34d399"/>
      <stop offset="100%" stop-color="#059669"/>
    </linearGradient>
    <!-- Carte rose (centrale) -->
    <linearGradient id="pcard" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fb7185"/>
      <stop offset="100%" stop-color="#db2777"/>
    </linearGradient>
    <!-- Carte ambre -->
    <linearGradient id="acard" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="100%" stop-color="#f97316"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="${S * 0.015}" stdDeviation="${S * 0.02}" flood-color="rgba(0,0,0,0.18)"/>
    </filter>
  </defs>

  <!-- Fond arrondi -->
  <rect width="${S}" height="${S}" rx="${S * 0.22}" ry="${S * 0.22}" fill="url(#bg)"/>

  <!-- ── Carte gauche (verte, -6°) ── -->
  <g transform="rotate(-6, ${leftX}, ${cy})" filter="url(#shadow)">
    <rect x="${leftX - cw / 2}" y="${cy - ch / 2}" width="${cw}" height="${ch}"
          rx="${cwr}" ry="${cwr}" fill="url(#gcard)"/>
    <text x="${leftX}" y="${cy + ch * 0.07}"
          font-family="Arial Black, Arial, sans-serif" font-weight="900"
          font-size="${cw * 0.62}" fill="white" opacity="0.95"
          text-anchor="middle" dominant-baseline="middle">2</text>
  </g>

  <!-- ── Carte droite (ambre, +6°) ── -->
  <g transform="rotate(6, ${rightX}, ${cy})" filter="url(#shadow)">
    <rect x="${rightX - cw / 2}" y="${cy - ch / 2}" width="${cw}" height="${ch}"
          rx="${cwr}" ry="${cwr}" fill="url(#acard)"/>
    <text x="${rightX}" y="${cy + ch * 0.07}"
          font-family="Arial Black, Arial, sans-serif" font-weight="900"
          font-size="${cw * 0.62}" fill="white" opacity="0.95"
          text-anchor="middle" dominant-baseline="middle">7</text>
  </g>

  <!-- ── Carte centrale (rose, légère élévation) ── -->
  <g transform="translate(0, ${-S * 0.025})" filter="url(#shadow)">
    <rect x="${midX - ccw / 2}" y="${cy - cch / 2}" width="${ccw}" height="${cch}"
          rx="${cwr * 1.1}" ry="${cwr * 1.1}" fill="url(#pcard)"/>
    <!-- Étoile blanche -->
    <path d="${starPath(midX, cy + cch * 0.05, ccw * 0.28, ccw * 0.12)}"
          fill="white" opacity="0.95"/>
  </g>

  <!-- Texte "Flowjo" en bas — un seul bloc centré avec tspan coloré -->
  <text x="${S / 2}" y="${S * 0.89}"
        font-family="Arial Black, Arial, sans-serif" font-weight="900"
        font-size="${S * 0.095}" fill="#1c1917"
        text-anchor="middle" dominant-baseline="middle" letter-spacing="-0.5"><tspan fill="#1c1917">Flow</tspan><tspan fill="#f97316">jo</tspan></text>
</svg>`
}

const sizes = [192, 512]

for (const size of sizes) {
  const svgPath = path.join(os.tmpdir(), `flowjo-icon-${size}.svg`)
  const pngPath = path.join(outDir, `icon-${size}.png`)

  fs.writeFileSync(svgPath, makeSvg(size))

  try {
    execSync(
      `sips -s format png "${svgPath}" --out "${pngPath}" --resampleHeightWidth ${size} ${size}`,
      { stdio: 'pipe' },
    )
    console.log(`✅ icon-${size}.png généré`)
  } catch (e) {
    console.error(`❌ Erreur pour ${size}px :`, e.message)
  }

  try {
    fs.unlinkSync(svgPath)
  } catch {}
}

console.log('✅ Icônes PWA générées dans public/icons/')
