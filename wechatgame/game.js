'use strict'

const { Shop } = require('./js/shop')
const key = 'market-duo-1'
const canvas = wx.createCanvas()
const sounds = Object.create(null)

const shop = new Shop({
  canvas,
  size() {
    const w=wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    const menu=wx.getMenuButtonBoundingClientRect ? wx.getMenuButtonBoundingClientRect() : null
    const top=Math.max(w.safeArea && w.safeArea.top || 0, menu && menu.bottom ? menu.bottom+3 : 0)
    const bottom=w.safeArea && w.safeArea.bottom ? Math.max(0,w.windowHeight-w.safeArea.bottom) : 0
    return {width:w.windowWidth, height:w.windowHeight, dpr:w.pixelRatio, top, bottom}
  },
  save(data) {
    try { wx.setStorageSync(key,data) } catch (_) { /* Playable with storage disabled. */ }
  },
  load() {
    try { return wx.getStorageSync(key) } catch (_) { return null }
  },
  frame(fn) { requestAnimationFrame(fn) },
  later(fn,ms) { setTimeout(fn,ms) },
  play(name) {
    if (!wx.createInnerAudioContext) return
    let s=sounds[name]
    if (!s) {
      s=wx.createInnerAudioContext()
      s.src='sounds/'+name+'.wav'
      s.volume=.62
      sounds[name]=s
    } else s.stop()
    s.play()
  },
  pulse() { if (wx.vibrateShort) wx.vibrateShort({type:'light',fail() {}}) }
})

let finger=null
wx.onTouchStart(e=>{
  if (finger!==null || !e.changedTouches.length) return
  const t=e.changedTouches[0]
  finger=t.identifier
  shop.down(t.clientX,t.clientY)
})
wx.onTouchEnd(e=>{
  for (const t of e.changedTouches) {
    if (t.identifier!==finger) continue
    finger=null
    shop.up(t.clientX,t.clientY)
    break
  }
})
wx.onTouchCancel(()=>{finger=null; shop.cancel()})
wx.onHide(()=>{
  finger=null
  shop.hide()
  Object.keys(sounds).forEach(name=>sounds[name].stop())
})
wx.onShow(()=>shop.show())
if (wx.onWindowResize) wx.onWindowResize(()=>shop.resize())
