const test = require('node:test')
const assert = require('node:assert/strict')
const { Shop } = require('../wechatgame/js/shop')
const { levels } = require('../wechatgame/js/levels')
const { endAt } = require('../wechatgame/js/layout')

// This adapter captures calls to the native entry point without starting an IDE.
function simulator(width = 390, height = 844, top = 88, bottom = 34, dpr = 3) {
  const callbacks = {}, frames = [], played = []
  let saved=null
  const context = new Proxy({
    createLinearGradient:()=>({addColorStop(){}})
  }, { get:(obj,key)=>obj[key] || function() {} })
  const canvas = { getContext:()=>context }
  const api = {
    createCanvas:()=>canvas,
    getWindowInfo:()=>({windowWidth:width,windowHeight:height,pixelRatio:dpr,safeArea:{top, bottom:height-bottom}}),
    getMenuButtonBoundingClientRect:()=>({bottom:top-3}),
    setStorageSync(k,data){saved=structuredClone(data)},
    getStorageSync(){return saved},
    createInnerAudioContext(){return {stop(){},play(){played.push(this.src)}}}
  }
  for (const key of ['TouchStart','TouchEnd','TouchCancel','Show','Hide','WindowResize']) {
    api['on'+key]=f=>callbacks[key]=f
  }
  const adapter = {
    canvas, size:()=>({width,height,top,bottom,dpr}), frame:f=>frames.push(f), later(){},
    play:id=>played.push(id), pulse(){}, load:()=>saved, save:data=>api.setStorageSync('',data)
  }
  return {api,adapter,callbacks,frames,played,read:()=>saved}
}

function tap(g,key,side=0) {
  const z=g.zones.find(t=>t.key===key)
  assert.ok(z,'Missing visible action '+key)
  const target = key==='p'+z.id ? endAt(g.l.rects[z.id],side) : z
  const x = target.x*g.l.scale+g.l.x0, y=target.y*g.l.scale+g.l.y0
  assert.equal(g.locate(x,y).key,key)
  g.down(x,y)
  g.up(x,y)
}

function clock(t) {
  let now=100000
  t.mock.method(Date,'now',()=>now)
  return function tick(sim,ms=1200) {
    for (let elapsed=0;elapsed<ms;elapsed+=40) {
      now+=40
      sim.frames.splice(0).forEach(f=>f(now))
    }
  }
}

test('横竖屏和安全区，全部关卡两端点击与提示通关', t=>{
  const tick=clock(t)
  for (const dims of [[320,568,60,0],[390,844,88,34],[430,932,96,34],[393,852,100,34],
    [768,1024,64,20],[1280,720,40,0],[2560,1080,58,14],[1080,2340,192,60]]) {
    const sim=simulator(...dims)
    const g=new Shop(sim.adapter)
    for (const level of levels) {
      tap(g,'levels')
      tap(g,'level'+level.index)
      assert.equal(g.idx,level.index)
      for (const z of g.zones) {
        const {x0,y0,scale}=g.l
        assert.ok(x0+(z.x-z.w/2)*scale>=0 && x0+(z.x+z.w/2)*scale<=dims[0],z.key)
        assert.ok(y0+(z.y-z.h/2)*scale>=dims[2] && y0+(z.y+z.h/2)*scale<=dims[1]-dims[3],z.key)
      }
      for (let i=0;i<level.packs.length;i++) {
        tap(g,'hint')
        assert.ok(g.hint)
        tap(g,'p'+g.hint.id,g.hint.side)
        assert.ok(g.anim)
        tap(g,'levels') // ignore a second touch during delivery
        assert.equal(g.modal,null)
        tick(sim)
        assert.equal(g.anim,null)
      }
      assert.equal(g.modal,'won')
      assert.equal(g.round.state.tray,'')
      assert.ok(g.done[level.index])
    }
    assert.ok(sim.played.includes('combo'))
    assert.ok(new Shop(sim.adapter).done.every(Boolean))
  }
})

test('模拟器交互 · 锁包、弹窗遮挡、音效、误触、提示倒回、重置',t=>{
  const tick=clock(t)
  const sim=simulator(), g=new Shop(sim.adapter)
  tap(g,'locked1')
  assert.equal(g.round.moves.length,0)
  tap(g,'help')
  assert.ok(!g.zones.some(z=>z.key==='p0'))
  tap(g,'close')
  tap(g,'sound')
  assert.equal(g.sound,false)
  tap(g,'p0',0)
  tick(sim)
  assert.equal(g.modal,'full')
  tap(g,'undo')
  assert.equal(g.round.state.tray,'aaggwl')
  tap(g,'levels')
  tap(g,'level2')
  tap(g,'p8')
  tick(sim)
  tap(g,'hint')
  assert.equal(g.modal,'rewind')
  tap(g,'rewind')
  assert.ok(g.hint && g.hint.id!==8)
  tap(g,'p0')
  tick(sim)
  tap(g,'reset')
  tap(g,'close')
  assert.equal(g.round.moves.length,1)
  tap(g,'reset')
  tap(g,'again')
  assert.equal(g.round.moves.length,0)
  for (const id of [8,0,4]) {
    tap(g,'p'+id)
    tick(sim)
  }
  assert.equal(g.modal,'stuck')
  tap(g,'rewind')
  assert.equal(g.round.moves.length,0)
  assert.equal(g.modal,null)
  assert.ok(g.hint && g.hint.id!==8)
})

test('微信原生入口 · 手势取消、双指干扰、缩放、切后台后恢复', t=>{
  const tick=clock(t)
  const sim=simulator()
  global.wx=sim.api
  global.requestAnimationFrame=sim.adapter.frame
  t.after(()=>{delete global.wx;delete global.requestAnimationFrame})
  const {callbacks}=sim
  require('../wechatgame/game')
  assert.equal(sim.adapter.canvas.width,1170)
  const start = {changedTouches:[{identifier:0,clientX:149,clientY:280}]}
  const stray = {changedTouches:[{identifier:1,clientX:254,clientY:280}]}
  callbacks.TouchStart(start)
  callbacks.TouchCancel()
  callbacks.TouchEnd(start)
  assert.equal(sim.read(),null)
  callbacks.TouchStart(start)
  callbacks.TouchEnd(stray)
  callbacks.TouchEnd(start)
  callbacks.Hide()
  assert.deepEqual(sim.read().saves[0],[{id:0,side:1}])
  callbacks.Show()
  tick(sim)
  callbacks.WindowResize()
  assert.ok(sim.played.includes('sounds/pop.wav'))
})
