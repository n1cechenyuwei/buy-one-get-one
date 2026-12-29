const test = require('node:test')
const assert = require('node:assert/strict')
const { levels, fruitNames } = require('../wechatgame/js/levels')
const { Round, initial, available, move, outcome, makeSolver } = require('../wechatgame/js/rules')

// 独立于求解器的固定通关路线。星号表示先拿包的右端。
const routes = [
  '左1* 左2 右1 右2 左3 右3',
  '中1 右1 中2 中3 右2 左1 右3* 左2 左3',
  '左1 右1 左2 左3* 左4 右2 右3 右4 特价',
  '01 02 03 04 12 11 10 05 06 09* 08 07',
  '右1* 右2 左1 左2 左3 右3'
]

function play(round, route) {
  for (const step of route.split(' ')) {
    const pack = round.level.packs.find(p => p.label === step.replace('*', ''))
    assert.ok(round.take(pack.id, Number(step.endsWith('*'))), step)
  }
}

for (const level of levels) {
  test(level.name + ' · 固定路线、清空、回放、撤回', () => {
    const round = new Round(level)
    const items = level.start + level.packs.map(p => p.pair).join('')
    for (const ch of new Set(items)) {
      assert.ok(fruitNames[ch])
      assert.equal(items.split(ch).length % 3, 1)
    }
    play(round, routes[level.index])
    assert.equal(round.status, 'won')
    assert.equal(round.state.tray, '')
    assert.equal(available(level, round.state).length, 0)
    const copy = new Round(level, JSON.parse(JSON.stringify(round.moves)))
    assert.deepEqual(copy.states, round.states)
    while (copy.undo()) assert.deepEqual(copy.state, round.states[copy.moves.length])
    assert.deepEqual(copy.state, initial(level))
  })

  test(level.name + ' · 全部可达局面，两侧入槽、提示与回退', t => {
    const solver = makeSolver(level)
    const states = new Set()
    let edges = 0
    let firstOffer = Infinity
    function walk(s) {
      const key = s.taken + ':' + s.tray
      if (states.has(key)) return
      states.add(key)
      const hint = solver(s)
      if (hint) {
        let current = s
        for (const m of hint) current = move(level, current, m.id, m.side).state
        assert.equal(outcome(level, current), 'won')
      }
      if (outcome(level, s) !== 'playing') return
      const canTake = available(level, s)
      let success = false
      for (const p of canTake) for (const side of [0, 1]) {
        const { state: next, events } = move(level, s, p.id, side)
        const live = solver(next) !== null
        if (p.label === '特价' && live) {
          firstOffer = Math.min(firstOffer, s.taken.toString(2).split('1').length)
        }
        success ||= live
        assert.equal(events[0].item, p.pair[side])
        assert.equal(events[0].before, s.tray)
        for (const e of events) {
          assert.ok(e.placed.length <= 7)
          assert.equal(e.before.length + 1 - e.hits.length, e.after.length)
          assert.ok(e.hits.length === 0 || e.hits.length === 3)
        }
        assert.equal(events.at(-1).after, next.tray)
        edges++
        walk(next)
      }
      assert.equal(success, !!hint)
    }
    walk(initial(level))
    if (level.offer) assert.equal(firstOffer, 8)
    t.diagnostic(states.size + ' states, ' + edges + ' moves')
  })
}

test('满七触发三消才收赠品，反向操作只进一件就失败', () => {
  const round = new Round(levels[0])
  assert.equal(round.take(1, 0), null)
  assert.equal(round.take(0, 2), null)
  assert.equal(round.take(0, 0).length, 1)
  assert.equal(round.status, 'full')
  assert.equal(round.take(3, 1), null)
  assert.ok(round.undo())
  const [a, b] = round.take(0, 1)
  assert.deepEqual(a.hits, [0, 1, 6])
  assert.equal(b.before, 'ggwl')
  assert.equal(b.after, 'ggwlw')
  assert.ok(round.take(1, 0).every(e => e.hits.length === 3))
  assert.equal(round.state.tray, 'l')
})

test('陷阱给出可解的回退位置', () => {
  const round = new Round(levels[2])
  play(round, '特价 左1 右1')
  assert.equal(round.status, 'stuck')
  assert.equal(round.hint().back, 3)
  const second = new Round(levels[1])
  play(second, '左1 左2 左3 中1*')
  assert.equal(second.status, 'stuck')
  assert.equal(second.hint().back, 4)
})

test('U 形柜台只接受两个端点，存档重放忽略坏数据', () => {
  const round = new Round(levels[3])
  assert.deepEqual(available(round.level, round.state).map(p => p.id), [0,11])
  play(round, '01 12')
  assert.equal(round.take(2, 1), null)
  assert.deepEqual(available(round.level, round.state).map(p => p.id), [1,10])
  const restored = new Round(round.level, [...round.moves, { id: 8, side: 0 }, null])
  assert.deepEqual(restored.state, round.state)
})

test('1000 次固定种子的拿取和撤回', () => {
  let seed = 43
  const rand = n => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) % n)
  let round = new Round(levels[0])
  for (let i = 0; i < 1000; i++) {
    if (round.status !== 'playing') round = new Round(levels[rand(levels.length)])
    const before = JSON.stringify(round.states)
    const choices = available(round.level, round.state)
    const id = choices[rand(choices.length)].id
    const side = rand(2)
    const first = round.take(id, side)
    assert.ok(round.undo())
    assert.equal(JSON.stringify(round.states), before)
    assert.deepEqual(round.take(id, side), first)
  }
})
