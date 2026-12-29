'use strict'

// Each two-letter string is one indivisible pack, in display order.
const fruitNames = { a: '苹果', g: '葡萄', w: '西瓜', l: '柠檬', s: '草莓', p: '桃子', b: '香蕉', k: '猕猴桃' }
const levels = [
  {
    name: '苹果配什么', tag: '01', start: 'aaggwl',
    stacks: [['wa', 'gw', 'sa'], ['la', 'as', 'ls']],
    intro: '先点能凑三的水果，再收另一件',
    clue: '看看第二排，哪一包能让你连消两次？'
  },
  {
    name: '第五包', tag: '02', start: '',
    stacks: [['sp', 'gl', 'gp'], ['ag', 'ws', 'wa'], ['wl', 'ap', 'ls']],
    intro: '每列从上往下拿，三件相同就消除',
    clue: '第一次三消后，还要有一对能接住第五包。'
  },
  {
    name: '抢不抢特价包', tag: '03', start: 'aaggwl',
    stacks: [['as', 'gp', 'wp', 'wl'], ['gp', 'as', 'ls', 'ag'], ['ag']],
    offer: true, intro: '中间的特价包随时能拿，想好时机',
    clue: '让两组对子各接住一包货，试着留住特价包。'
  },
  {
    name: '超市打烊前', tag: '04', start: '',
    belt: ['ag', 'aw', 'al', 'gb', 'wk', 'lp', 'bk', 'pb', 'kl', 'sw', 'sp', 'sg'],
    intro: '从两头取货，只能拿最小或最大号',
    clue: '前五包要消掉两组，留意两头的葡萄。'
  },
  {
    name: '苹果再配一次', tag: '加试', start: 'aaggwl',
    stacks: [['wa', 'as', 'sa'], ['la', 'gw', 'ls']],
    intro: '第二排换了位置，第一步也要换吗？',
    clue: '拿完第一包，下一包能不能再消一次？'
  }
].map((level, index) => {
  const packs = []
  if (level.belt) {
    level.belt.forEach((pair, id) => packs.push({ id, pair, label: String(id + 1).padStart(2, '0') }))
  } else {
    const labels = level.offer ? ['左', '右', '特'] : level.stacks.length === 2 ? ['左', '右'] : ['左', '中', '右']
    level.stacks.forEach((stack, col) => stack.forEach((pair, row) => {
      const id = packs.length
      const label = labels[col] === '特' ? '特价' : labels[col] + (row + 1)
      packs.push({ id, pair, row, col, label, above: row === 0 ? 0 : 1 << (id - 1) })
    }))
  }
  if (packs.length > 30) throw new Error('货架超过 30 包')
  return { ...level, index, packs, all: (1 << packs.length) - 1 }
})

module.exports = { levels, fruitNames }
