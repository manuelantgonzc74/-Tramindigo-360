// SPDX-License-Identifier: GPL-3.0-only
// El compilador añade el motor y la lista fija de voces antes de este código.
// Solo se admiten fragmentos breves de texto plano. El espacio inicial impide
// que una frase iniciada por guion se interprete como opción de eSpeak.
// La implementación de eSpeak incluida en meSpeak 2.0.2 puede agotar sus
// descriptores virtuales tras unas 80 llamadas. Reciclar el motor entre
// fragmentos conserva la lectura continua incluso en novelas largas.
let engine,uses=0
self.onmessage=({data})=>{
 const {id,voice,text,rate=1}=data||{}
 if(!Number.isSafeInteger(id))return
 try{
  if(!voices.has(voice)||!Number.isFinite(rate)||rate<.6||rate>1.6||
    typeof text!=='string'||text.length>300||!text.trim())throw Error()
  if(!engine||uses>=48){
   engine=createEngine()
   uses=0
  }
  if(!engine.isVoiceLoaded(voice))engine.loadVoice(voices.get(voice))
  uses++
  const phrase=' '+text.replace(/[\u0000-\u001f\u007f]/g,' ')
  const wav=engine.speak(phrase,{voice,speed:Math.round(165*rate),rawdata:true})
  if(!(wav instanceof ArrayBuffer)||wav.byteLength<=44)throw Error()
  self.postMessage({id,wav},[wav])
 }catch{
  // Los diagnósticos nunca contienen el manuscrito ni argumentos del motor.
  engine=null
  self.postMessage({id,error:true})
 }
}
