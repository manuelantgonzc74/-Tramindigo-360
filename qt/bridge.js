(() => {
 const waiting=new Map()
 let next=0
 const connected=new Promise(resolve=>new QWebChannel(qt.webChannelTransport,channel=>{
   const api=channel.objects.library
   api.answer.connect(raw=>{
     const msg=JSON.parse(raw), cb=waiting.get(msg.id)
     if(msg.id===0){
       for(const task of waiting.values())task.reject(new Error(msg.error))
       waiting.clear()
       return
     }
     if(!cb)return
     waiting.delete(msg.id)
     if(msg.error)cb.reject(new Error(msg.error))
     else cb.resolve(msg.value)
   })
   resolve(api)
 }))
 window.plumaAPI=async(_,action,data={})=>{
   const api=await connected
   const value=await new Promise((resolve,reject)=>{
     const id=++next
     waiting.set(id,{resolve,reject})
     api.send(JSON.stringify({id,action,data}))
   })
   if(action==='sound'&&value){
     const audio=new Audio('data:audio/wav;base64,'+value)
     await audio.play()
     return true
   }
   return value
 }
})()
