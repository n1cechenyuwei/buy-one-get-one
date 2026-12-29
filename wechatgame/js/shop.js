'use strict'
const { levels, fruitNames } = require('./levels')
const { Round, available } = require('./rules')
const { layout } = require('./layout')
const { draw } = require('./view')

// Timings in milliseconds. One input settles a whole pack, including both
// possible triples, before another pack or a modal can receive taps.
const FLY = 196
const POP = 222
const PAUSE = 46

class Shop {
  constructor(platform) {
    this.platform = platform
    this.ctx = platform.canvas.getContext('2d')
    this.now = Date.now()
    this.zones = []
    this.reveal = []
    this.revealTime = 0
    this.press = null
    this.anim = null
    this.suspended = false
    this.pending = false
    const saved = platform.load() || {}
    this.saves = levels.map((_,i) => saved.saves && Array.isArray(saved.saves[i]) ? saved.saves[i] : [])
    this.done = levels.map((_,i) => !!(saved.done && saved.done[i]))
    this.sound = saved.sound !== false
    this.open(Number.isInteger(saved.idx) && levels[saved.idx] ? saved.idx : 0)
    this.resize()
  }
  open(idx, fresh = false) {
    this.idx = idx
    this.round = new Round(levels[idx], fresh ? [] : this.saves[idx])
    this.hint = this.anim = this.press = null
    this.reveal = []
    this.notice = ''
    const status = this.round.status
    this.modal = status === 'playing' ? null : status
    this.previousModal = null
    if (this.l) this.arrange()
  }
  save() {
    this.saves[this.idx] = this.round.moves.slice()
    this.platform.save({ idx: this.idx, saves: this.saves, done: this.done, sound: this.sound })
  }
  resize() {
    const { width, height, dpr, top, bottom } = this.platform.size()
    this.width = width
    this.height = height
    this.top = top
    this.bottom = bottom
    this.dpr = Math.min(dpr || 1, 3)
    this.platform.canvas.width = Math.round(width*this.dpr)
    this.platform.canvas.height = Math.round(height*this.dpr)
    this.press = null
    this.arrange()
    this.paint()
  }
  arrange() {
    this.l = layout(this.width, this.height, this.top, this.bottom, this.round.level)
  }
  zone(key, x, y, w, h, id) { this.zones.push({key,x,y,w,h,id}) }
  locate(x, y) {
    const px = (x - this.l.x0) / this.l.scale
    const py = (y - this.l.y0) / this.l.scale
    const z = this.zones.find(b => Math.abs(b.x-px) <= b.w/2 && Math.abs(b.y-py) <= b.h/2)
    return z && { ...z, side: px < z.x ? 0 : 1, px, py }
  }
  down(x,y) {
    if (this.anim || this.press || this.suspended || Date.now() < this.unlockAt) return
    this.press = this.locate(x,y)
    if (this.press) this.paint()
  }
  cancel() { this.press=null; this.paint() }
  up(x,y) {
    const p = this.press
    if (!p) return
    this.press = null
    const end = this.locate(x,y)
    if (end && end.key===p.key && Math.hypot(p.px-end.px,p.py-end.py)<18) {
      this.now=Date.now()
      this.act(p)
    }
    this.paint()
  }
  play(name) { if (this.sound) this.platform.play(name) }
  say(text, duration=2450) {
    this.notice=text
    this.noticeUntil=this.now+duration
    this.platform.later(()=>this.paint(),duration+25)
  }
  showHint() {
    const hint=this.round.hint()
    if (!hint) return
    if (hint.back) { this.modal='rewind'; return }
    if (!hint.next) return
    this.hint=hint.next
    this.hintAt=this.now
    const p=this.round.level.packs[this.hint.id]
    this.notice='试试'+p.label+'，先点'+fruitNames[p.pair[this.hint.side]]
    this.noticeUntil=Infinity
  }
  act(p) {
    const k=p.key
    const r=this.round
    this.notice=''
    this.hint=null
    if (k.startsWith('locked')) {
      this.say(r.level.belt?'从两头开始，先拿亮着的包':'先拿同一列上面亮着的包')
      return
    }
    if (k==='p'+p.id) {
      const before=available(r.level,r.state)
      const events=r.take(p.id,p.side)
      if (!events) return
      this.anim={ id:p.id, events, start:this.now, sounded:-1, before }
      this.play('tap')
      if (r.status==='won') this.done[this.idx]=true
      this.save()
      return
    }
    if (k==='sound') this.sound=!this.sound
    this.play('tap')
    switch(k) {
      case 'levels':
        this.previousModal=this.modal
        this.modal='levels'
        break
      case 'help': this.modal='help'; break
      case 'close':
        this.modal=this.modal==='levels'?this.previousModal:null
        this.previousModal=null
        break
      case 'undo':
        r.undo()
        this.modal=null
        this.reveal=[]
        break
      case 'reset':
        if (r.moves.length) this.modal='restart'
        else this.say('已在开局')
        break
      case 'again': this.open(this.idx,true); break
      case 'next': this.open((this.idx+1)%levels.length,true); break
      case 'rewind': {
        const steps=r.hint().back
        for (let n=0;n<steps;n++) r.undo()
        this.modal=null
        this.showHint()
        break
      }
      case 'hint': this.showHint(); break
      default:
        if (k==='level'+p.id) {
          const target=new Round(levels[p.id],this.saves[p.id])
          this.open(p.id,target.status==='won')
        }
    }
    this.save()
  }
  flight() {
    const a=this.anim
    if (!a) return null
    let ms=this.now-a.start
    for (let i=0;i<a.events.length;i++) {
      const e=a.events[i]
      const span=FLY+(e.hits.length ? POP : PAUSE)
      if (ms < span) {
        if (ms >= FLY && a.sounded < i) {
          a.sounded=i
          const combo=i===1 && a.events[0].hits.length
          this.play(e.hits.length ? (combo?'combo':'pop') : 'drop')
          if (e.hits.length && this.sound) this.platform.pulse()
        }
        return {
          event:e,index:i,fly:Math.min(1,ms/FLY),tray:ms<FLY?e.before:e.placed,
          pop:Math.max(0,(ms-FLY)/POP),hits:ms<FLY?[]:e.hits
        }
      }
      ms-=span
    }
    this.anim=null
    const status=this.round.status
    if (status!=='playing') {
      this.modal=status
      this.unlockAt=this.now+220
      this.play(status==='won'?'win':'bump')
    } else {
      this.reveal=available(this.round.level,this.round.state).filter(p=>!a.before.includes(p)).map(p=>p.id)
      this.revealTime=this.now
    }
    return null
  }
  paint() {
    if (this.suspended) return
    this.now=Date.now()
    if (this.now >= this.noticeUntil) this.notice=''
    this.zones.length=0
    const c=this.ctx
    c.save()
    c.scale(this.dpr,this.dpr)
    draw(c,this,this.width,this.height)
    c.restore()
    if (!this.pending && (this.anim || (this.hint && this.now-this.hintAt<1500) || this.now-this.revealTime<250)) {
      this.pending=true
      this.platform.frame(()=>{this.pending=false; this.paint()})
    }
  }
  hide() {
    this.press=null
    this.suspended=true
    this.save()
  }
  show() {
    this.suspended=false
    this.pending=false
    this.resize()
  }
}

module.exports = { Shop }
