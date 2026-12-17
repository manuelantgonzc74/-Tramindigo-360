// Gestiona la imagen de la barra lateral. showBanner presenta la elección y chooseBanner permite
// cambiarla.
// Este recurso visual es independiente de la portada de impresión de cover42.js.
import {landscape} from './art'
const names=['Valle índigo','Bosque de bruma','Faro al alba','Ciudad de noche','Dunas de cobre','Cumbres de hielo']
function paint(canvas,id){
 if(!id)return landscape(canvas)
 const c=canvas.getContext('2d'),sky=c.createLinearGradient(0,0,0,270)
 const [top,base,ink]=[[],['#095359','#f7eab6','#082e35'],['#6684bc','#ffac80','#112d50'],['#131639','#c76f99','#16152e'],['#ca5241','#ffdd89','#702438'],['#246899','#cef6ff','#142f53']][id]
 sky.addColorStop(0,top);sky.addColorStop(.62,base);sky.addColorStop(1,ink)
 let seed=id*149
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function path(points,color){c.fillStyle=color;c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();c.fill()}
 rect(0,0,600,270,sky)
 for(let i=0;i<100;i++)rect(rnd()*600,rnd()*130,2,2,'#fff9')
 const x=[0,352,180,414,345,148][id]
 c.fillStyle='#fff3cc';c.beginPath();c.arc(x,80,id===4?52:32,0,7);c.fill()
 if(id===3){
  for(let k=0;k<3;k++){
   for(let i=0;i<600;){
    const w=26+~~(rnd()*45),y=50+k*52+rnd()*94
    c.globalAlpha=.45+k*.27;rect(i,y,w,270,ink);rect(i+7,y-15,2,16,ink)
    for(let u=6;u<w-6;u+=10)for(let v=y+9;v<245;v+=14)if(rnd()<.32)rect(i+u,v,4,6,'#ffd08b')
    i+=w+3
   }
  }
 }else if(id===2){
  rect(0,135,600,135,'#3c7494')
  for(let i=0;i<390;i++){let u=rnd()*600,v=rnd()*135;rect(u,135+v,25*rnd(),2,Math.abs(u-x)<25+v*.4?'#ffd793':'#bfe4eb66')}
  path([[280,270],[327,200],[391,164],[472,161],[530,123],[600,100],[600,270]],ink)
  path([[402,165],[411,64],[431,64],[440,165]],'#fff2cf')
  path([[408,100],[434,100],[436,123],[406,123]],'#b94241')
  rect(405,56,32,16,ink);rect(412,57,18,12,'#ffdb80');path([[400,56],[421,39],[442,56]],ink)
  for(let i=0;i<4;i++){const a=240+i*32,b=46+rnd()*40;path([[a,b],[a+11,b+4],[a+22,b-2],[a+11,b+9]],ink)}
 }else{
  for(let k=0;k<4;k++){
   c.globalAlpha=.28+k*.24
   if(id===5){
    for(let i=-120;i<670;i+=150){
     let a=i+rnd()*75,b=35+rnd()*50+k*50
     path([[a-140,b+160],[a,b],[a+155,b+160]],ink)
     path([[a-52,b+59],[a,b],[a+51,b+53],[a+11,b+29],[a-4,b+49],[a-8,b+29]],'#e2f3fe')
    }
   }else for(let i=0;i<601;i+=2){
    const y=118+k*37+Math.sin(i/96+k*2)*34+Math.sin(i/58+k)*9
    rect(i,y,2,270,ink)
    if(id===1&&rnd()<.28){
     const h=12+rnd()*(16+32*k)
     for(let t=0;t<3;t++)path([[i,y-h+t*h*.22],[i-h*.18,y-h*.42+t*h*.23],[i+h*.18,y-h*.42+t*h*.23]],ink)
    }
   }
  }
 }
 c.globalAlpha=1
}
function valid(v){return typeof v==='string'&&v.length<250000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(v)}
export function showBanner(canvas,key){
 if(!valid(key))return paint(canvas,Number.isInteger(key)&&names[key]?key:0)
 const img=new Image()
 img.onload=()=>canvas.getContext('2d').drawImage(img,0,0,600,270)
 img.onerror=()=>paint(canvas,0)
 img.src=key
}
export function chooseBanner(book,d,modal,esc){
 let custom=valid(book.banner)?book.banner:null,choice=custom?6:Number.isInteger(book.banner)&&names[book.banner]?book.banner:0
 modal('Imagen de la novela','<div class="banners"><div class="bannerPreview"><canvas width="600" height="270"></canvas><span>'+esc(book.title)+'</span></div><div class="bannerGrid">'+[...names,'Mi imagen'].map((name,i)=>'<button type="button" data-scene="'+i+'"><canvas width="600" height="270"></canvas>'+name+'</button>').join('')+'</div><button type="button" id="uploadBanner">Elegir imagen del equipo…</button><input hidden type="file" accept="image/jpeg,image/png,image/webp"><small role="status"></small><button type="button" id="originalBanner">Restaurar imagen original</button></div>',()=>{book.banner=choice===6?custom:choice})
 const root=d.querySelector('.banners'),file=root.querySelector('input'),apply=d.querySelector('.primary'),status=root.querySelector('small'),buttons=[...root.querySelectorAll('[data-scene]')]
 apply.textContent='Guardar imagen'
 const guide='JPG, PNG o WebP · Hasta 12 MB. Se guarda una copia recortada solo en esta novela.'
 function select(i){
  choice=i;status.textContent=guide
  buttons[6].hidden=!custom
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  const preview=root.querySelector('canvas').cloneNode()
  root.querySelector('canvas').replaceWith(preview)
  showBanner(preview,i===6?custom:i)
 }
 buttons.forEach((b,i)=>{if(i<6||custom)showBanner(b.querySelector('canvas'),i===6?custom:i);b.onclick=()=>select(i)})
 select(choice)
 root.querySelector('#originalBanner').onclick=()=>select(0)
 root.querySelector('#uploadBanner').onclick=()=>file.click()
 file.onchange=async()=>{
  const f=file.files[0];file.value=''
  if(!f)return
  if(f.size>12*1024*1024||!['image/png','image/jpeg','image/webp'].includes(f.type)){status.textContent=guide;return}
  apply.disabled=true;status.textContent='Preparando imagen…'
  const url=URL.createObjectURL(f)
  try{
   const img=new Image();img.src=url;await img.decode()
   if(!root.isConnected)return
   const canvas=buttons[6].querySelector('canvas'),ctx=canvas.getContext('2d')
   const scale=Math.max(600/img.width,270/img.height),w=img.width*scale,h=img.height*scale
   ctx.fillStyle='#232039';ctx.fillRect(0,0,600,270)
   ctx.drawImage(img,(600-w)/2,(270-h)/2,w,h)
   const src=canvas.toDataURL('image/jpeg',.85)
   if(!valid(src))throw Error()
   custom=src;select(6)
  }catch{status.textContent='No se pudo leer la imagen. Prueba otro JPG, PNG o WebP.'}
  finally{URL.revokeObjectURL(url);apply.disabled=false}
 }
}
