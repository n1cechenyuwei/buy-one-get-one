'use strict'
const { rect, oval, shape, star } = require('./art')

function icon(c, id, x, y, size, color = '#fff') {
  c.save()
  c.translate(x,y)
  c.scale(size/32,size/32)
  const line = (points, width = 3.3) => shape(c,points,null,color,width)
  const disk = (x,y,r) => oval(c,x,y,r,r,color)
  switch (id) {
    case 'undo':
      shape(c,[[-15,-4],[-3,-14],[-3,-8],[13,-9,16,2,11,12],[8,4,4,1,-3,2],[-3,7]],color)
      break
    case 'levels':
      for (const i of [-1,1]) for (const j of [-1,1]) rect(c,i*7.3-6,j*7.3-6,12,12,3.8,color)
      break
    case 'reset':
      c.beginPath()
      c.arc(0,1,11,Math.PI*1.7,Math.PI*3.47)
      c.strokeStyle=color
      c.lineWidth=4
      c.stroke()
      shape(c,[[3,-17],[3,-4],[-7,-10]],color)
      break
    case 'hint':
      shape(c,[[-5,7],[-5,1,-11,0,-10,-6],[-9,-18,9,-18,10,-6],[11,0,5,1,5,7]], color)
      line([[-4,11],[4,11]],3.4)
      line([[-2,15],[2,15]],2)
      line([[-14,-9],[-16,-11]],2)
      line([[14,-9],[16,-11]],2)
      break
    case 'help':
      line([[-7,-7],[-7,-16,8,-16,7,-7],[7,-2,0,-2,0,4]],4.8)
      disk(0,11,2.7)
      break
    case 'sound':
    case 'muted':
      shape(c,[[-14,-5],[-8,-5],[0,-12],[0,12],[-8,5],[-14,5]],color)
      if (id==='sound') {
        line([[5,-6],[10,0,5,6]],2.8)
        line([[9,-10],[18,0,9,10]],2.6)
      } else {
        line([[6,-4],[14,4]],3)
        line([[6,4],[14,-4]],3)
      }
      break
    case 'cross':
      line([[-8,-8],[8,8]],4.2)
      line([[-8,8],[8,-8]],4.2)
      break
    case 'bag':
      line([[-7,-4],[-7,-17,7,-17,7,-4]],3)
      rect(c,-13,-6,26,20,5,color)
      break
    case 'check': line([[-10,0],[-3,7],[11,-8]],4.8); break
    case 'lock':
      rect(c,-7,-13,14,18,8,null,color,4)
      rect(c,-12,-4,24,17,4,color)
      break
    case 'spark': star(c,0,0,16,color); break
  }
  c.restore()
}

module.exports = { icon }
