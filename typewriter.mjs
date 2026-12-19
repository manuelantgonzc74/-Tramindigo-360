// Síntesis de pulsaciones. sample devuelve muestras de audio para una frecuencia, perfil y
// variante determinados.
// La campanilla depende del retorno de carro y del perfil elegido.
// Original impact synthesis. Times in seconds, mode frequencies in Hz.
export function sample(kind,rate,variant=0,profile='classic',bell=false){
 const pc=profile==='pc', carriage=!pc&&kind==='return', ring=carriage&&bell
 const out=new Float32Array(Math.ceil(rate*(ring?.78:carriage?.38:pc?.118:.2)))
 let seed=73219+variant*92983+kind.length*173
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const space=kind==='space', erase=kind==='erase'
 const pitch=(1+.075*(rand()-.5))*({space:.72,erase:.88,return:.79}[kind]||1)
 // A short contact burst excites damped, inharmonic case and key modes.
 function strike(at,level,scale,modes,cutoff,ms){
  const start=Math.round(at*rate),a=1-Math.exp(-2*Math.PI*cutoff/rate)
  let low=0,base=0
  for(let j=0;j<rate*ms*.006&&start+j<out.length;j++){
   low+=a*(rand()*2-1-low)
   base+=(low-base)*Math.min(1,1600/rate)
   out[start+j]+=level*(low-base)*Math.exp(-1000*j/(ms*rate))
  }
  for(const [hz,gain,life] of modes){
   const w=2*Math.PI*hz*scale/rate,decay=Math.exp(-1000/(life*rate))
   const b=2*decay*Math.cos(w),c=decay*decay
   let u=0,v=-Math.sin(w)*gain*level
   for(let j=start;j<Math.min(out.length,start+rate*life*.007);j++){
    const next=b*u-c*v
    out[j]+=next;v=u;u=next
   }
  }
 }
 const shell=[[138,.25,22],[221,.23,13],[383,.16,14],[697,.09,10],[1211,.04,18]]
 const metal=[[473,.18,8],[952,.16,6],[1547,.16,10],[2537,.12,8],[3651,.07,13],[5149,.04,4]]
 const cap=[[352,.28,7],[583,.26,5],[1063,.17,4],[1884,.19,3],[3213,.13,2]]
 if(pc){
  const bottom=.004+rand()*.002,up=.048+rand()*.023
  strike(0,.29,pitch,cap,7200,1)
  strike(bottom,.85,pitch,cap,3900,2.4)
  strike(bottom+.0008,.61,1,shell,1350,3)
  if(kind!=='key')strike(bottom+.002,.38,pitch*.93,cap,4100,2)
  strike(up,.49,pitch*1.38,cap,6300,1.8)
  strike(up+.0018,.2,1,shell,1800,2)
 }else if(carriage){
  strike(0,.69,1,shell,3200,7)
  strike(.011,.46,.82,metal,5000,3)
  for(let j=0;j<23;j++){
   const at=.028+j*.0068+j*j*.00017
   strike(at,.09+.085*rand(),.7+rand()*.1,metal,3800,4)
  }
  strike(.277,.87,1,shell,2100,5)
  strike(.283,.47,.94,metal,4500,3)
  strike(.307,.29,.87,shell,2200,4)
  if(ring)strike(.002,.22,1,[[1453,.43,142],[1458,.26,134],[3389,.15,86],[5172,.08,45]],5200,1)
 }else{
  const at=.011+rand()*.006
  strike(0,.34,pitch,cap,3700,2.8)
  strike(.004,.22,pitch,metal,4900,2)
  if(!space&&!erase){
   strike(at,.99,1,shell,3150,4.1)
   strike(at+.0006,.86,pitch,metal,7100,2.7)
   strike(at+.003,.33,pitch*1.12,metal,5500,1.6)
  }else{
   strike(at,.84,pitch,shell,2050,5)
   strike(at+.003,.47,erase?1.11:.62,metal,3900,3)
  }
  strike(at+.012,.4,erase?1.18:.92,metal,5300,2)
  strike(at+.019,.28,1,shell,2400,3)
  strike(.059+rand()*.02,.3,pitch,metal,4800,2.6)
 }
 // Early desk reflections and soft limiting, with a short fade to silence.
 for(const [delay,gain] of [[.0023,.15],[.0067,-.105],[.013,.06]]){
  const n=Math.round(rate*delay)
  for(let i=out.length-1;i>=n;i--)out[i]+=out[i-n]*gain
 }
 for(let i=0;i<out.length;i++)out[i]=.8*Math.tanh(out[i])*Math.min(1,(out.length-1-i)/(.006*rate))
 return out
}
let context
const cache=new Map()
export function playKey(kind,volume,profile='classic',bell=false){
 if(!(volume>0))return
 try{
  const ctx=context??=new AudioContext({latencyHint:'interactive'})
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  const n=Math.floor(Math.random()*(kind==='key'?12:3)),id=[profile,kind,n,kind==='return'&&profile!=='pc'&&!!bell].join('-')
  if(!cache.has(id)){
   const data=sample(kind,ctx.sampleRate,n,profile,bell),buf=ctx.createBuffer(1,data.length,ctx.sampleRate)
   buf.copyToChannel(data,0);cache.set(id,buf)
  }
  const src=ctx.createBufferSource(),g=ctx.createGain()
  src.buffer=cache.get(id);g.gain.value=Math.min(100,volume)*.005
  src.connect(g);g.connect(ctx.destination);src.start()
 }catch{}
}
