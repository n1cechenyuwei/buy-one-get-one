// Short original interface sounds. Store raw PCM WAVs in the game so there
// is no download, microphone permission or audio processing at runtime.
const fs = require('node:fs')
const path = require('node:path')
const dest = path.resolve(__dirname,'../wechatgame/sounds')
fs.mkdirSync(dest,{recursive:true})
const rate=22050
function render(name,duration,wave) {
  const n=Math.floor(duration*rate)
  const data=Buffer.alloc(44+2*n)
  data.write('RIFF')
  data.writeUInt32LE(36+2*n,4)
  data.write('WAVEfmt ',8)
  data.writeUInt32LE(16,16)
  data.writeUInt16LE(1,20)
  data.writeUInt16LE(1,22)
  data.writeUInt32LE(rate,24)
  data.writeUInt32LE(2*rate,28)
  data.writeUInt16LE(2,32)
  data.writeUInt16LE(16,34)
  data.write('data',36)
  data.writeUInt32LE(2*n,40)
  for(let i=0;i<n;i++) data.writeInt16LE(Math.round(18000*wave(i/rate)*Math.min(1,(n-i)/110)),44+2*i)
  fs.writeFileSync(path.join(dest,name+'.wav'),data)
}
function bubble(t,f,k,decay) {
  if (t<=0) return 0
  return Math.sin(2*Math.PI*(f*t+k*t*t))*Math.min(1,t*1200)*Math.exp(-decay*t)
}
render('tap',.07,t=>bubble(t,510,-2100,57))
render('drop',.1,t=>bubble(t,305,1300,44))
render('pop',.19,t=>bubble(t,480,3200,30)+.33*bubble(t-.04,1060,3800,38))
render('combo',.25,t=>bubble(t,710,4200,24)+.45*bubble(t-.062,1370,5000,21))
render('bump',.22,t=>bubble(t,210,-440,18)+.35*bubble(t-.08,150,-150,22))
render('win',.43,t=>bubble(t,580,2700,15)+.37*bubble(t-.08,1570,20,11)+.16*bubble(t-.13,2650,50,12))
