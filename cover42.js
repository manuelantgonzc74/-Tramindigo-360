// Prepara una portada frontal para print38.js. Recibe un archivo, dimensiones de página y una
// opción de recorte.
// El resultado es un lienzo con fondo blanco para componer el PDF.
// La misma imagen normalizada alimenta la vista previa y el PDF.
export async function cover42(file,w,h,crop){
 if(file.size>15*1024*1024)throw Error('La portada supera los 15 MiB.')
 const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer())
 if(!(bytes[0]===255&&bytes[1]===216&&bytes[2]===255||bytes.slice(0,8).join()==='137,80,78,71,13,10,26,10'))throw Error('Selecciona una imagen JPEG o PNG.')
 let img
 try{img=await createImageBitmap(file)}catch{throw Error('No se pudo abrir la portada.')}
 try{
 const c=document.createElement('canvas')
 const k=Math.min(300/72,3600/Math.max(w,h))
 c.width=Math.round(w*k);c.height=Math.round(h*k)
 const ctx=c.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)
 const scale=(crop?Math.max:Math.min)(c.width/img.width,c.height/img.height)
 const width=img.width*scale,height=img.height*scale
 ctx.drawImage(img,(c.width-width)/2,(c.height-height)/2,width,height)
 return c
 }finally{img.close()}
}
