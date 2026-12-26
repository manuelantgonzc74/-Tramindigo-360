# SPDX-License-Identifier: GPL-3.0-only
# Conserva los enlaces y marcadores del manual anterior al anteponer el suplemento.
import fitz
import sys
doc=fitz.open(sys.argv[1] if len(sys.argv)>1 else 'Manual-Tramindigo-5.2.0.pdf')
toc=doc.get_toc()
page=doc.new_page(pno=0,width=595,height=842)
page.draw_rect(page.rect,fill=(.96,.96,1),color=None)
page.insert_text((40,60),'TRAMÍNDIGO    /    GUÍA DE ESCRITOR     ·     5.3.2',fontname='hebo',fontsize=12,color=(.31,.21,.63))
page.insert_text((40,113),'Taller del escritor',fontname='hebo',fontsize=29,color=(.13,.14,.29))
text="""Abre Herramientas > Taller del escritor. Guarda primero una copia independiente de tu proyecto. Este suplemento precede a la guía de 5.2.0.

Diagnóstico. Pulsa una palabra frecuente para buscarla. El gráfico abre el capítulo seleccionado. La lectura estima 220 palabras por minuto y el diálogo cuenta líneas que empiezan por raya o guion. El promedio usa puntuación final.

Continuidad. Registra hechos con fecha en Novela > Continuidad de la saga. Revisa fechas iguales con distintos lugares o atributos para un personaje. Un viaje o un cambio intencionado pueden producir avisos.

Glosario. Guarda términos y definiciones de tu novela. El corrector ortográfico local reconoce las palabras de cada término. Pulsa Editar y después Guardar para modificar una entrada.

Historial. Nombra un borrador y guárdalo. Pulsa su nombre para comparar el texto. En cambios grandes verás el original. Recuperar conserva el texto anterior como otro borrador.

Revisión. Selecciona un pasaje único y sin cambios de formato en el editor. Abre Revisión y pulsa Proponer cambio para aceptar o rechazar una sustitución. El resumen incluye los comentarios pendientes.

Buscar. Ctrl+K o Cmd+K busca en el manuscrito, las sinopsis, las fichas de personajes, los lugares y las notas. Hábitos muestra 56 días y proyecta el tiempo hasta tu meta según ese promedio.

Atlas. En Reinos de fantasía abre un mapa y despliega Diario de ruta en una capa. Guarda los acontecimientos y el título de referencia. Si cambia el título, actualiza la referencia manualmente.

Concentración en Windows. Pulsa F8 y gira la rueda sobre el manuscrito. Esc te devuelve al editor. En vista paralela o continua, cierra esa vista para abrir otra novela solicitada desde el sistema."""
assert page.insert_textbox((40,146,550,803),text,fontsize=11.1,lineheight=1.34,color=(.15,.16,.28))>=0
doc.set_toc([[1,'Taller del escritor',1]]+[[l,t,n+1 if n>0 else n] for l,t,n in toc])
doc.set_metadata({**doc.metadata,'title':'Tramíndigo 5.3.2 · Manual de usuario'})
doc.save('Manual-Tramindigo-5.3.2.pdf',deflate=True)
