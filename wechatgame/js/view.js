'use strict'

const { INK, PAPER, gradient, rect, oval, shape, label, star, fruit, leaf, cat } = require('./art')
const { icon } = require('./icons')
const { slot, endAt } = require('./layout')
const { available, CAPACITY } = require('./rules')
const { levels, fruitNames } = require('./levels')

const aqua = '#177869'
const tint = {
  mint: ['#66e2ab','#23b58d','#137969'],
  mango: ['#ffe47a','#ffb332','#c36a20'],
  blue: ['#86d8ff','#5199ee','#3463ae'],
  orange: ['#ffad78','#fa6e4a','#c1442d'],
  white: ['#fffff8','#fff3ce','#deaa68'],
  grey: ['#e1dec8','#bebea6','#998e6f']
}

function button(c, x, y, w, h, key, r = h / 2) {
  const [hi,lo,edge] = tint[key]
  rect(c,x-w/2,y-h/2+4,w,h,r,edge,'#794225',2.2)
  rect(c,x-w/2,y-h/2,w,h,r,gradient(c,y-h/2,h,hi,lo),INK,2.2)
  rect(c,x-w/2+3,y-h/2+3,w-6,h-6,r-3,null,'rgba(255,255,255,0.56)',1.8)
  oval(c,x-w/2+10,y-h/2+9,4,2,'rgba(255,255,255,0.75)',null,0,-.55)
}

function backdrop(c, l, w, h) {
  const left = -l.x0/l.scale, top = -l.y0/l.scale
  const ww = w/l.scale, hh = h/l.scale
  c.fillStyle = gradient(c,0,l.h,'#75d9e8','#c7f5ea','#fff0bc')
  c.fillRect(left,top,ww,hh)
  for (const [x,y,r] of [[4,85,32],[44,85,22],[82,93,13],[285,87,20],[314,73,28],[355,78,32],[385,85,18]]) {
    oval(c,x,y,r,r,'#fffae5')
  }
  for (let i=0;i<8;i++) {
    const x = i%2 ? 394 : -4
    const y = l.h*.38+i*45
    oval(c,x,y,23+(i%3)*7,46,i%3===0?'#62c59a':'#7ad7a0')
    oval(c,x-4,y,15,32,'#92dc81')
  }
  const table = l.tray - 12
  c.fillStyle = gradient(c,table,210,'#ffdc9d','#ffc674','#f8b864')
  c.fillRect(left,table,ww,hh)
  for (let i=0;i<5;i++) {
    const y=table+i*45
    rect(c,left,y,ww,2,0,'#eaa352')
    rect(c,left,y+2,ww,2.5,0,'#ffe6a9')
    for (let j=0;j<4;j++) rect(c,14+j*101+(i%2)*37,y+9+(j*13)%26,34+j*4,2.5,2,'#efae5e')
  }
  const aw = l.compact ? 21 : 29
  for (let i=0;i<11;i++) {
    const x = (i-1)*44-3
    const bottom = aw+Math.abs(5-i)*.8
    rect(c,x,top-23,44.5,bottom-top+27,15,'rgba(174,101,63,.33)')
    rect(c,x,top-23,44.5,bottom-top+23,15,i%2?'#dd4935':'#ffd492','#98432b',1.8)
    rect(c,x+1,top-28,42.5,bottom-top+22,13,i%2?'#ff785f':'#fff4cf')
    rect(c,x+4,top-22,5,bottom-top+8,3,'rgba(255,255,255,.24)')
  }
}

function header(c, g) {
  const l = g.l
  const y = l.compact ? 47 : 56
  // A painted shop sign under the awning.
  c.save()
  c.translate(195,y)
  if (l.compact) c.scale(.91,.91)
  shape(c,[[-106,-12],[-59,-35,57,-35,106,-12],[100,21],[0,38,-100,21]],'#b84b29','#663522',3.4)
  shape(c,[[-105,-15],[-48,-31,47,-31,105,-15],[99,16],[0,32,-99,16]],'#f46639','#ffb145',3.4)
  leaf(c,-69,-21,-2.05,.74)
  leaf(c,-71,-22,-.4,.62)
  star(c,101,-17,9,'#ffeb60',INK,2)
  star(c,-106,12,7,'#ffeb60',INK,1.8)
  for (let i=0;i<4;i++) {
    c.save()
    c.translate((i-1.5)*43,i%2===0?-3:0)
    c.rotate([-.085,.05,-.04,.105][i])
    const ch='买一送一'[i]
    label(c,ch,0,3,41,'#8e321e','900','center',INK,9)
    label(c,ch,0,0,41,'#fff','900','center',INK,8)
    label(c,ch,0,0,41,i<2?'#ffec81':'#fffbee','900','center',i<2?'#ffdf55':'#fffbee',1.6)
    c.restore()
  }
  c.restore()
  for (const [key,x] of [['sound',36],['help',354]]) {
    button(c,x,y,39,39,'white')
    icon(c,key==='sound'&&!g.sound?'muted':key,x,y,22,INK)
    g.zone(key,x,y,52,54)
  }
}

function shelf(c, g) {
  const { l, round } = g
  const level = round.level
  const y=l.header
  const end=l.shelfY+l.shelfH
  rect(c,11,y+6,368,end-y+3,23,'#bc6335',INK,2.5)
  rect(c,11,y,368,end-y+4,23,gradient(c,y,100,'#ffdf8a','#eda357'),'#7d4227',2.7)
  rect(c,15,y+4,360,end-y-4,20,null,'#ffe5a0',2.4)
  rect(c,17,y+6,356,38,16,'#fff1c8')
  const my = y+25
  rect(c,23,my-14,67,28,12,aqua)
  label(c,level.index===4?'加 试':'第 '+(level.index+1)+' 关',56.5,my+.4,14,'white')
  label(c,level.name,102,my,17.5,INK,'bold','left')
  const left = level.packs.length - round.moves.length
  icon(c,'bag',308,my-.5,20,'#a04f26')
  label(c,'剩'+left+'包',343,my,13.4,'#814325')
  rect(c,21,l.shelfY,348,l.shelfH-2,14,'#975637','#894a2d',2)
  rect(c,23,l.shelfY+5,344,l.shelfH-8,12,gradient(c,l.shelfY,l.shelfH,'#bc784b','#cd8754','#b97143'))
  for (let i=0;i<18;i++) {
    const yy = l.shelfY+12+i*(l.shelfH-20)/18
    const x = 33+(i*79)%227
    rect(c,x,yy,39+(17*i)%49,2.3,1.1,'rgba(174,99,62,.47)')
  }
  if (level.belt) {
    const first = l.rects[0], last = l.rects[5], other = l.rects[6]
    const track=[[first.x,first.y],[last.x,last.y],[other.x,last.y],[other.x,first.y]]
    shape(c,track,null,'#764124',14)
    shape(c,track,null,'#ffcb71',7)
    for (const r of l.rects) {
      const x = r.id < 6 ? 40 : 350
      const used = round.state.taken & (1<<r.id)
      label(c,level.packs[r.id].label,x,r.y,12.5,used?'#95552e':'#ffedbd')
    }
  } else {
    const rows = level.stacks[0].length
    for (let i=1;i<rows;i++) {
      const yy = (l.rects[i-1].y+l.rects[i].y)/2
      const bars = level.offer ? [[22,118],[250,118]] : [[22,346]]
      for (const [x,w] of bars) {
        rect(c,x,yy-2,w,6,2,'#935230')
        rect(c,x,yy-3.5,w,4,2,'#ffce83')
      }
    }
    if (level.offer) {
      const offer = l.rects[l.rects.length-1]
      const used = round.state.taken & (1 << offer.id)
      const ty = offer.y-offer.h/2-22
      rect(c,155,ty-13,80,26,10,used?'#945134':'#e74439',INK,1.6)
      label(c,used?'已售出':'特价包',195,ty,14,PAPER)
      if (!used) {
        star(c,159,ty-14,7,'#ffed64',INK)
        star(c,230,ty+10,5,'#ffed64')
        label(c,'随时可拿',195,offer.y+offer.h/2+21,13,'#fff7ca','bold','center','#8b4930',3)
      }
    }
  }
}

function pack(c, g, p, active, flight) {
  const r = g.l.rects[p.id]
  const {x,y,w,h} = r
  const picked = g.round.state.taken & (1 << p.id)
  const special = g.round.level.offer && p.col===2
  const hinted = g.hint && g.hint.id===p.id
  const radius = Math.min(16,h*.26)
  if (picked) {
    rect(c,x-w/2+2,y-h/2+3,w-4,h-4,radius,'rgba(131,71,42,.31)','#995b3b',1.2)
    if (flight && g.anim.id===p.id && flight.index===0) {
      const end=1-flight.event.end
      const pos=endAt(r,end)
      const d=r.size
      rect(c,pos.x-d*.54,pos.y-d*.51,d*1.08,d*1.02,10,PAPER,'#b37540',1.8)
      fruit(c,p.pair[end],pos.x,pos.y,d)
    } else icon(c,'check',x,y,Math.min(h*.45,26),'#e6a970')
    return
  }
  c.save()
  c.translate(x,y)
  if (g.press && g.press.key==='p'+p.id && active) c.scale(.955,.955)
  if (active && g.reveal.includes(p.id)) {
    const pop = Math.sin(Math.PI * Math.min(1,(g.now - g.revealTime)/240))
    c.scale(1+.04*pop,1+.04*pop)
  }
  const fill = active ? gradient(c,-h/2,h,'#ffffff','#fffbee','#ffefbc') : '#e8c99e'
  const outline = active ? (special?'#b63a24':'#096e54') : '#935439'
  const accent = active ? (special?'#ff7450':'#3cc89a') : '#c18b5f'
  rect(c,-w/2,-h/2+5,w,h,radius,'rgba(116,62,38,.67)')
  rect(c,-w/2,-h/2+3,w,h,radius,active?'#e4a348':'#c89360',INK,1.9)
  rect(c,-w/2,-h/2,w,h,radius,fill,outline,active?2.7:1.9)
  rect(c,-w/2+3.2,-h/2+3.2,w-6.4,h-6.4,radius-3,null,active?accent:'rgba(255,242,210,.47)',1.8)
  const band = Math.min(12,h*.2)
  rect(c,-band/2,-h/2+1,band,h-2,1,accent)
  rect(c,-band/2+2,-h/2+2,1.2,h-4,0,'rgba(255,255,255,.35)')
  const badge = Math.min(h*.21,11)
  oval(c,0,0,badge,badge,accent,outline,1.5)
  if (active) {
    rect(c,-badge*.6,-1.4,badge*1.2,2.8,1.4,'white')
    rect(c,-1.4,-badge*.6,2.8,badge*1.2,1.4,'white')
  } else icon(c,'lock',0,0,badge*1.48,'#754125')
  for (const side of [0,1]) {
    const fx=side ? r.gap : -r.gap
    const d=r.size*(active?1:.94)
    if (hinted && g.hint.side===side) {
      const glow=d*.55 + Math.sin(g.now*.007)*2
      oval(c,fx,-1,glow,glow,'#ffdf4a','#f28311',3.2)
    }
    oval(c,fx,d*.33,d*.35,d*.085,'rgba(120,55,21,.16)')
    fruit(c,p.pair[side],fx,-1,d)
  }
  if (!active) rect(c,-w/2,-h/2,w,h,radius,'rgba(108,58,22,0.17)')
  if (active) {
    star(c,-w/2+7,-h/2+6,6.6,'#fff6a0','#ae631d',1.15)
    if (hinted) {
      const hx = g.hint.side ? r.gap : -r.gap
      const hy = -r.size*.39 - 3 + Math.sin(g.now*.007)*2
      shape(c,[[hx-10,hy-8],[hx+10,hy-8],[hx,hy+3]],'#ffdd5f',INK,2)
    }
  }
  c.restore()
  g.zone((active?'p':'locked')+p.id,x,y,w+3,h+6,p.id)
}

function banner(c, g) {
  const {l,round}=g
  const cy=l.banner
  const tray=round.state.tray
  const urgent = tray.length===6
  let text = round.moves.length && urgent ? '只剩一格，先点能凑三的那端' : round.level.intro
  if (round.moves.length && !urgent && round.level.index===0) text='点绿框里的水果，一次拿一包'
  if (!round.moves.length && round.level.index===0) text='只剩一格，先点苹果凑三消'
  if (g.notice) text=g.notice
  const color=g.hint?'#fff39c':PAPER
  cat(c,48,cy+4,l.compact?.52:.6,!!g.hint)
  rect(c,82,cy-17,290,34,14,color,'#905435',1.8)
  shape(c,[[84,cy-6],[75,cy+1],[84,cy+6]],color,'#905435',1.7)
  label(c,text,228,cy+.2,Math.min(15,266/text.length),g.hint?'#98400b':INK)
}

function checkout(c, g, flight) {
  const {l}=g
  const {tray:y}=l
  const items = flight ? flight.tray : g.round.state.tray
  rect(c,11,y+4,368,89,20,'#276d58',INK,2.6)
  rect(c,11,y,368,89,20,gradient(c,y,86,'#72ddae','#31b28e'),INK,2.6)
  rect(c,15,y+4,360,81,16,null,'#bcf3c9',1.7)
  label(c,'结 账 台',32,y+18,14,'#154b3d','bold','left')
  label(c,'同种三件自动消除',195,y+18,12.5,'#184f40')
  const danger=items.length>=6
  rect(c,307,y+7,53,21,10,danger?'#bd402f':'#14705a')
  label(c,items.length+' / 7',333.5,y+18,13,PAPER)
  for (let i=0;i<CAPACITY;i++) {
    const {x,y:sy}=slot(l,i)
    const last = i===6 && danger
    rect(c,x-22,sy-23,44,46,10,'#9b682e',last?'#a23222':'#307962',1.6)
    rect(c,x-21.5,sy-20,43,42,9,last?'#ffe5ba':'#fff6d8')
    if (last && !items[i]) label(c,'!',x,sy+1,23,'#db562e')
    if (items[i]) {
      const hit = flight && flight.hits.includes(i)
      const t = hit ? flight.pop : 0
      if (hit) oval(c,x,sy,19+t*11,19+t*11,'#ffde53')
      const jump = hit ? Math.sin(t*Math.PI)*6 : 0
      const size = 41*(1+jump/18)*(1-Math.max(0,t-.65)/.35)
      if (size>0.1) fruit(c,items[i],x,sy+1-jump,size)
    }
  }
}

function controls(c,g) {
  const y=g.l.controls
  const actions=[['levels','选关','blue'],['undo','撤回','mint'],['reset','重来','orange'],['hint','提示','mango']]
  actions.forEach(([key,title,paint],i)=>{
    const x=54+94*i
    const disabled=key==='undo' && !g.round.moves.length
    const down=g.press && g.press.key===key
    button(c,x,y+(down?2:0),56,45,disabled?'grey':paint,17)
    icon(c,key,x,y+(down?2:0),25,key==='hint'?'#974c15':'white')
    label(c,title,x,y+41,14.5,disabled?'#8f694c':INK)
    if (!disabled) g.zone(key,x,y+8,79,73)
  })
}

function animate(c,g,f) {
  if (!f) return
  const {l}=g
  if (f.fly < 1) {
    const a=endAt(l.rects[g.anim.id],f.event.end)
    const b=slot(l,f.event.before.length)
    const t=f.fly
    const x=a.x+(b.x-a.x)*t
    const y=a.y+(b.y-a.y)*t-65*Math.sin(Math.PI*t)
    const size=l.rects[g.anim.id].size*(1-t)+41*t+10*Math.sin(t*Math.PI)
    oval(c,x,y,size*.55,size*.55,'rgba(255,236,146,.79)','#fff',2)
    fruit(c,f.event.item,x,y,size)
    return
  }
  if (!f.hits.length) return
  const t=f.pop
  for (const i of f.hits) {
    const pos=slot(l,i)
    for (let j=0;j<5;j++) {
      const a=((j+i*.15)*1.2566)
      star(c,pos.x+Math.cos(a)*(14+22*t),pos.y+Math.sin(a)*(14+22*t)-17*t,
        1+(1-t)*7,j%2?'#fff':'#fff087','#f6a32e',1)
    }
  }
  const isCombo=f.index===1 && g.anim.events[0].hits.length
  label(c,isCombo?'双消！':'三消！',195,l.banner+1-t*17,23+t*5,'#fffb99','900','center','#bb511c',5)
}

function overlay(c,g,width,height) {
  const { l, modal, round } = g
  const cy=l.h*.5+7
  const mh=modal==='levels'?440:modal==='help'?403:modal==='restart'?232:300
  const y=cy-mh/2
  c.fillStyle='rgba(44,30,23,0.56)'
  c.fillRect(-l.x0/l.scale,-l.y0/l.scale,width/l.scale,height/l.scale)
  g.zones.length=0
  const title = {
    levels: '选个货架', help: '怎么买一送一', restart: '重新开始？',
    won: '清台成功！', full: '结账台满了', stuck: '这步走不通', rewind: '换条路线'
  }[modal]
  cat(c,195,y-8,1.08,modal==='won')
  rect(c,27,y+6,336,mh,25,'#d8924f',INK,2.6)
  rect(c,27,y,336,mh,25,'#fff6dc',INK,2.6)
  rect(c,32,y+5,326,mh-10,21,null,'#f3c477',2.4)
  label(c,title,195,y+39,25,modal==='won'?aqua:INK)
  if (['help','levels','restart','rewind'].includes(modal)) {
    icon(c,'cross',330,y+31,23,'#9b6946')
    g.zone('close',330,y+31,53,53)
  }
  const action = (id, name, mid, paint = 'mint', x = 195, width = 250) => {
    button(c,x,mid,width,45,paint,17)
    label(c,name,x,mid,17,paint==='white'||paint==='mango'?INK:'white')
    g.zone(id,x,mid,width+2,49)
  }
  if (modal==='levels') {
    levels.forEach((v,i)=>{
      const current=i===g.idx
      const yy=y+96+i*64
      rect(c,48,yy-26,294,53,15,current?'#cbf3d9':'#ffe6b4',current?'#2a996a':'#d99d5a',1.8)
      rect(c,57,yy-17,46,34,11,current?aqua:'#a6562d')
      label(c,v.tag,80,yy+1,15,'#fff')
      label(c,v.name,114,yy,16,INK,'bold','left')
      if (g.done[i]) icon(c,'check',318,yy,24,aqua)
      else if (current) label(c,'本关',316,yy,12,aqua)
      else if (g.saves[i] && g.saves[i].length) label(c,'继续',316,yy,12,'#995821')
      g.zone('level'+i,195,yy,294,57,i)
    })
    label(c,'已通关  '+g.done.filter(Boolean).length+' / '+levels.length,195,y+403,15,aqua)
    return
  }
  if (modal==='help') {
    const lines=[
      ['整包拿走','点哪一端，哪件先进入结账台。'],
      ['三件就消','位置不限，消完再放入赠品。'],
      ['留意空位','第七件没消掉，结账台就满了。'],
      ['清空过关',round.level.belt?'从两头拿，取完全部商品。':'拿绿色边框的包，露出下面的货。']
    ]
    lines.forEach(([a,b],i)=>{
      const yy=y+86+i*62
      oval(c,74,yy+8,15,15,aqua)
      label(c,String(i+1),74,yy+8,15,'white')
      label(c,a,100,yy,16,INK,'bold','left')
      label(c,b,100,yy+23,13.4,'#885133','normal','left')
    })
    action('close','知道了',y+351)
    return
  }
  if (modal==='restart') {
    label(c,'这关会恢复到开局，通关记录保留。',195,y+95,15)
    action('close','继续玩',y+163,'white',124,130)
    action('again','重来',y+163,'orange',266,130)
    return
  }
  if (modal==='won') {
    const last=g.idx===levels.length-1
    for (let i=0;i<7;i++) {
      star(c,60+45*i,y+77+(i%2)*6,i%2?7:4,'#ffde46','#da922a')
    }
    label(c,'收完 '+round.moves.length+' 包，卖出 '+(round.moves.length*2+round.level.start.length)+' 件',195,y+117,17)
    action(last?'levels':'next',last?'返回选关':g.idx===3?'挑战加试':'下一关',y+182)
    action(last?'again':'levels',last?'再玩这关':'选关',y+241,'white')
    return
  }
  const hint = round.hint()
  const back=hint ? hint.back : 1
  if (modal==='rewind') {
    label(c,'从这里已经无法清空货架。',195,y+93,16)
    label(c,round.level.clue,195,y+122,13.3)
    action('rewind','退回 '+back+' 步并提示',y+186)
    action('close','自己想想',y+244,'white')
    return
  }
  const last = round.moves[round.moves.length-1]
  const pair = round.level.packs[last.id].pair
  const item = fruitNames[pair[last.side]]
  const firstOverflow = modal==='full' && round.states[round.states.length-2].tray.length===6
  const noPairs = new Set(round.state.tray).size===round.state.tray.length
  const reason=modal==='full' ? (firstOverflow ? item+'先入槽，没能凑成三件。':'两件都收下后，七格都占满了。') :
    (noPairs?'六件都不同，下一件必定塞满。':'露出的包都无法及时凑够三件。')
  label(c,reason,195,y+90,16)
  label(c,firstOverflow?'只剩一格时，先点手里已有两件的水果。':'换个拿取顺序，给下一包留一对。',195,y+120,13.4,'#905435')
  if (back>1) action('rewind','回到能通关的位置（'+back+' 步）',y+177)
  else action('undo','撤回一步',y+177)
  action('levels','选关',y+241,'white',124,130)
  if (back>1) action('undo','只退一步',y+241,'mango',266,130)
  else action('again','再来一次',y+241,'mango',266,130)
}

function draw(c,g,width,height) {
  const l=g.l
  c.save()
  c.translate(l.x0,l.y0)
  c.scale(l.scale,l.scale)
  c.lineCap='round'
  c.lineJoin='round'
  const f=g.flight()
  backdrop(c,l,width,height)
  header(c,g)
  shelf(c,g)
  const active=available(g.round.level,g.round.state)
  for (const p of g.round.level.packs) pack(c,g,p,active.includes(p),f)
  if (!f || !f.hits.length) banner(c,g)
  checkout(c,g,f)
  controls(c,g)
  animate(c,g,f)
  if (g.modal) overlay(c,g,width,height)
  c.restore()
}

module.exports = { draw }
