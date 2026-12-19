# Genera el suplemento y conserva enlaces e índice del manual base.
import fitz
from pathlib import Path
def manual(source):
 doc=fitz.open(source)
 toc=doc.get_toc()
 for heading,paras in [
 ('Escenas y manuscrito',[
 'En Novela > Matriz de tramas crea una tarjeta o abre una existente. Despliega Documento de escena. Escribe un párrafo por línea, sin líneas vacías, y pulsa Guardar escena. El texto quedará en la tarjeta, fuera del manuscrito y sus exportaciones.',
 'Para trabajar con prosa que ya escribiste, copia párrafos completos y únicos en el documento. Pulsa Vincular texto existente. No se admite dividir una lista, un salto interno o un bloque complejo. Si hay varias coincidencias no se establece el vínculo.',
 'Para incorporar el texto, elige un capítulo y pulsa Publicar en manuscrito. Si el documento ya está vinculado, actualiza su contenido o lo traslada al final del destino. Antes de modificar capítulos se crea una copia en Borradores. Revisa el resultado y las notas asociadas.',
 'Arrastrar solo reorganiza la planificación. Si editaste la prosa directamente, copia la versión actual y vincúlala otra vez. Desvincular conserva ambas copias. No borres una tarjeta sin publicar si quieres conservar su borrador independiente.',
 'Comprueba cada traslado antes de seguir. Si la prosa tiene formato dentro del párrafo, edítala directamente en el capítulo. La publicación evita sustituir palabras con estilos internos.']),
 ('Estudio de escritura',[
 'Abre Herramientas > Estudio de escritura. En Plan y hábitos, marca los descansos y elige una fecha de entrega. Las jornadas incluyen hoy y la fecha final. Al volver se recalcula el ritmo sin cambiar tu objetivo diario. Las barras suman las palabras por día de la semana en los últimos 28 días.',
 'En Cambios, copia un fragmento único de un tramo con formato uniforme y propón una sustitución. Deja el segundo cuadro vacío para borrar. Aceptar conserva un borrador anterior. Rechazar descarta la propuesta. No se registran automáticamente las pulsaciones.',
 'En Comparar crea copias antes de revisar y elige dos versiones para ver diferencias de texto. Los cambios de estilo no cuentan. Para diferencias muy grandes usa borradores intermedios.',
 'En Lectores beta, exporta el capítulo completo con tres preguntas. Comparte el TXT por tu cuenta y pega los comentarios recibidos con el nombre del lector. Las respuestas se guardan en la novela. No compartas tu archivo de trabajo si contiene datos privados.',
 'Autoría crea una constancia con la huella SHA-256 del texto plano del capítulo (UTF-8), seudónimo y fecha del dispositivo. La huella cambia al modificar el texto. No es firma digital, registro legal, verificación de identidad ni sello de tiempo externo.']),
 ('Voces y práctica',[
 'En Reparto elige la voz del narrador y la de cada personaje. Se muestran hasta cien fichas. Comienza cada intervención en un párrafo aparte con el nombre exacto y dos puntos, por ejemplo Alba: ¿Vienes conmigo? La voz lee el diálogo sin decir el nombre. El resto corresponde al narrador.',
 'Las etiquetas forman parte del manuscrito y aparecerán al exportar. Prueba primero con una copia. Los perfiles disponibles son voces integradas de distintos idiomas y acentos. Evita nombres duplicados. Cerrar el panel detiene la lectura.',
 'Academia contiene seis ejercicios breves. Despliega un tema y escribe en su cuaderno. El trabajo se guarda con la novela, fuera de los capítulos.',
 'En Herramientas > Taller de autor > Voz usa el dictado del sistema operativo. El proveedor del sistema puede utilizar Internet. En Sincronización comprueba cambios de tu carpeta local. Espera la transferencia antes de cambiar de equipo y evita editar el mismo proyecto en paralelo.',
 'Las páginas siguientes corresponden a la guía base 5.1.0 y conservan su numeración interna. Para la edición 5.2.0 utiliza siempre los paquetes de esta versión. Mantén una copia externa de tu biblioteca.'])]:
  p=doc.new_page(width=595,height=842)
  p.draw_rect(p.rect,fill=(.97,.97,1),color=None)
  p.insert_text((45,55),'TRAMÍNDIGO     /     5.2.0     ·     GUÍA DE ESCRITOR',fontname='hebo',fontsize=12,color=(.31,.21,.63))
  p.insert_text((45,113),heading,fontname='hebo',fontsize=27,color=(.13,.14,.29))
  assert p.insert_textbox((46,154,544,785),'\n\n'.join(paras),fontsize=12.4,lineheight=1.42,color=(.16,.16,.26))>=0
  doc.move_page(len(doc)-1,len(doc)-129)
 doc.set_toc([[1,x,i+1] for i,x in enumerate(['Escenas y manuscrito','Estudio de escritura','Voces y práctica'])]+[[l,t,n+3 if n>0 else n] for l,t,n in toc])
 doc.set_metadata({**doc.metadata,'title':'Tramíndigo 5.2.0 · Manual de usuario'})
 return doc.tobytes(deflate=True)
if __name__=='__main__':
 Path('Manual-Tramindigo-5.2.0.pdf').write_bytes(manual('Manual-Tramindigo-5.1.0.pdf'))
