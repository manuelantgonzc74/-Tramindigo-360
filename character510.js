// SPDX-License-Identifier: GPL-3.0-only
// El generador combina listas locales. Nunca envía los nombres de la novela a la IA.
import {resize} from './patterns'
import './character510.css'
const pools={
 Hispano:['Inés Luz Alba Clara Mireya Helena Julia Paula Elisa Mar Nuria Amaya','Mateo Tomás Gabriel Mauro Darío Bruno Hugo Adrián Joel Pablo Simón Elías','Ríos Cabrera Solís Luna Acosta Reyes Vega Fuentes Alba Santos Torres Molina'],
 Fantasía:['Elyra Aelis Veyra Alara Isil Nara Saira Miriel Liora Ysra Thea Oria','Eron Talion Kael Narel Estan Oren Tharen Arel Idris Darel Varin Ruan','Albaclara Lunargenta Ventogris Velamar Nieblaalta Rocaluz Silvamar Brumazul Alborrojo Cendal'],
 Anglófono:['Ivy Charlotte Nora Rose Hazel Lily Grace Eleanor June Hannah Audrey Alice','Jack Oliver James Elliot Caleb Owen Henry Isaac Liam Noah Thomas Robin','Wells Lane Parker Bell Shaw Rivers Scott Brooks Harper Dawson Bennett Reid'],
 'Ciencia ficción':['Rin Uma Nyx Elia Kaia Isa Nova Sel Asha Lyra Rae Enya','Zan Elio Ren Kit Sol Neo Aris Kai Nil Teo Dex Jax','Voss Orbis Lux Vex Ion Andar Zen Taren Hale Rho Nox Vale']
}
export const portraitOK=v=>typeof v==='string'&&v.length<1500000&&/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+={0,2}$/.test(v)
export const tools510='<div class="cast510"><div><select aria-label="Estilo del nombre">'+Object.keys(pools).map(x=>'<option>'+x+'</option>').join('')+
 '</select><select aria-label="Tipo de nombre"><option>Todos</option><option>Femenino</option><option>Masculino</option></select>'+
 '<button type="button">Sugerir nombres</button></div><div class="names510" aria-live="polite"></div>'+
 '<div><img hidden alt="Retrato de referencia"><label>Imagen de referencia · JPG, PNG o WebP hasta 10 MB<input type="file" accept="image/png,image/jpeg,image/webp"></label>'+
 '<button type="button" hidden>Quitar imagen</button><span role="status"></span></div></div>'

// Se edita una copia hasta pulsar Guardar. Cerrar la ficha descarta todos los cambios.
export function bindCharacter(form,person,cast){
 const box=form.querySelector('.cast510'), name=form.querySelector('input')
 const [style,kind]=box.querySelectorAll('select'), list=box.querySelector('.names510')
 const [suggest,remove]=box.querySelectorAll('button')
 const norm=s=>s.trim().normalize('NFC').toLowerCase()
 const taken=new Set(cast.map(c=>norm(c.title)))
 style.onchange=kind.onchange=suggest.onclick=()=>{
   const [f,m,last]=pools[style.value]
   const first=[f+' '+m,f,m][kind.selectedIndex]
   const old=new Set([...list.children].map(b=>b.textContent))
   const options=first.split(' ').flatMap(a=>last.split(' ').map(b=>a+' '+b))
     .filter(s=>!old.has(s)&&!taken.has(norm(s))&&norm(s)!==norm(name.value))
   list.replaceChildren()
   while(options.length&&list.children.length<6){
     const b=document.createElement('button')
     b.type='button'
     b.textContent=options.splice(Math.floor(Math.random()*options.length),1)[0]
     b.onclick=()=>{name.value=b.textContent;name.focus()}
     list.append(b)
   }
   if(!list.children.length)list.textContent='Prueba otro estilo o tipo de nombre.'
 }
 const input=box.querySelector('input'), img=box.querySelector('img')
 const status=box.querySelector('[role=status]'), save=form.querySelector('[type=submit]')
 let photo=portraitOK(person.portrait510)?person.portrait510:''
 function display(){
   img.hidden=remove.hidden=!photo
   if(photo)img.src=photo
   else img.removeAttribute('src')
 }
 display()
 remove.onclick=()=>{photo='';status.textContent='';display()}
 input.onchange=async()=>{
   const file=input.files[0]
   if(!file)return
   input.value=''
   input.disabled=save.disabled=remove.disabled=true
   status.textContent='Preparando imagen…'
   try{
     // La misma conversión que en las notas evita guardar rutas o metadatos originales.
     const data=await resize(file)
     if(!portraitOK(data))throw Error()
     photo=data;status.textContent='';display()
   }catch{status.textContent='Imagen no válida. Usa PNG, JPG o WebP hasta 10 MB.'}
   finally{input.disabled=save.disabled=remove.disabled=false}
 }
 form.addEventListener('submit',e=>{
   if(save.disabled){e.stopImmediatePropagation();e.preventDefault()}
 },true)
 return ()=>{if(photo)person.portrait510=photo;else delete person.portrait510}
}
