'use strict'

// Canvas paths only. No font-dependent fruit or icons, no network assets.
const INK = '#603723'
const PAPER = '#fff9e6'
function gradient(c, y, h, ...colors) {
  const g = c.createLinearGradient(0, y, 0, y + h)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}
function finish(c, fill, stroke, width) {
  if (fill) { c.fillStyle = fill; c.fill() }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke() }
}
function rect(c, x, y, w, h, r, fill, stroke, width = 2) {
  r = Math.min(r, w / 2, h / 2)
  c.beginPath()
  c.moveTo(x + r, y)
  c.lineTo(x + w - r, y)
  c.quadraticCurveTo(x + w, y, x + w, y + r)
  c.lineTo(x + w, y + h - r)
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  c.lineTo(x + r, y + h)
  c.quadraticCurveTo(x, y + h, x, y + h - r)
  c.lineTo(x, y + r)
  c.quadraticCurveTo(x, y, x + r, y)
  c.closePath()
  finish(c, fill, stroke, width)
}
function oval(c, x, y, rx, ry, fill, stroke, width = 2, angle = 0) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(rx, ry)
  c.beginPath()
  c.arc(0, 0, 1, 0, Math.PI * 2)
  c.restore()
  finish(c, fill, stroke, width)
}
// First point then line, quadratic or cubic segments, in absolute coordinates.
function shape(c, points, fill, stroke, width = 2) {
  c.beginPath()
  c.moveTo(...points[0])
  for (let i = 1; i < points.length; i++) {
    const p = points[i]
    if (p.length === 2) c.lineTo(...p)
    if (p.length === 4) c.quadraticCurveTo(...p)
    if (p.length === 6) c.bezierCurveTo(...p)
  }
  if (fill) c.closePath()
  finish(c, fill, stroke, width)
}
function label(c, str, x, y, size, color = INK, weight = 'bold', align = 'center', outline, width = 3) {
  c.textAlign = align
  c.textBaseline = 'middle'
  c.font = weight + ' ' + size + 'px "Microsoft YaHei", "PingFang SC", sans-serif'
  if (outline) {
    c.lineWidth = width
    c.strokeStyle = outline
    c.strokeText(str, x, y)
  }
  c.fillStyle = color
  c.fillText(str, x, y)
}
function star(c, x, y, r, fill = '#fff', edge, line = 1) {
  shape(c, [[x,y-r],[x+r*.22,y-r*.16,x+r*.85,y],[x+r*.22,y+r*.13,x,y+r],
    [x-r*.2,y+r*.16,x-r*.85,y],[x-r*.2,y-r*.17,x,y-r]], fill, edge, line)
}
function leaf(c, x, y, angle, scale = 1) {
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(scale,scale)
  shape(c, [[0,0],[1,-19,16,-24,36,-19],[33,0,18,8,0,0]], gradient(c,-21,23,'#d1f758','#58c833','#209633'), '#376b20', 3)
  shape(c, [[1,-1],[13,-11,25,-14]], null, '#479226', 2)
  c.restore()
}
function glint(c, x, y, r = 1) {
  oval(c,x,y,7*r,4*r,'#fff9e8',null,0,-0.73)
  oval(c,x-6*r,y+9*r,2.4*r,2.4*r,'#fff8df')
}

const fruitArt = {
  a(c) {
    shape(c, [[50,28],[7,4,-3,58,27,88],[35,96,44,90,50,91],[59,90,68,97,77,85],
      [103,50,88,7,50,28]], gradient(c,25,66,'#ffb04d','#ff4c34','#ed1439','#c8202d'), '#93232a', 3.8)
    shape(c, [[20,69],[44,88,77,79,87,46],[86,69,75,92,62,88],[48,84,38,100,20,69]], '#bf152a')
    shape(c, [[51,35],[52,20,44,10]],null,'#733922',6)
    shape(c, [[41,33],[51,38,60,32]],null,'#c93023',3)
    leaf(c,53,24,0.12,.93)
    glint(c,30,40,1.35)
    oval(c,69,77,6,2.5,'#ff7658',null,0,-0.7)
  },
  g(c) {
    shape(c, [[49,37],[50,15,64,7]], null, '#704522', 6)
    leaf(c,50,25,-2.09,1)
    leaf(c,54,24,.35,.85)
    const beads = [[52,78],[66,60],[37,60],[29,40],[70,39],[50,36],[50,56]]
    for (const [x,y] of beads) {
      oval(c,x,y,15,15,gradient(c,y-15,30,'#eda6ff','#a365ec','#6735b5'),'#522385',3)
      oval(c,x-5,y-6,4.7,2.7,'#fff0ff',null,0,-.55)
    }
  },
  w(c) {
    shape(c,[[6,62],[44,14],[49,8,55,14],[94,62],[72,104,28,104,6,62]],gradient(c,59,32,'#95df36','#29bb50','#158357'),'#116e40',3.6)
    shape(c,[[11,60],[47,15],[50,10,53,15],[89,60],[64,92,36,92,11,60]],'#f7ffba')
    shape(c,[[14,55],[46,13],[50,7,55,14],[86,55],[61,83,39,83,14,55]],gradient(c,13,57,'#ffad69','#ff5e43','#ff2a51'),'#c52b36',2.8)
    for (const [x,y,t] of [[49,34,0],[34,47,.45],[65,46,-.55],[48,57,.1],[74,54,-.7]]) {
      oval(c,x,y,2.8,5,'#51221e',null,0,t)
      oval(c,x-1,y-2,1,1,'#ffdd9e')
    }
    shape(c,[[26,48],[38,31]],null,'#fff0dd',4)
    shape(c,[[24,76],[36,85,42,84]],null,'#abf541',3)
  },
  l(c) {
    leaf(c,58,30,.26,1)
    shape(c,[[17,49],[24,24,51,14,69,24],[85,14,86,28,83,35],
      [103,66,61,97,33,83],[18,96,9,83,14,71],[10,60,17,49]],
    gradient(c,23,65,'#fff976','#ffe431','#ffba10','#ff9221'),'#b06a11',3.7)
    shape(c,[[22,74],[53,87,90,59,79,33],[96,74,45,95,22,74]],'#f69510')
    for (const [x,y] of [[52,71],[64,62],[70,54],[62,69]]) oval(c,x,y,1.8,2,'#de8508')
    glint(c,34,40,1.42)
  },
  s(c) {
    shape(c,[[49,25],[8,17,-2,53,42,89],[48,95,55,93,62,87],[104,47,85,17,49,25]],
      gradient(c,24,66,'#ff9974','#ff4856','#ed1440','#bc243f'),'#a52233',3.8)
    for (const [x,y] of [[22,50],[30,61],[39,73],[51,83],[51,66],[64,69],[75,55],[42,50],[58,52],[68,40]]) {
      oval(c,x,y,2.3,3.8,'#be1e3c',null,0,.03*(x-50))
      oval(c,x,y-1.6,2,3,'#ffed87',null,0,.03*(x-50))
    }
    shape(c,[[46,25],[36,6,25,9],[26,19,32,24],[23,21,13,32],[32,36,41,31],
      [43,38,50,43],[58,36,58,30],[69,35,85,29],[75,19,63,22],[71,16,71,6],[56,7,50,23]],
    gradient(c,8,33,'#bdf248','#229531'),'#397221',3)
    glint(c,30,40,.75)
  },
  p(c) {
    leaf(c,45,27,-2.18,1)
    leaf(c,52,24,.3,1)
    shape(c,[[48,24],[3,12,-2,72,41,87],[48,89,52,96,59,89],[107,67,93,11,54,23],[50,25,48,24]],
      gradient(c,20,72,'#fff5b4','#ffc291','#ff8a87','#e95066'),'#bb4850',3.6)
    shape(c,[[48,26],[69,34,69,66,54,83]],null,'#e86762',3.8)
    glint(c,29,39,1.3)
    for (const [x,y] of [[28,63],[37,68],[33,59],[74,61],[70,68]]) oval(c,x,y,1.6,1.7,'#f16968')
  },
  b(c) {
    shape(c,[[61,12],[72,8],[77,21],[70,29],[93,65,58,97,18,71],[12,64,18,61],
      [54,65,67,47,62,28]], gradient(c,24,56,'#ffec3d','#ffb718'),'#925015',3.5)
    shape(c,[[70,24],[83,17],[83,33],[99,72,59,100,20,81],[8,77,10,68],
      [47,79,76,53,70,24]],gradient(c,25,63,'#9cc832','#fff380','#ffe638','#f9a30a'),'#9c5e19',3.8)
    shape(c,[[24,77],[46,84,74,68,78,43]],null,'#ffffb3',3)
    shape(c,[[69,22],[84,16],[83,23],[71,27]],'#70431b')
    oval(c,14,73,4,6,'#82491e',null,0,-.65)
  },
  k(c) {
    oval(c,49,54,41,38,'#b77634','#71411c',3.7)
    oval(c,52,49,38,37,gradient(c,13,74,'#c3ee53','#6fc12e'),'#875120',2.7)
    for (let i=0;i<16;i++) {
      const a=i*Math.PI/8, x=Math.cos(a), y=Math.sin(a)
      shape(c,[[52+x*8,49+y*8],[52+x*31,49+y*31]],null,'#d4f67b',2.4)
      oval(c,52+x*22,49+y*22,3.5,1.75,'#402119',null,0,a)
    }
    oval(c,52,49,12,16,'#fff9b7')
    glint(c,31,26,.8)
  }
}

function fruit(c, key, x, y, size) {
  c.save()
  c.translate(x-size/2,y-size/2)
  c.scale(size/100,size/100)
  fruitArt[key](c)
  c.restore()
}

// The shopkeeper peeks over the counter.
function cat(c, x, y, scale, happy = false) {
  c.save()
  c.translate(x,y)
  c.scale(scale,scale)
  const edge = '#8b4526'
  shape(c,[[-37,0],[-45,-44,-34,-43],[-28,-43,-16,-30],[0,-35,16,-30],
    [33,-49,37,-40],[41,-36,37,-9],[54,25,21,29,0,29],[-28,29,-52,17,-37,-9]],
    gradient(c,-40,64,'#ffd47c','#ffab42'),edge,3.2)
  for (const s of [-1,1]) {
    c.save()
    c.scale(s,1)
    shape(c,[[23,-28],[34,-41,33,-34],[34,-20]],'#f47a64')
    c.restore()
  }
  for (const a of [-1,0,1]) oval(c,a*9,-24,2.8,a?5:7,'#d46a22',null,0,a*.12)
  oval(c,0,10,36,17,'#fff2d6')
  for (const a of [-1,1]) {
    oval(c,a*25,4,6,3.6,'#f88769')
    if (happy) shape(c,[[a*15-5,-2],[a*15,-11,a*15+5,-2]],null,INK,3)
    else {
      oval(c,a*15,-5,4,5.6,'#4e2a21')
      oval(c,a*15-1,-7,1.6,1.6,'#fff')
    }
    shape(c,[[0,5],[a*4,11,a*8,5]],null,INK,2.4)
    oval(c,a*25,21,10,8,'#fff3d8',edge,2.5)
  }
  oval(c,0,2,3.4,2.4,INK)
  c.restore()
}

module.exports = { INK, PAPER, gradient, rect, oval, shape, label, star, fruit, leaf, cat }
