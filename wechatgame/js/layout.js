'use strict'

// Logical dimensions in a portrait play area. A landscape window gets the
// same vertical board, centred, with the background extended on both sides.
function layout(width, height, top, bottom, level) {
  const scale = Math.min(width / 390, (height - top - bottom) / 616)
  const h = Math.min(865, (height - top - bottom) / scale)
  const y0 = top + (height - top - bottom - h * scale) / 2
  const x0 = (width - 390 * scale) / 2
  const compact = h < 703
  const header = compact ? 81 : 95
  const controls = h - (compact ? 53 : 63)
  const tray = controls - (compact ? 129 : 141)
  const banner = tray - (compact ? 27 : 32)
  const shelfY = header + 48
  const shelfH = banner - (compact ? 26 : 32) - shelfY
  const inset = compact ? 8 : 13
  const cols = level.belt ? 2 : level.stacks.length
  const rows = level.belt ? 6 : level.stacks[0].length
  const stride = 338 / cols
  const pitch = (shelfH - inset * 2) / rows
  const rects = level.packs.map(p => {
    let col = p.col, row = p.row
    if (level.belt) {
      col = p.id < 6 ? 0 : 1
      row = p.id < 6 ? p.id : 11 - p.id
    }
    if (level.offer) {
      col = [0,2,1][p.col]
      if (p.col === 2) row = 1.5
    }
    const w = stride - (level.belt ? 27 : 9)
    const height = Math.min(pitch - (compact ? 7 : 10), w * .71)
    const x = 26 + stride * (col + .5) + (level.belt ? (col ? -10 : 10) : 0)
    const y = shelfY + inset + pitch * (row + .5)
    const gap = w * (level.belt ? .25 : .243)
    return { x, y, w, h: height, gap, size: Math.min(w * .454, height * .88), id: p.id }
  })
  return { scale, h, x0, y0, compact, controls, tray, banner, header, shelfY, shelfH, rects }
}

function slot(layout, i) { return {x: 195 + (i - 3) * 47.6, y: layout.tray + 57} }
function endAt(r, side) { return { x: r.x + (side ? 1 : -1) * r.gap, y: r.y - 1 } }

module.exports = { layout, slot, endAt }
