'use strict'

const CAPACITY = 7

function initial(level) {
  return { taken: 0, tray: level.start }
}

function available(level, state) {
  const { taken } = state
  const left = level.packs.filter(p => !(taken & (1 << p.id)))
  if (level.belt) return left.length < 2 ? left : [left[0], left[left.length - 1]]
  return left.filter(p => !p.above || (taken & p.above))
}

// Resolve each end separately. A seventh item that makes a triple frees
// space before the second item lands. The animation consumes this same trace.
function settle(state, pack, side) {
  let tray = state.tray
  const events = []
  for (const end of [side, 1 - side]) {
    const item = pack.pair[end]
    const placed = tray + item
    const hits = []
    for (let i = 0; i < placed.length; i++) if (placed[i] === item) hits.push(i)
    if (hits.length !== 3) hits.length = 0
    const after = hits.length ? placed.split(item).join('') : placed
    events.push({ end, item, before: tray, placed, hits, after })
    tray = after
    if (tray.length >= CAPACITY) break
  }
  return { state: { taken: state.taken | (1 << pack.id), tray }, events }
}

function outcome(level, state) {
  if (state.tray.length >= CAPACITY) return 'full'
  if (state.taken === level.all) return state.tray ? 'stuck' : 'won'
  if (state.tray.length <= 4) return 'playing'
  // Only signal a local dead end when every exposed pack immediately overflows.
  for (const pack of available(level, state)) {
    for (const side of [0, 1]) {
      if (settle(state, pack, side).state.tray.length < CAPACITY) return 'playing'
    }
  }
  return 'stuck'
}

function move(level, state, id, side) {
  if ((side !== 0 && side !== 1) || state.tray.length >= CAPACITY) return null
  const pack = available(level, state).find(p => p.id === id)
  if (!pack) return null
  return settle(state, pack, side)
}

// Item order affects the animation but not future matches. For a live state,
// the counts mod 3 are completely determined by the set of collected packs.
function makeSolver(level) {
  const cache = new Map()
  function solve(state) {
    if (state.tray.length >= CAPACITY) return null
    if (state.taken === level.all) return state.tray ? null : []
    if (cache.has(state.taken)) return cache.get(state.taken)
    for (const p of available(level, state)) {
      for (const side of [0, 1]) {
        const next = settle(state, p, side).state
        if (next.tray.length >= CAPACITY) continue
        const path = solve(next)
        if (path) {
          const result = [{ id: p.id, side }].concat(path)
          cache.set(state.taken, result)
          return result
        }
        break // The opposite safe order has the same remaining fruit counts.
      }
    }
    cache.set(state.taken, null)
    return null
  }
  return solve
}

// Saves consist only of validated moves. Undo restores both the exact slot
// order and the uncovered packs, including after a half-delivered loss.
class Round {
  constructor(level, moves = []) {
    this.level = level
    this.solve = makeSolver(level)
    this.moves = []
    this.states = [initial(level)]
    if (Array.isArray(moves)) {
      for (const m of moves.slice(0, level.packs.length)) {
        if (!m || !this.take(m.id, m.side)) break
      }
    }
  }
  get state() { return this.states[this.states.length - 1] }
  get status() { return outcome(this.level, this.state) }
  take(id, side) {
    if (this.status !== 'playing') return null
    const result = move(this.level, this.state, id, side)
    if (!result) return null
    this.states.push(result.state)
    this.moves.push({ id, side })
    return result.events
  }
  undo() {
    if (!this.moves.length) return false
    this.states.pop()
    this.moves.pop()
    return true
  }
  hint() {
    for (let i = this.states.length - 1; i >= 0; i--) {
      const path = this.solve(this.states[i])
      if (path) return { back: this.states.length - 1 - i, next: path[0] }
    }
    return null
  }
}

module.exports = { CAPACITY, initial, available, move, outcome, makeSolver, Round }
