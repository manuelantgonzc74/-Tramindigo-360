// SPDX-License-Identifier: GPL-3.0-only
// Las preferencias solo contienen identificadores. Iconos, títulos y órdenes
// se obtienen del mismo catálogo local que alimenta los menús del editor.
export const destinations=[
 {id:'side',label:'Barra lateral izquierda'},
 {id:'tab370',label:'Escritura'},
 {id:'tab371',label:'Planificación'},
 {id:'tab372',label:'Revisión'},
 {id:'tab373',label:'Aspecto'}
]
export const defaults={
 side:['page0','page1','page2','page3','page4'],
 tab370:['page0','new','page4','find','export'],
 tab371:['cork','folderAdd','mind','page2','v3timeline','v3board'],
 tab372:['motor42','split37','all37','replace37','review','style32','dictionary'],
 tab373:['colors35','patterns36','v3appearance','ruler','ambience']
}
// Conservar los nombres breves de la cinta clásica, con el título completo
// disponible al pasar el ratón. Los interruptores muestran la acción vigente.
const short={
 new:'Capítulo',find:'Buscar',cork:'Pizarra',folderAdd:'Carpeta',v3timeline:'Cronología',
 v3board:'Escenas',motor42:'LanguageTool',split37:'En paralelo',all37:'Continuo',
 replace37:'Reemplazar',review:'Ortografía',style32:'Estilo',colors35:'Temas',
 patterns36:'Fondos',v3appearance:'Editor',ruler:'Regla',ambience:'Ambientes'
}
export function accessCatalog(menus){
 const tools=new Map()
 for(const [group,items] of menus){
  for(const [id,label,icon] of items){
   if(['access502','ribbon37','reset38','file4-home'].includes(id))continue
   tools.set(id,{id,label,icon,group,short:short[id]||label})
  }
 }
 return tools
}
// Una biblioteca importada puede tener datos parciales o modificados.
// Una lista vacía es válida y no equivale a la configuración inicial.
export function chosenAccess(db,tools){
 const result={}
 for(const {id} of destinations){
  const saved=db.access502?.[id]
  const chosen=new Set()
  if(Array.isArray(saved)){
   for(const action of saved)if(tools.has(action))chosen.add(action)
  }else for(const action of defaults[id])chosen.add(action)
  // Se respeta el orden guardado arrastrando botones desde versiones anteriores.
  const order=db.toolbar38?.[id]
  const sorted=new Set()
  if(Array.isArray(order))for(const action of order)if(chosen.has(action))sorted.add(action)
  result[id]=[...new Set([...sorted,...chosen])]
 }
 return result
}
