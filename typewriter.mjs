// Damped resonances excited by filtered noise. No recordings or network requests.
export function sample(kind,rate,variant=0,profile='classic',bell=false){
 const pc=profile==='pc', carriage=!pc&&kind==='return', ring=carriage&&bell
 const out=new Float32Array(Math.ceil(rate*(ring?.65:carriage?.32:pc?.105:.155)))
 let seed=2149+variant*2473+kind.length*311
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const pitch=(.95+.10*rand())*({space:.72,erase:.9,return:.77}[kind]||1)
 // Body and keycap modes share the same short impact.
 function hit(at,level,freq,decay,brightness){
  const offset=Math.round(rate*at),k=2*Math.PI*freq/rate
  let low=0,mid=0,dc=0
  const a=1-Math.exp(-k*brightness),b=1-Math.exp(-k*.35)
  for(let j=0;j<rate*decay*7&&offset+j<out.length;j++){
   const t=j/rate,x=j*k
   low+=a*(rand()*2-1-low);mid+=a*(low-mid);dc+=b*(mid-dc)
   const body=.28*Math.sin(x)+.16*Math.sin(x*1.61)+.09*Math.sin(x*2.76)
   out[offset+j]+=level*(1-Math.exp(-t/.00065))*Math.exp(-t/decay)*(body+1.8*(mid-dc)*Math.exp(-t/(decay*1.4)))
  }
 }
 if(pc){
  hit(0,.64,358*pitch,.007,4.6)
  hit(.003,.28,196*pitch,.012,3)
  hit(.037+rand()*.009,.24,586*pitch,.005,4.2)
 }else if(carriage){
  hit(0,.59,182,.019,6)
  for(let j=0;j<13;j++)hit(.033+j*.009+j*j*.00034,.07+.045*rand(),340+rand()*70,.006,4)
  hit(.212,.55,145,.015,5);hit(.229,.2,357,.008,5)
  if(ring)for(let i=0;i<out.length;i++){
   const t=i/rate,x=2*Math.PI*1320*t
   out[i]+=.046*(1-Math.exp(-t*380))*Math.exp(-t*9)*(Math.sin(x)+.32*Math.sin(x*2.38))
  }
 }else{
  hit(0,.31,427*pitch,.007,5)
  hit(.011+rand()*.004,.75,220*pitch,.014,8.5)
  hit(.016,.32,675*pitch,.009,4.2)
  hit(.024,.14,1050*pitch,.017,2.6)
  hit(.052+rand()*.012,.25,332*pitch,.01,5)
 }
 return out
}
let context
const cache=new Map()
export function playKey(kind,volume,profile='classic',bell=false){
 if(!(volume>0))return
 try{
  const ctx=context??=new AudioContext({latencyHint:'interactive'})
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  const n=kind==='key'?Math.floor(Math.random()*9):0,id=[profile,kind,n,!!bell].join('-')
  if(!cache.has(id)){
   const data=sample(kind,ctx.sampleRate,n,profile,bell),buf=ctx.createBuffer(1,data.length,ctx.sampleRate)
   buf.copyToChannel(data,0);cache.set(id,buf)
  }
  const src=ctx.createBufferSource(),g=ctx.createGain()
  src.buffer=cache.get(id);g.gain.value=Math.min(100,volume)*.005
  src.connect(g);g.connect(ctx.destination);src.start()
 }catch{}
}
