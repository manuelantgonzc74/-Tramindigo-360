# Prepara las fuentes y compone las páginas del manual con ReportLab a partir de las capturas.
from fontTools.ttLib import TTFont as T
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from PIL import Image
from pathlib import Path
for key,weight in [('DM',440),('DB',720),('Lora',0)]:
 pm.registerFont(TTFont(key,key+".ttf"))
pm.registerFontFamily('DM',normal='DM',bold='DB')
W,H=A4
from reportlab import rl_config
rl_config.useA85=0
c=Canvas('../Manual-Tramindigo-3.8.1.pdf',pagesize=A4)
c.setTitle('Tramíndigo 3.8.1 | Manual de usuario de escritorio')
c.setAuthor('Manuel Antonio González Cabrera')
ink='#24213F';purple='#6045B6';muted='#55536C';light='#F1EFFB';white='#FFFFFF';gold='#FFDC96';edge='#DBD9E9'
logo='../icono.png'
def box(x,y,w,h,col,r=0):
 c.setFillColor(HexColor(col));c.roundRect(x,H-y-h,w,h,r,fill=1,stroke=0)
def text(x,y,s,font='DM',size=11,col=ink):
 c.setFillColor(HexColor(col));c.setFont(font,size);c.drawString(x,H-y,s)
def para(x,y,w,s,size=11.7,col=ink):
 p=Paragraph(s,ParagraphStyle('p',fontName='DM',fontSize=size,leading=size*1.39,textColor=HexColor(col)))
 _,h=p.wrap(w,800);p.drawOn(c,x,H-y-h);return y+h
def link(n,x,y,w,h):c.linkRect('',str(n),(x,H-y-h,x+w,H-y),relative=0,thickness=0)
def shot(name,x,y,w):
 f=name+'.png';a,b=Image.open(f).size;h=w*b/a
 box(x-4,y-4,w+8,h+8,edge,6);box(x-3,y-3,w+6,h+6,white,5)
 c.drawImage(f,x,H-y-h,w,h,mask='auto');return y+h
def icon(x,y,w):c.drawImage(logo,x,H-y-w,w,w,mask='auto')
titles=['Manual de usuario','Índice','Instalar y empezar','Organizar tu biblioteca','Planificar los capítulos','Consultar tus fichas','Escribir y dar formato','Escribir sin distracciones','Buscar en la novela','Revisar un capítulo','Fijar metas de escritura','Trabajar con temporizador','Configurar los sonidos','Usar la IA local','Exportar el manuscrito','Guardar y recuperar tu trabajo','Atajos y ayuda','Resolver problemas','Creación guiada','Tablero de escenas','Línea temporal','Mapa de relaciones','Análisis y calendario','Personalizar el editor','Escuela de escritura','Licencia, privacidad y soporte']
titles+=['Tramas y narradores','Borradores del capítulo','Ritmo y reescritura']
titles+=['Corregir con clic derecho','Una revisión de estilo','Ambientes de escritura']
titles+=['Elegir una plantilla','Temas y paletas','Fondos y menciones']
titles+=['Novedades de la versión 3.7','Cinta de opciones','Carpetas de capítulos','Pizarra de capítulos','Mapa mental','Imágenes en las notas','Dos capítulos en paralelo','Manuscrito continuo','Comentarios del capítulo','Buscar y reemplazar','Dividir y unir capítulos','Papelera de la novela','Copias y restauración','Consejos y actualizaciones']
titles+=['Grabar una nota de voz','Guardar y trasladar el audio','Temas y barra de título','Sonidos al escribir','Buscar actualizaciones','Instalar la nueva versión']
titles+=["Organizar desde la barra lateral","Recuperar capítulos y carpetas","Personalizar las barras","Compilar un libro impreso"]
def bookmark(n):
 c.bookmarkPage(str(n));c.addOutlineEntry(titles[n-1],str(n),level=0)
def head(n,section,sub):
 bookmark(n);icon(40,24,23);text(72,40,'Tramíndigo', 'Lora',14);text(459,40,'MANUAL   /   3.8.1','DB',10,purple)
 box(40,59,515,1,edge);text(40,85,section.upper(),'DB',10,purple)
 title=titles[n-1];text(40,123,title,'Lora',min(28,510/pm.stringWidth(title,'Lora',1)))
 end=para(40,139,515,sub,12,muted)
 assert end<184,(n,end)
 box(40,788,515,1,edge);text(40,810,'Volver al índice','DB',10,purple);link(2,38,790,110,30)
 text(467,810,'ESCRITORIO','DB',8,muted);text(539,810,str(n).zfill(2),'DB',11,purple)
def tip(s):
 box(40,690,515,78,light,10);box(40,700,3,58,purple,1)
 end=para(56,701,483,s,11.3)
 assert end<765,(s,end)
def steps(rows,x,y,w,size=11.6):
 for i,(a,b) in enumerate(rows,1):
  box(x,y,22,22,light,7);text(x+7,y+15,str(i),'DB',11,purple)
  y=para(x+32,y+1,w-32,'<b>'+a+'</b> '+b,size)+12
 return y
def wide(n,section,sub,img,cap,rows,note):
 head(n,section,sub);y=shot(img,40,189,515)
 text(41,y+19,cap,'DM',9.5,muted)
 y=steps(rows,40,y+36,515,11.2)
 print(n,round(y));tip(note);c.showPage()
def side(n,section,sub,img,rows,topic,extra,note,w=250,sz=11.6):
 head(n,section,sub);h=shot(img,555-w,194,w)
 y=steps(rows,40,190,490-w,sz)
 y=max(h+29,y+10,470)
 text(40,y+14,topic,'Lora',16,purple)
 end=para(40,y+26,515,extra,11.8)
 print(n,round(end));tip(note);c.showPage()
bookmark(1);box(0,0,W,H,ink);box(0,0,W,9,'#9F87F1');icon(40,48,74)
text(132,78,'TRAMÍNDIGO    /    3.8.1','DB',14,gold);text(132,102,'Windows  ·  Linux  ·  macOS','DM',12,white)
text(40,201,'Manual de usuario','Lora',46,white)
para(42,229,490,'De la primera frase a la copia de seguridad. Aprende a planificar, escribir y revisar tu novela en tu PC.',16,'#E0DEF7')
shot('Paralelo37',40,334,515)
text(42,690,'Código abierto · República Dominicana','Lora',17,white)
para(42,706,500,'Una app traída a usted por <b>Manuel Antonio González Cabrera</b>, escritor y autor, como un aporte a quienes aman escribir.',12,'#E1DEFF')
box(41,773,151,35,'#8669DD',9);text(60,795,'Abrir el índice   ›','DB',12,white);link(2,40,771,155,40)
c.showPage()
head(2,'Cómo usar esta guía','Pulsa un título para ir a esa página. En el pie de cada página puedes regresar aquí. Los marcadores del PDF también sirven para navegar.')
for k,(label,first) in enumerate([('01   PRIMEROS PASOS',3),('02   ESCRITURA Y REVISIÓN',7),('03   RITMO DE TRABAJO',11),('04   ARCHIVOS Y AYUDA',15),('05   PLANIFICACIÓN AVANZADA',19),('06   RECURSOS DEL ESCRITOR',23)]):
 x=40+(k%2)*265;y=198+(k//2)*154
 text(x,y,label,'DB',10,purple)
 for j in range(4):
  i=first+j;t=y+26+j*26
  text(x,t,titles[i-1],'DM',11);text(x+226,t,str(i).zfill(2),'DB',10,purple)
  link(i,x,t-13,244,23);box(x,t+7,245,.6,edge)
for i,label in enumerate(['27   Tramas y narradores','28   Borradores','29   Ritmo y reescritura']):
 x=40+i*172
 text(x,662,label,'DB',10,purple);link(27+i,x,647,168,22)
for i,label in enumerate(['30   Corregir con clic derecho','31   Una revisión de estilo','32   Ambientes de escritura']):
 x=40+i*172
 text(x,683,label,'DB',10,purple);link(30+i,x,669,168,19)
for i,label in enumerate(['33   Elegir una plantilla','34   Temas y paletas','35   Fondos y menciones']):
 x=40+i*172
 text(x,704,label,'DB',10,purple);link(33+i,x,690,168,19)
for i,label in enumerate(['36   Guía de la serie 3.7','50   Voz y copias de audio','52   Apariencia y sonido','54   Buscar e instalar actualizaciones']):
 x=40+(i%2)*265;y=720+31*(i//2)
 box(x,y,249,27,light,6);text(x+10,y+18,label,'DB',10,purple);link([36,50,52,54][i],x,y,249,27)
c.showPage()
wide(3,'01   /   Primeros pasos','Windows 11 x64 utiliza WebView2. En Linux y Mac el motor viene incluido. El editor funciona sin Internet. La inteligencia artificial es opcional.','blank','Tras pulsar Abrir editor. El manuscrito está en blanco y el contador marca cero palabras.',[
('Instala la aplicación.','Abre el instalador de Windows, el paquete DEB de Linux o la aplicación para tu Mac. Consulta la licencia en Ayuda. Si actualizas, haz una copia y cierra la app antes.'),
('Pon nombre al proyecto.','Abre <b>Archivo › Renombrar novela</b>, escribe el título de tu obra y pulsa <b>Guardar</b>.'),
('Escribe la primera frase.','Pulsa <b>Título del capítulo</b>, escribe un nombre y pulsa Intro. Escribe en el cuerpo y espera a ver <b>Guardado en el PC</b>.')],'<b>Seguridad.</b> El instalador no está firmado. Comprueba el origen del archivo. Si Windows bloquea la instalación, mantén activas sus protecciones.')
side(4,'01   /   Primeros pasos','La biblioteca reúne tus proyectos. Cada novela tiene capítulos, fichas, notas y objetivos propios.','books',[
('Abre la biblioteca.','Pulsa la portada de la barra izquierda o entra en <b>Archivo › Mis novelas</b>.'),
('Cambia de proyecto.','Pulsa un título de la lista. La próxima vez que abras la aplicación se recuperará el proyecto activo.'),
('Crea otra novela.','Pulsa <b>Nueva novela</b>, escribe su título y guarda. El proyecto anterior seguirá en la lista.')],'Si vienes de Pluma','Al iniciar Tramíndigo por primera vez, la aplicación intenta copiar los proyectos del usuario de Windows desde Pluma. El ejemplo original intacto se omite. Si falta una obra, exporta su JSON desde Pluma y usa <b>Archivo › Importar novelas</b>.','<b>Evita duplicados.</b> Comprueba primero qué novelas aparecen en la biblioteca. La importación crea copias adicionales y las dos aplicaciones no sincronizan los cambios posteriores.')
wide(5,'01   /   Primeros pasos','Organiza los acontecimientos antes de redactar. En este ejemplo, Inés descubre que una calle ha desaparecido del mapa.','structure','Estructura. Cada fila reúne el título y las notas de un capítulo.',[
('Resume el conflicto.','En <b>Novela › Sinopsis</b>, escribe qué quiere Inés, qué se lo impide y qué ocurrirá si fracasa. Pulsa <b>Guardar</b>.'),
('Traza la secuencia.','Abre <b>Estructura › Añadir</b>. Pon título al capítulo. Pulsa su nombre para anotar qué cambia durante la escena.'),
('Prueba otro orden.','Usa las flechas de la derecha para mover un capítulo con su texto y sus notas. El lápiz abre ese capítulo para escribir.')],'<b>Prueba práctica.</b> Crea «La torre del reloj» y «La tinta azul». Intercámbialos y lee las notas en orden. ¿Se entiende la pista antes de que Inés llegue a la torre?')
wide(6,'01   /   Primeros pasos','Guarda los detalles que deben mantenerse a lo largo de la historia. Puedes consultarlos sin abandonar el manuscrito.','refs','Panel de consulta abierto en Personajes. La ficha de Inés queda junto a la escena.',[
('Crea una ficha.','En <b>Personajes › Añadir</b>, escribe «Inés Rivas». Anota su oficio, su objetivo y un detalle, como que dibuja con la izquierda. Guarda.'),
('Sitúa la acción.','Usa <b>Lugares</b> para describir el archivo municipal. En <b>Notas</b> guarda ideas o reglas, por ejemplo, cuándo se seca la tinta.'),
('Consulta mientras escribes.','Desde <b>Manuscrito</b>, abre <b>Vista › Panel de consulta</b>. Elige una categoría y pulsa el nombre de la ficha para desplegarla.')],'<b>Qué puedes editar.</b> La sinopsis y las notas del capítulo se escriben directamente en el panel. Pulsa Notas en la cabecera del manuscrito para crear y editar notas de toda la novela en la barra lateral.')
wide(7,'02   /   Escritura y revisión','El título del capítulo y el cuerpo se editan por separado. Selecciona un capítulo en la barra izquierda para continuar donde lo dejaste.','main','Manuscrito. Arriba están los controles de formato y abajo el recuento y el tamaño de lectura.',[
('Da formato al texto.','Selecciona una frase y pulsa negrita, cursiva, subrayado o tachado. El desplegable <b>Texto normal</b> incluye títulos y subtítulos.'),
('Marca la estructura.','Usa los botones de lista o cita para el párrafo actual. Las flechas curvas deshacen o rehacen la edición.'),
('Ajusta la lectura.','Elige una fuente junto al estilo de párrafo. La fuente se aplica a la novela. Usa <b>−</b> y <b>+</b> abajo para ampliar o reducir la vista.')],'<b>Tres cifras distintas.</b> El pie muestra las palabras del capítulo y el tiempo de lectura estimado. <b>Hoy</b> mide el avance diario. La barra de la izquierda representa toda la novela.')
wide(8,'02   /   Escritura y revisión','Escribe a pantalla completa en el monitor actual. La barra de tareas, el marco de la ventana y los controles del editor quedan ocultos.','focus','Vista de escritura en tema oscuro. Al escribir, los avisos de errores de guardado siguen disponibles.',[
('Cambia el tema.','Elige <b>Vista › Tema oscuro</b> o pulsa la luna de la barra superior. Para volver, pulsa el sol o elige <b>Tema claro</b>.'),
('Entra en concentración.','Pulsa <b>F8</b> o elige <b>Vista › Concentración a pantalla completa</b>. Puedes seguir usando F7 y el clic derecho.'),
('Vuelve a la ventana.','Pulsa <b>Esc</b> o <b>F8</b>. También puedes acercar el puntero al borde superior y pulsar Salir de concentración. Esc cierra primero los diálogos abiertos.')],'<b>Mientras escribes.</b> El temporizador y el guardado siguen activos. En Vista › Personalizar editor puedes desactivar las animaciones. La aplicación también respeta la preferencia de movimiento reducido de Windows.')
side(9,'02   /   Escritura y revisión','¿Llamaste a la calle «de los Olmos» o «del Olmo»? Usa la búsqueda para comparar las menciones antes de corregirlas.','find',[
('Abre el buscador.','Pulsa la lupa, <b>Ctrl + F</b> o <b>Herramientas › Buscar en la novela</b>.'),
('Escribe «Olmos».','Cada resultado muestra la sección, el título y un fragmento. También se buscan la sinopsis y las notas.'),
('Abre una coincidencia.','Pulsa una fila para ir a su capítulo o abrir la ficha. Intro abre el primer resultado.')],'Comprueba un dato sin perder el hilo','En el ejemplo aparecen dos capítulos y la ficha de Julia. Abre la ficha para confirmar la dirección. Vuelve al manuscrito, busca «Olmo» y comprueba si alguna mención está en singular. La búsqueda ignora las mayúsculas.','<b>Si faltan resultados</b>, prueba una palabra más corta y comprueba las tildes. Se muestra una fila por elemento, aunque la palabra se repita varias veces dentro de un capítulo.',245)
side(10,'02   /   Escritura y revisión','La revisión funciona sin conexión. Recorre el capítulo actual y permite decidir qué hacer con cada aviso.','review',[
('Inicia la revisión.','En el manuscrito, pulsa <b>Revisar</b> en el pie o usa <b>F7</b>. El primer análisis puede tardar unos segundos.'),
('Lee el contexto.','La palabra marcada aparece en su frase. Aquí se sugiere cambiar «escrivir» por «escribir».'),
('Decide qué cambiar.','Pulsa la sugerencia para aceptarla o modifica el campo y pulsa <b>Aplicar corrección</b>. Usa <b>Omitir</b> si prefieres conservar el original.')],'Nombres propios y palabras regionales','Para un nombre inventado, pulsa <b>Añadir al diccionario de la novela</b>. Si lo añadiste por error, entra en <b>Herramientas › Diccionario</b>, borra la palabra de la lista y guarda. Edita una palabra por línea.','<b>Alcance de la revisión.</b> El diccionario es de español. Las reglas detectan algunos problemas de concordancia, puntuación y repetición. Lee cada sugerencia, especialmente en diálogos y usos regionales.',244)
side(11,'03   /   Ritmo de trabajo','Distingue la extensión total de tu obra de las palabras que añades durante el día. Puedes fijar ambas metas por separado para cada novela.','daily',[
('Define la meta total.','En <b>Herramientas › Meta de la novela</b>, escribe, por ejemplo, 45 000 sin espacios. Pulsa <b>Guardar</b>.'),
('Elige la meta diaria.','Pulsa <b>Hoy</b> en el pie o abre <b>Herramientas › Progreso diario</b>. Cambia el valor inicial de 500 y guarda.'),
('Reinicia el progreso.','Elige Reiniciar progreso y confirma. El contador parte de cero. Volver al total deshace el reinicio.')],'Cómo interpretar el recuento','Si escribes 400 palabras y eliminas 86, el avance de hoy es de <b>314 palabras netas</b>. Para alcanzar 500 te faltan 186. Un día de revisión puede terminar en negativo si borras más de lo que añades.','<b>Qué se incluye.</b> Los reinicios de novela y día son independientes. El gráfico mantiene el saldo diario completo. Usar meta inicial recupera el valor predeterminado al guardar.',248)
head(12,'03   /   Ritmo de trabajo','Reserva un intervalo para una escena concreta. El reloj mide el tiempo y el contador registra el cambio neto de palabras durante la sesión.')
shot('timer',40,197,247);shot('running',308,197,247)
text(41,380,'Antes de empezar','DB',11,purple);text(309,380,'Con la sesión en marcha','DB',11,purple)
y=steps([('Elige la duración.','Pulsa <b>Sesión</b> en la barra superior o <b>Herramientas › Sesión de escritura</b>. Introduce entre 1 y 180 minutos y pulsa <b>Empezar</b>.'),
('Pausa cuando lo necesites.','Pulsa el reloj para ver el saldo de palabras y el tiempo restante. Pulsa <b>Pausar</b> y después <b>Continuar</b> para reanudar la cuenta.'),
('Termina la sesión.','Al llegar a cero, pulsa <b>Sesión terminada</b> para consultar el resultado y después <b>Aceptar</b>. Puedes seguir escribiendo. Si eliges <b>Finalizar sesión</b> antes de tiempo, no sonará la campanilla.')],40,405,515)
text(40,606,'Un ejercicio de 25 minutos','Lora',16,purple)
para(40,619,515,'Pon el reloj en 25 minutos, pulsa F8 y escribe la llamada de Julia sin revisar. Cuando termine la sesión, vuelve con F8 y usa F7 para revisar el capítulo.')
tip('<b>Para oír el aviso</b>, deja Tramíndigo abierto y el PC despierto. Cerrar la aplicación no equivale a pausar el reloj. Si el plazo vence con el programa cerrado, no se reproduce un aviso atrasado.')
c.showPage()
side(13,'03   /   Ritmo de trabajo','En <b>Herramientas › Sonidos</b> puedes activar dos avisos independientes. Ambos se generan en tu PC y funcionan sin Internet.','sounds',[
('Fin de sesión.','Activa la primera casilla para oír una campanilla cuando el temporizador llegue a cero.'),
('Victoria.','Activa la segunda para oír una melodía al alcanzar la meta diaria o la meta total mientras escribes.'),
('Prueba el volumen.','Mueve el control y pulsa <b>Probar</b> en cada fila. El valor inicial es 65 %. Pulsa <b>Guardar</b> para conservar la configuración.')],'Cómo comprobar los avisos','En una novela de prueba, fija una meta diaria de cinco palabras. Escribe «La lluvia borró el camino». Al alcanzar cinco palabras sonará la victoria. Si la meta total coincide con la diaria, se reproduce una sola melodía.','<b>Si no oyes nada</b>, comprueba las casillas y el volumen. Pulsa <b>Probar</b> y revisa en Windows <b>Configuración › Sistema › Sonido › Mezclador de volumen</b>. Confirma que la salida elegida sea la que estás usando.',250)
side(14,'03   /   Ritmo de trabajo','Esta función es opcional. Elige un servidor de confianza, descarga un modelo de chat compatible con tu PC y mantenlo abierto.','ia',[
('Prepara un servidor.','Con <b>LM Studio</b>, carga el modelo e inicia el servidor en el puerto 1234. Con <b>Ollama</b>, usa el puerto 11434. Elige solo uno.'),
('Conecta el editor.','Pulsa <b>IA local</b>, elige el servidor y pulsa <b>Detectar modelos</b>. Selecciona un modelo descargado.'),
('Elige el material.','Indica la tarea y abre <b>Ver contexto</b>. Escribe las instrucciones y pulsa <b>Generar propuesta</b>.')],'Conserva el control del manuscrito','Puedes editar la respuesta, <b>Guardar como nota</b> o <b>Añadir al final del capítulo</b> con confirmación. Al cerrar el diálogo se descartan las respuestas sin guardar. Para contrastar fichas, fechas y notas elige <b>Guía de continuidad</b>. Descargas oficiales: <a color="#6045B6" href="https://lmstudio.ai/">LM Studio</a> y <a color="#6045B6" href="https://ollama.com/download/windows">Ollama para Windows</a>.','<b>Privacidad.</b> Tramíndigo contacta con el servidor de este PC. Selecciona un fragmento antes de abrir el asistente para limitar el contexto. El servidor controla sus registros. El límite conjunto es de 24 000 caracteres y el modelo puede admitir menos.',269,11.2)
side(15,'04   /   Archivos y ayuda','Abre la novela que quieres compartir. Pulsa <b>Exportar</b> en la esquina superior derecha o usa <b>Archivo › Exportar</b>.','export',[
('Para leer o imprimir.','Pulsa <b>Imprimir o guardar PDF</b>. En el diálogo del sistema, elige guardar en PDF o la impresora Microsoft Print to PDF.'),
('Para editar en Word.','Elige <b>Word (.docx)</b> para texto editable con formato básico. Para lectores digitales, elige <b>Libro electrónico (.epub)</b>.'),
('Para otros editores.','Elige <b>.txt</b> para texto sin formato o <b>.html</b> para conservar la estructura y el formato básico.')],'Antes de enviarlo a otra persona','Define la firma en <b>Herramientas › Análisis y calendario</b>. Si la dejas vacía, DOCX y EPUB indican «Anónimo». Comprueba el orden y los saltos de página. El manuscrito exportado contiene los títulos y el texto. El JSON conserva fichas, escenas, relaciones y notas.','<b>Para continuar en otro PC</b>, selecciona <b>Copia completa (.json)</b> y transfiere el archivo. En Tramíndigo, abre <b>Archivo › Importar novelas</b>. El PDF sirve para lectura, el JSON para restaurar.',242)
side(16,'04   /   Archivos y ayuda','El guardado automático, el historial y las copias externas cubren problemas distintos. Crea una copia antes de una revisión importante.','file',[
('Confirma el guardado.','Pulsa <b>Ctrl + S</b> y espera a ver <b>Guardado en el PC</b>. En los formularios, usa primero su botón <b>Guardar</b>.'),
('Copia todas las novelas.','Elige <b>Archivo › Copia de la biblioteca</b>. Guarda el JSON en otra unidad y conserva la fecha en el nombre.'),
('Recupera una versión.','Elige <b>Archivo › Historial de versiones</b>. Pulsa una fecha y luego el título. Se añadirá una novela independiente.'),
('Recupera un JSON.','En <b>Archivo › Importar novelas</b>, selecciona el archivo. Comprueba el resultado en <b>Mis novelas</b>.')],'Dónde están los originales','<b>Archivo › Abrir carpeta</b> abre la biblioteca local. También puedes pegar <b>%LOCALAPPDATA%&#92;Tramindigo&#92;Biblioteca</b> en el Explorador de archivos. No edites a mano Biblioteca.json. Los archivos son legibles sin cifrado.','<b>Historial.</b> Por defecto se conservan hasta 30 versiones con un intervalo mínimo de 15 minutos. Ajusta ambos valores en Archivo › Copias automáticas. No hay una versión por cada guardado. El historial del mismo disco no protege frente a una avería.',190,11.5)
head(17,'04   /   Archivos y ayuda','Usa estos atajos con el manuscrito abierto. Si tienes un formulario delante, guarda o cierra ese cuadro antes de cambiar de herramienta.')
for i,(k,v) in enumerate([('Ctrl + S','Solicitar el guardado de cambios pendientes.'),('Ctrl + F','Buscar en la novela activa.'),('F7','Revisar ortografía, gramática y estilo del capítulo.'),('F8','Entrar en concentración o volver a la vista habitual.'),('Ctrl + Mayús + I','Abrir la IA local con el fragmento seleccionado.'),('F1','Abrir Acerca de Tramíndigo.'),('Flechas','Recorrer los menús y sus opciones.'),('Esc','Cerrar un menú o cuadro sin aceptar más cambios.')]):
 y=186+i*34
 box(40,y,515,31,light if not i%2 else '#F8F8FC',4);text(52,y+20,k,'DB',11,purple);text(176,y+20,v,'DM',11)
shot('about',370,478,144)
text(40,507,'Cómo identificar tu versión','Lora',16,purple)
para(40,525,281,'Pulsa el logotipo o abre <b>Ayuda › Acerca de Tramíndigo</b>. En la ficha encontrarás el número de versión, el acceso a la carpeta de novelas y los apartados de privacidad y licencias.<br/><br/>Abre <b>Ayuda › Manual de usuario</b> para leer este PDF. En la página 26 verás cómo preparar un informe.',11.5)
tip('<b>En algunos portátiles</b> debes mantener pulsada la tecla <b>Fn</b> para usar las teclas de función. También puedes acceder a la revisión desde Herramientas y al modo concentración desde Vista.')
c.showPage()
head(18,'04   /   Archivos y ayuda','Si hay texto sin guardar, protégelo antes de cerrar la ventana o reiniciar el equipo. Pulsa el número de página para volver a las instrucciones.')
for i,(q,answer,n) in enumerate([
('El indicador dice «Sin guardar».','Pulsa el aviso y elige <b>Descargar biblioteca</b>. Verifica la copia, comprueba el espacio libre y pulsa <b>Reintentar</b>. Evita salir sin guardar.',16),
('No encuentro una novela.','Abre <b>Archivo › Mis novelas</b> y revisa que estés en la misma cuenta de Windows. Si cambiaste de PC, importa la copia JSON que guardaste.',4),
('No veo la barra de menús.','Pulsa <b>F8</b> para salir de concentración. Si falta solo la columna izquierda, pulsa el icono de panel junto al nombre de la sección.',8),
('El corrector marca nombres inventados.','Añade el término al diccionario de la novela. Si la línea procede del corrector del sistema, puede seguir apareciendo fuera de la revisión con F7.',10),
('No se detectan modelos de IA.','Comprueba el servidor, el puerto y el modelo descargado. La conexión local requiere un servidor sin clave en 127.0.0.1. Si falla al generar, reduce el contexto.',14),
('No suena la victoria.','Comprueba la melodía con <b>Probar</b>. Cambiar la meta a un valor ya superado no activa el aviso. Debes cruzar el objetivo al añadir palabras.',13)]):
 y=190+i*82;text(40,y+12,q,'DB',12);text(506,y+12,'Pág. '+str(n),'DB',10,purple);link(n,491,y-5,65,25)
 para(40,y+19,505,answer,11.1,muted)
tip('<b>Antes de cerrar por hoy</b>, guarda los formularios, comprueba el estado del manuscrito y copia la biblioteca en otra unidad. Abre la carpeta de destino y confirma que el archivo tiene la fecha esperada.')
c.showPage()
def feature(n,sub,img,rows,note):
 head(n,'05   /   Planificación avanzada' if n<23 else '06   /   Recursos del escritor',sub)
 width=min(510,324*Image.open(img+'.png').width/Image.open(img+'.png').height)
 y=shot(img,(W-width)/2,190,width)
 end=steps(rows,40,y+23,515,11.2)
 print(n,end)
 tip(note);c.showPage()
feature(19,'Empieza con un esquema de capítulos, dos personajes y un conflicto. La creación guiada abre un proyecto independiente.','wizard',[
('Entra en Archivo › Creación guiada.','Escribe un título y elige una plantilla. La lista bajo el selector muestra los capítulos que se crearán.'),
('Añade lo que ya sabes.','Los datos del protagonista, antagonista y lugar crean fichas. El conflicto y el desenlace se guardan en la sinopsis.'),
('Define una meta y guarda.','Ajusta las palabras previstas y la fecha objetivo. Abre Estructura para renombrar y ordenar los capítulos.')],'<b>Quince opciones.</b> Puedes empezar en blanco o elegir tres o cinco actos, viaje del héroe, copo de nieve, policíaca, romance, fantasía, ciencia ficción, terror, cuento, memorias, novela histórica, suspense o viaje interior. La plantilla no redacta el texto por ti.')
feature(20,'Usa una tarjeta para planificar cada cambio de la historia. Una ficha de escena pertenece a un capítulo y contiene notas de planificación.','board',[
('Abre Novela › Tablero de escenas.','Pulsa <b>+ Nueva escena</b>. Escribe un título, elige el capítulo y describe la acción. La fecha es opcional.'),
('Actualiza el estado.','Pulsa <b>Editar</b> y cambia de Pendiente a En borrador o Revisada. Al guardar, la tarjeta pasa a su columna. También puedes asignarla a otro capítulo.'),
('Redacta la escena.','Pulsa <b>Escribir</b> para ir al capítulo correspondiente. La tarjeta no se inserta en el texto que leen tus lectores.')],'<b>Antes de eliminar un capítulo</b>, mueve sus escenas a otro si quieres conservarlas. Eliminar el capítulo elimina sus tarjetas. Descarga un JSON antes de reorganizaciones importantes.')
feature(21,'Compara el orden en que cuentas los hechos con el orden en que suceden. Así puedes detectar contradicciones en los recuerdos o los viajes.','timeline',[
('Pon fecha a cada escena.','Usa <b>Editar</b> para fijar la fecha y hora dentro de la ficción. Este dato es independiente de la fecha de entrega de la novela.'),
('Elige Novela › Línea temporal.','También puedes pulsar <b>Ordenar por fecha</b> en el tablero. Los sucesos sin fecha quedan al final.'),
('Contrasta el orden.','En el ejemplo, el recuerdo del archivo sucede antes de la llamada aunque se cuenta en el capítulo tres. Pulsa <b>Ver tablero</b> para volver.')],'<b>El orden de lectura no cambia.</b> Si quieres modificar la secuencia del manuscrito, usa las flechas de Estructura. Las fechas sirven para planificar y no aparecen en el EPUB.')
feature(22,'Relaciona dos personajes y explica su vínculo. Los nombres del gráfico provienen de las fichas de la novela activa.','network',[
('Prepara el reparto.','En Personajes, abre o añade una ficha y despliega <b>Ficha de personaje</b>. Completa edad, objetivo, conflicto, evolución y voz.'),
('Abre Novela › Mapa de relaciones.','Elige dos personajes distintos, escribe el vínculo desde el primero hacia el segundo y pulsa <b>Guardar</b>.'),
('Lee la lista bajo el gráfico.','La línea indica una conexión y el texto explica su sentido. Pulsa <b>Quitar</b> para borrar el vínculo sin eliminar a los personajes.')],'<b>Ejemplo.</b> Inés es la hermana mayor de Julia. Si cambias el nombre de una ficha, el mapa se actualiza. Si borras la ficha, también se eliminan sus vínculos.')
feature(23,'Abre Herramientas › Análisis y calendario. El panel combina datos del manuscrito y la actividad reciente de esta novela.','stats',[
('Interpreta las cifras.','La longitud media de frase es aproximada. La lista de palabras de cinco letras o más ayuda a detectar repeticiones. Búscalas con Ctrl + F.'),
('Lee el calendario.','Los 28 días muestran el saldo de palabras. La racha cuenta días consecutivos con saldo positivo hasta hoy. Los logros reflejan el estado actual.'),
('Calcula tu ritmo.','Elige una fecha futura. El programa divide las palabras pendientes entre los días disponibles. Completa tu firma para DOCX y EPUB y guarda.')],'<b>Ejercicio.</b> Si faltan 12 000 palabras y quedan 30 días, necesitas unas 400 al día. Ajusta esa cifra manualmente en Progreso diario si quieres usarla como objetivo.')
side(24,'06   /   Recursos del escritor','Combina las preferencias de lectura con el modo concentración. Estas opciones se guardan localmente.','appearance',[
('Abre Vista › Personalizar editor.','Activa el modo máquina de escribir para que el editor intente mantener la línea activa cerca del centro mientras escribes.'),
('Prueba el clic.','Con este modo activo, marca la segunda opción para oír un clic suave al introducir texto.'),
('Elige el fondo.','Marca <b>Papel cálido</b>, guarda y activa el tema claro para ver el tono crema en el manuscrito.')],'Sonidos independientes','El clic de las teclas se activa en Personalizar editor. La campanilla y la victoria se activan en Herramientas › Sonidos. Los tres comparten el control de volumen. Si prefieres escribir en silencio y recibir avisos, desmarca solo el clic.','<b>Preferencias visuales.</b> El papel cálido y el tema oscuro solo cambian la interfaz. El modo concentración se controla con F8. Para ver los menús, vuelve a pulsar F8.',246)
side(25,'06   /   Recursos del escritor','Las diez lecciones breves de Ayuda › Escuela de escritura se pueden consultar sin conexión y sin activar la IA.','school',[
('Elige un tema.','Despliega un título para leer la propuesta. Empieza por Premisa si aún no tienes un argumento.'),
('Pasa a la práctica.','Cierra el cuadro y escribe una frase en la sinopsis. Abre el tablero y prepara una escena donde la decisión del personaje tenga consecuencias.'),
('Haz una segunda pasada.','Usa la lección de continuidad para contrastar las fechas. Después revisa los diálogos en voz alta.')],'Reto de diez minutos','Abre una sesión de diez minutos. Escribe una escena que empiece con «La puerta estaba abierta». Termina con una decisión irreversible. Al sonar la campanilla, guarda una nota que explique qué cambió.','<b>Para desbloquear una escena</b>, vuelve a contarla desde el punto de vista de quien se opone al protagonista. Guarda esa alternativa en Notas para no sustituir el borrador.',203)
side(26,'06   /   Recursos del escritor','Una app traída a usted por <b>Manuel Antonio González Cabrera</b>, escritor y autor, como un aporte a quienes aman escribir.','feedback',[
('Consulta la licencia.','Ayuda › Licencia de uso incluye la GNU GPL v3 del programa. Puedes publicar y vender tus obras sin pagar regalías al programa.'),
('Revisa la privacidad.','En Ayuda › Privacidad encontrarás la ubicación de los datos y qué se comparte al utilizar un servidor de IA.'),
('Prepara un informe.','En Ayuda › Errores y sugerencias elige el tipo, explica cómo reproducir el problema y pulsa <b>Descargar informe</b>.')],'Qué compartir','Se genera un TXT local con la versión y tu descripción. Revísalo y entrégalo voluntariamente por el canal donde recibiste la aplicación. No incluyas contraseñas, datos personales ni fragmentos inéditos. El formulario no envía mensajes.','<b>Código abierto de código cerrado.</b> Recomienda el enlace de descarga autorizado. La licencia del programa y los permisos de terceros se encuentran en los archivos de la instalación. No redistribuyas el instalador sin permiso.',228)
wide(27,'07   /   Planificación y ritmo','En Novela › Tramas y narradores puedes ver cuándo reaparece un conflicto y quién cuenta cada parte de la historia.','threads','Cada columna representa un capítulo en el orden del manuscrito.',[
('Prepara las escenas.','Pulsa Nueva escena y completa trama, punto de vista y consecuencia. Usa siempre el mismo nombre para cada trama.'),
('Cambia de perspectiva.','Agrupa por punto de vista y filtra por estado. Pulsa una tarjeta para editarla o el nombre del capítulo para escribir.'),
('Busca ausencias.','Un guion significa que no hay una escena registrada para ese cruce. Decide si conviene recuperar un hilo pendiente.')],
'<b>Para profundizar.</b> En Herramientas › IA local, combina Revisar arcos narrativos con Mapa de tramas. Abre Ver contexto antes de generar. El modelo solo recibe los datos que incluyes en la consulta.')
wide(28,'07   /   Planificación y ritmo','Abre el capítulo que quieres revisar. En Archivo › Borradores del capítulo conserva una versión antes de probar otros finales.','drafts','El panel izquierdo muestra la versión elegida. A la derecha se ve el texto actual.',[
('Crea una copia.','Escribe un nombre y pulsa Guardar nuevo borrador. Cierra el cuadro y reescribe el capítulo.'),
('Compara.','Vuelve a Borradores y elige la versión anterior. Se resaltan párrafos distintos. Los cambios de orden y formato no se marcan.'),
('Recupera.','Confirma la recuperación del texto y su formato. Se crea una copia del texto sustituido. Las escenas y el título se mantienen.')],
'<b>Protege tu trabajo.</b> Los borradores se guardan en la biblioteca. Crea también una copia JSON en otro disco. Al iniciar con una biblioteca válida, la aplicación conserva una copia inicial en Respaldo-inicial-3.5.0.json.')
wide(29,'07   /   Planificación y ritmo','En Herramientas › Ritmo por capítulo compara la extensión de tus capítulos y localiza pasajes que quieras leer en voz alta.','pulse','La barra más larga corresponde al capítulo con mayor número de palabras.',[
('Interpreta las cifras.','El porcentaje de diálogo es aproximado. Cuenta palabras de párrafos que comienzan con raya o comillas, incluidas las acotaciones.'),
('Revisa el ritmo.','Despliega oraciones largas para ver frases de más de 35 palabras. Selecciona un título para ir al capítulo y pulsa F7 para revisar.'),
('Contrasta pasajes.','En Vista › Panel de consulta elige Otros capítulos para leerlos mientras escribes.')],
'<b>Segunda lectura opcional.</b> En IA local selecciona Evaluar una reescritura y el contexto Último borrador y capítulo actual. Comprueba el material antes de enviarlo al servidor de tu equipo.')

wide(30,'08   /   Corrección','En el manuscrito, haz clic derecho en una palabra. También puedes seleccionar primero un fragmento y hacer clic dentro de él.','context32','Las sugerencias aparecen encima de las opciones del párrafo. El primer análisis puede tardar unos segundos.',[
('Corrige una palabra.','En este ejemplo pulsa Escribir para cambiar Escrivir. Si la palabra es propia de tu novela, añádela al diccionario.'),
('Limita la revisión.','Elige Revisar selección o Revisar párrafo. En el cuadro de revisión puedes aplicar una alternativa o escribir la tuya.'),
('Revisa el capítulo.','Pulsa F7 para ver todos los avisos. Deshacer último cambio revierte la última corrección del cuadro y vuelve a analizar el capítulo.')],
'<b>Vocabulario propio.</b> El corrector integrado reconoce nombres con mayúsculas tomados de los títulos de personajes y lugares. En Herramientas › Diccionario puedes editar las palabras aprendidas. Mayús + clic derecho solicita el menú habitual del sistema.')
wide(31,'08   /   Corrección','Elige Herramientas › Revisar estilo. Puedes alternar entre Ortografía, Gramática y Estilo sin cerrar el cuadro.','style32','La marca amarilla indica qué fragmento se está revisando. La decisión final es tuya.',[
('Interpreta la pista.','Revisa redundancias, frases largas, adverbios y expresiones frecuentes. Un diálogo puede necesitar repeticiones deliberadas.'),
('Decide.','Aplica una sugerencia, modifica el texto o pulsa Omitir. Omitir similares descarta el mismo aviso para el mismo texto durante esta pasada.'),
('Segunda revisión opcional.','En F7 puedes consultar LanguageTool si ya tienes un servidor propio activo en 127.0.0.1, puerto 8081. Se transmite el capítulo al servidor local.')],
'<b>Privacidad y límites.</b> El servidor LanguageTool se instala aparte. Comprueba que sea de confianza antes de enviar tu capítulo. El análisis integrado funciona sin ese servidor y sin conexión. Ningún corrector detecta todos los errores.')

wide(32,'09   /   Nuevo en 3.4','Pulsa los auriculares de la barra o usa Ctrl + Mayús + M, incluso a pantalla completa. Empieza con el volumen bajo.','mix34','Café bajo la lluvia combina lluvia, voces de cafetería y chimenea. Desplázate dentro del panel para ver las 17 pistas.',[
('Escucha.','Elige una mezcla para iniciarla o pulsa Reproducir. Ajusta el volumen de cada pista. A cero las silencia todas. Cerrar el panel mantiene el audio.'),
('Guarda.','Escribe un nombre y pulsa Guardar favorita. Recupera tus mezclas en el desplegable. Importar audio admite MP3, WAV u OGG compatibles de hasta 5 min y 12 MB.'),
('Programa.','Indica los minutos y pulsa Programar o marca Seguir la sesión de escritura para acompañar el inicio, las pausas y el final de la sesión activa.')],
'<b>Copias.</b> El volumen de los avisos se ajusta en Herramientas › Sonidos. Los audios propios se copian en %LOCALAPPDATA%&#92;Tramindigo&#92;Ambientes. Respalda esa carpeta junto con el JSON de la biblioteca. El botón × de una pista propia elimina solo la copia local.')
wide(33,'10   /   Personalización','Al abrir Tramíndigo puedes continuar tu obra o crear una novela. También encontrarás el selector en Archivo › Nueva novela.','welcome35','Ejemplo de una novela policíaca con cinco capítulos.',[
('Elige una estructura.','Pulsa una plantilla para ver sus capítulos. Elige En blanco si prefieres organizar tu obra desde cero.'),
('Escribe el título.','Abre Planificación y metas si quieres añadir personajes, escenarios y objetivos. Pulsa Crear novela.'),
('Vuelve a tu manuscrito.','Para omitir esta pantalla en el futuro, desmarca Mostrar esta pantalla al iniciar y abre el editor.')],'<b>Tu obra anterior sigue en la biblioteca.</b> Puedes editar los títulos y cambiar el orden de los capítulos en cualquier momento.')
wide(34,'10   /   Personalización','Abre Vista › Temas y paletas para personalizar la lectura y el color de los controles de la aplicación.','palette35','El tema Noche combinado con la paleta Bosque.',[
('Elige el fondo.','Prueba Luz, Pergamino, Noche o Grafito y observa el contraste del texto en la vista previa.'),
('Combina los colores.','Selecciona Índigo, Océano, Bosque, Granada, Ámbar o Pizarra para cambiar los botones y los elementos seleccionados.'),
('Guarda tu elección.','Pulsa Aplicar apariencia. Si prefieres conservar el aspecto anterior, pulsa Cancelar.')],'<b>Restablecer apariencia</b> recupera la combinación inicial. Confirma con Aplicar apariencia para guardarla.')
wide(35,'10   /   Personalización','En Vista › Fondos y patrones puedes decorar la barra izquierda y el espacio alrededor del manuscrito.','patterns36','Caligrafía en ambos fondos. La hoja mantiene su color.',[
('Elige un fondo.','Selecciona la zona y un motivo. Ajusta intensidad y tamaño. Pulsa Usar en ambos para copiar los ajustes.'),
('Usa una imagen.','Sube un JPG, PNG o WebP de hasta 10 MB. Puedes repetirlo como mosaico. Pulsa Aplicar fondos o Cancelar para deshacer la vista previa.'),
('Localiza menciones.','En Novela › Menciones en la novela, selecciona una ficha de personaje o lugar. Añade un alias y guárdalo y pulsa el capítulo para abrirlo.')],'<b>Privacidad.</b> Las imágenes se guardan en la biblioteca. Para quitarlas selecciona Eliminar imagen en cada zona antes de compartir una copia.')

head(36,'11   /   Guía rápida','Pulsa un tema para abrirlo. Para volver a esta lista, usa el marcador de la página 36 o el enlace del índice general.')
for i in range(37,60):
 y=184+(i-37)*22
 text(45,y+16,str(i),'DB',11,purple);text(83,y+16,titles[i-1],'DM',12)
 box(40,y+23,515,.6,edge);link(i,40,y,515,27)
tip('Las capturas usan novelas ficticias. Las páginas 3 a 49 conservan imágenes de versiones anteriores. Las páginas 50 a 59 explican las novedades de la edición 3.8.1. Los controles del sistema pueden variar según el equipo.')
c.showPage()
def guide(n,img,sub,cap,a,b,d,note):
 wide(n,'11   /   Tramíndigo 3.7',sub,img+'37',cap,[v.split('|',1) for v in [a,b,d]],note)
guide(37,'Cinta','Reúne los comandos frecuentes en una franja bajo los menús. Puedes mantenerla visible mientras trabajas o recuperar el espacio para el texto.','La pestaña Planificación da acceso directo a la pizarra, las carpetas y el mapa.',
'Actívala.|Abre Vista › Mostrar cinta de opciones. Los menús superiores siguen disponibles.',
'Elige una pestaña.|Usa Escritura para el manuscrito, Planificación para ordenar ideas, Revisión para comparar capítulos y Aspecto para cambiar el entorno.',
'Ocúltala.|Pulsa la cruz situada a la derecha de la cinta o usa Vista › Ocultar cinta de opciones. La aplicación recuerda tu elección.',
'<b>Para revisar.</b> Vuelve al manuscrito si no aparecen Ortografía y Estilo. Estos controles trabajan sobre el capítulo activo.')
guide(38,'Carpetas','Agrupa capítulos por partes, actos o narradores. Cada capítulo puede pertenecer a una carpeta de la novela.','La primera parte agrupa los cuatro capítulos iniciales.',
'Crea una carpeta.|En Novela › Nueva carpeta, escribe un nombre como «I · Las cartas».',
'Agrupa capítulos.|Marca los títulos que quieras incluir y pulsa Guardar. Pliega o despliega la carpeta pulsando su nombre en la barra izquierda.',
'Modifica el grupo.|Pulsa los tres puntos de la carpeta. Puedes cambiar el nombre, desmarcar títulos o eliminar la carpeta conservando los capítulos.',
'<b>Orden de lectura.</b> Las carpetas tienen un solo nivel. La numeración indica el orden del manuscrito y de la exportación. Para cambiarlo utiliza la pizarra.')
guide(39,'Pizarra','Abre Novela › Pizarra de capítulos para leer de un vistazo la secuencia completa de tu historia.','Cada ficha muestra el número, la extensión, el título, la sinopsis y la carpeta.',
'Resume el cambio.|Escribe en la ficha qué descubre el personaje o qué decisión toma. Si aún no hay sinopsis, la ficha muestra la nota del capítulo como punto de partida.',
'Reordena.|Arrastra la cabecera de una ficha hasta otra o usa las flechas inferiores. El cambio afecta al orden real del libro.',
'Vuelve al texto.|Elige una carpeta en la lista de la ficha o pulsa Escribir para abrir el capítulo.',
'<b>Ejercicio.</b> Lee solo las sinopsis. Si Ana reconoce la letra antes de encontrar la carta, decide si quieres adelantar el hallazgo o explicar ese recuerdo.')
guide(40,'Mapa','En Novela › Mapa mental puedes relacionar pistas, personajes y decisiones de la novela sin cambiar el manuscrito.','Una pregunta central conecta cinco pistas de la historia.',
'Crea una idea.|Haz doble clic en un espacio vacío o pulsa + Idea. Escribe en la tarjeta. Arrastra el asa de puntos para moverla y usa el círculo para cambiar su color.',
'Conecta dos ideas.|Pulsa Unir en la primera y después en la segunda. Repite la operación sobre la misma pareja para quitar la línea.',
'Explora el mapa.|Usa los controles de zoom y desplázate por el lienzo. La cruz de una tarjeta elimina la idea y sus conexiones tras confirmar.',
'<b>Dos mapas distintos.</b> Para describir vínculos entre fichas de personajes utiliza Novela › Mapa de relaciones. El mapa mental admite texto libre.')
guide(41,'Notas','Guarda referencias visuales de vestuario, escenarios o personajes junto a tus apuntes.','El panel de notas permanece al lado del capítulo mientras escribes.',
'Abre Notas.|Pulsa Notas en el encabezado del manuscrito. Elige una nota o crea otra, escribe un título y añade una descripción.',
'Adjunta imágenes.|Pulsa + Imagen y selecciona archivos JPG, PNG o WebP de hasta 10 MB cada uno. Espera a que aparezcan las miniaturas.',
'Revisa el detalle.|Pulsa una miniatura para ampliarla. Para retirarla de la nota pulsa Quitar imagen y confirma.',
'<b>Conserva los originales.</b> La biblioteca guarda copias JPEG reducidas a un máximo de 1200 píxeles por lado. También viajan en el JSON. Revisa las imágenes antes de compartirlo.')
guide(42,'Paralelo','Compara dos momentos del libro en una sola ventana. Necesitas al menos dos capítulos para elegir textos distintos.','Ana encuentra una carta a la izquierda y recuerda el faro a la derecha.',
'Abre la vista.|Entra en Vista › Dos capítulos en paralelo. También puedes usar Revisión › En paralelo en la cinta.',
'Elige los textos.|Selecciona un capítulo distinto en cada lista. Coloca el cursor en cualquiera de los dos paneles para modificar el manuscrito.',
'Regresa al editor.|Pulsa Esc para salir. Vuelve a la vista individual si necesitas los controles de formato o la revisión de estilo.',
'<b>Los cambios son reales.</b> Si quieres ensayar una versión alternativa, guarda primero un borrador del capítulo. Consulta la página 28.')
guide(43,'Continuo','Abre Vista › Manuscrito continuo para leer varios capítulos seguidos y revisar las transiciones.','La última frase del primer capítulo precede al comienzo del siguiente.',
'Lee en orden.|Desplázate por el manuscrito. Los títulos separan los capítulos y permiten reconocer dónde empieza cada uno.',
'Ajusta el enlace.|Edita el texto directamente. Por ejemplo, evita que el segundo capítulo repita la revelación de la última línea del primero.',
'Sal de la vista.|Pulsa Esc. Los capítulos siguen separados y puedes abrirlos desde la barra izquierda.',
'<b>Para cambiar la estructura</b>, utiliza la pizarra si quieres mover capítulos o Dividir o unir capítulos si quieres modificar sus límites.')
guide(44,'Comentarios','Marca una frase que quieras revisar más tarde sin interrumpir la escritura.','La cita y la observación se guardan juntas en el capítulo.',
'Selecciona una frase.|En el editor individual, resalta el fragmento que quieres comentar.',
'Escribe la observación.|Abre Herramientas › Comentarios del capítulo, escribe tu comentario y pulsa Guardar.',
'Resuelve la revisión.|Abre el mismo panel y pulsa Ver fragmento para localizar la cita. Resolver retira el comentario de la lista.',
'<b>Si cambiaste el texto</b>, es posible que la cita ya no coincida. El comentario conserva la frase original para que puedas identificar el pasaje.')
guide(45,'Reemplazar','Cambia un nombre o una expresión con Herramientas › Buscar y reemplazar.','El ejemplo muestra las coincidencias de Ana antes de sustituir el nombre por Julia.',
'Define el cambio.|Escribe el texto que buscas y el que debe sustituirlo. Si dejas el segundo campo vacío, se borrarán las coincidencias.',
'Limita la búsqueda.|Elige el capítulo actual o toda la novela. Activa Palabras completas para evitar que «Ana» coincida dentro de «Anabel».',
'Revisa y aplica.|Comprueba las coincidencias y pulsa Reemplazar coincidencias. Se crea un borrador previo de cada capítulo afectado.',
'<b>Formato.</b> La búsqueda es literal y funciona por tramos de texto con el mismo formato. Una frase con palabras en cursiva entre otras sin cursiva puede requerir una revisión manual.')
guide(46,'Unir','Trabaja en la vista de un capítulo. Abre Novela › Dividir o unir capítulos para cambiar los límites del texto.','La opción de unir muestra el título del capítulo siguiente.',
'Divide.|Sitúa el cursor entre dos fragmentos antes de abrir el menú. Escribe el título de la segunda parte y pulsa Dividir aquí.',
'Comprueba el resultado.|La segunda parte se añade a continuación. Las escenas y notas quedan en la primera. Revisa las citas que cruzaban el corte.',
'Une.|Abre el primero de dos capítulos consecutivos, elige Unir con el título siguiente y confirma. Se combinan el texto, las notas y las sinopsis.',
'<b>Para deshacer una unión</b>, recupera el texto anterior del primer capítulo desde Borradores y el segundo capítulo desde Papelera. Comprueba las notas, escenas y comentarios antes de continuar.')
guide(47,'Papelera','Cada novela tiene una papelera para recuperar capítulos y fichas que hayas eliminado.','En este ejemplo se puede recuperar el capítulo «Una carta sin abrir».',
'Abre la novela correcta.|Comprueba el título en la barra lateral y selecciona Archivo › Papelera.',
'Elige el elemento.|Comprueba el nombre y la categoría. Pulsa Recuperar junto al título que necesitas.',
'Verifica el orden.|Si recuperaste un capítulo, comprueba dónde quedó en el manuscrito. Puedes recolocarlo desde la pizarra.',
'<b>¿Solo cambiaste una frase?</b> La papelera recupera elementos eliminados. Para revisar textos anteriores del mismo capítulo abre Archivo › Borradores del capítulo.')
guide(48,'Copias','Usa Archivo › Copias automáticas para definir la frecuencia del historial local. Mantén también una copia externa.','Al guardar cambios se conserva periódicamente la versión anterior.',
'Ajusta el historial.|Elige de 1 a 60 minutos y de 5 a 100 copias. Pulsa Guardar. Al reducir la cantidad se borran las más antiguas en la próxima rotación.',
'Añade novelas.|Usa Archivo › Importar novelas para agregar proyectos desde un JSON sin sustituir toda tu biblioteca.',
'Restaura todo.|Archivo › Restaurar biblioteca completa reemplaza las novelas y preferencias. Antes de confirmar, comprueba el archivo y guarda tu propia copia.',
'<b>Importante.</b> Se guarda una copia previa en Historial. Conserva también un JSON de Archivo › Copia de la biblioteca en otro disco y traslada por separado tus audios importados.')
guide(49,'Consejos','Consulta ejercicios de escritura y comprueba qué versión tienes instalada desde el menú Ayuda.','Puedes leer un consejo nuevo sin cerrar ni reiniciar el editor.',
'Prueba un ejercicio.|En Ayuda › ¿Sabías que? Consejos, pulsa Otro consejo para cambiar la propuesta.',
'Elige cuándo verlo.|Desmarca Al iniciar para ocultar los consejos al abrir la aplicación. Vuelve al mismo menú para activarlos.',
'Consulta novedades.|En Ayuda › Buscar actualizaciones pulsa Consultar ahora. Para configurar los avisos y descargar un paquete, ve a la página 54.',
'<b>Descargas.</b> Visita <a color="#6045B6" href="https://github.com/manuelantgonzc74/-Tramindigo-360/releases">GitHub Releases</a>. En Windows extrae el ZIP. En Ubuntu usa el DEB amd64. En Mac elige arm64 para Apple Silicon o x64 para Intel. La edición 3.8.1 no está notarizada por Apple.')

side(50,'12   /   Voz','Guarda una idea mientras escribes. El nombre del capítulo activo queda junto a la nota para que puedas recuperar el contexto más tarde.','Voz',[
('Abre la grabadora.','Entra en la novela y elige <b>Herramientas › Notas de voz</b> o pulsa el micrófono de la barra superior.'),
('Ponle un título.','Prueba con «Final alternativo». Pulsa <b>Grabar</b> y autoriza el micrófono si el sistema lo solicita.'),
('Termina la toma.','Pulsa <b>Detener y guardar</b>. A los tres minutos la grabación termina automáticamente.')],
'Escuchar una idea','Pulsa <b>Escuchar</b> junto al título. Usa los controles del reproductor para detenerte o volver atrás. Puedes consultar las notas desde cualquier capítulo de esa novela.',
'<b>Prueba de sonido.</b> Graba una frase y escúchala antes de empezar. Si no se oye, revisa el micrófono predeterminado, el volumen y los permisos de privacidad del sistema.',254,11.2)
head(51,'12   /   Voz','Las grabaciones se guardan en el equipo. El archivo JSON conserva referencias a los audios. Necesitas ambos para escucharlos en otra instalación.')
y=steps([('Localiza la carpeta.','En <b>Notas de voz</b>, pulsa <b>Abrir carpeta de novelas</b>. Dentro de Biblioteca encontrarás la carpeta <b>Voces</b>. Los archivos usan nombres internos. Evita cambiarlos.'),
('Prepara una copia.','Usa <b>Archivo › Copia de la biblioteca</b>. Espera a que termine el guardado, cierra Tramíndigo y copia la carpeta Voces completa junto al JSON en otra unidad.'),
('Traslada la novela.','En el equipo de destino, localiza Biblioteca y cierra la aplicación. Copia los archivos de audio en su carpeta Voces sin borrar los que ya existan. Abre Tramíndigo e importa el JSON.'),
('Verifica el resultado.','Abre la novela, busca la grabación por título y pulsa Escuchar. Conserva la copia original hasta haber comprobado el texto y la voz.')],40,194,515,12)
text(40,y+30,'Cómo se guardan las notas','Lora',17,purple)
para(40,y+48,515,'Windows genera archivos WAV. Linux y macOS generan WebM. Si falla el guardado, comprueba el espacio libre e intenta guardar de nuevo antes de descartar la toma. Los audios se guardan sin cifrar. Pide permiso si grabas a otra persona.',12)
tip('<b>Antes de eliminar.</b> Al confirmar Eliminar se borra el audio del disco. Las copias antiguas que apunten a ese archivo también perderán acceso a él si no guardaste Voces por separado.')
c.showPage()
head(52,'13   /   Apariencia','La barra de título de la ventana sigue el tema del editor. Puedes cambiar la iluminación sin perder la paleta de colores que elegiste.')
for x,img,caption in [(40,'Claro','Tema claro'),(306,'Oscuro','Tema oscuro')]:
 y=shot(img,x,196,249)
 text(x,y+23,caption,'DB',11,purple)
steps([('Cambia de tema.','Pulsa el icono de sol o luna de la barra superior para alternar entre claro y oscuro. Comprueba el cambio en el editor y en el marco de la ventana.'),
('Ajusta la paleta.','En Vista abre el selector de temas y paletas. Prueba una combinación. Pulsa <b>Aplicar apariencia</b> para conservarla o <b>Cancelar</b> para volver al diseño anterior.'),
('Personaliza los fondos.','Abre <b>Vista › Fondos y patrones</b> para decorar la barra lateral o el escritorio detrás de la hoja. Consulta las páginas 34 y 35.')],40,397,515,12)
tip('Las capturas muestran el área del editor. El marco exterior lo dibuja el sistema operativo. En Linux, algunos gestores de ventanas conservan su propio color de barra de título.')
c.showPage()
side(53,'13   /   Apariencia y sonido','En <b>Herramientas › Sonidos</b> puedes elegir qué escuchar mientras escribes y ajustar los avisos de sesión y de objetivos.','Sonidos374',[
('Activa Sonido al escribir.','Selecciona <b>Máquina antigua · estilo Olivetti</b> o <b>Teclado mecánico</b>. Pulsa Probar para escuchar el perfil.'),
('Ajusta el volumen.','Empieza con un nivel bajo. En la máquina antigua puedes activar la campanilla al pulsar Intro.'),
('Elige los avisos.','Activa Fin de sesión o Victoria al alcanzar una meta. Ajusta el volumen de los avisos por separado y pulsa Guardar.')],
'Escribir con menos estímulos','Si quieres oír solo el final de una sesión, desactiva Sonido al escribir y conserva el aviso del temporizador. Para añadir lluvia o cafetería, consulta la página 32.',
'<b>Para grabar una voz más limpia</b>, usa auriculares o silencia los sonidos del teclado y los ambientes antes de pulsar Grabar.',222,11.6)
wide(54,'14   /   Actualizaciones','Entra en <b>Ayuda › Buscar actualizaciones</b> para consultar tu versión y decidir cuándo descargar una edición posterior de la serie 3.x.','Actualizar','Ejemplo simulado. La versión 3.8.1 de la imagen ilustra un aviso de actualización.',[
('Configura los avisos.','La casilla activa la búsqueda al abrir y cada 24 horas mientras la aplicación siga abierta. Desmárcala para consultar solo a petición.'),
('Consulta GitHub.','Pulsa <b>Consultar ahora</b>. Si aparece una recomendación automática, elige Ver actualización o Más tarde.'),
('Descarga el paquete.','En Windows elige <b>Descargar e instalar</b> o <b>Solo descargar</b>. En Linux y macOS pulsa Descargar actualización. Consulta la página 55.')],
'<b>Privacidad.</b> La búsqueda requiere Internet. GitHub recibe datos de conexión, incluida tu IP. Tramíndigo mantiene los manuscritos y las grabaciones en el equipo.')
head(55,'14   /   Actualizaciones','La descarga queda en <b>Biblioteca/Actualizaciones</b> cuando el tamaño y la huella SHA-256 coinciden con los datos publicados por GitHub.')
y=steps([('Antes de actualizar.','Haz una copia de la biblioteca y de Voces. Si prefieres instalar manualmente, pulsa Abrir carpeta de actualizaciones, guarda y cierra la aplicación.'),
('Windows 11 x64.','Desde la 3.8.1, elige Descargar e instalar y confirma. Mantén el panel abierto. Tras verificar y guardar, se inicia el asistente y se cierra Tramíndigo. Si eliges Solo descargar o usas una versión anterior, extrae el ZIP y abre el instalador.'),
('Ubuntu de 64 bits.','Abre el paquete .deb con el instalador de paquetes del sistema y confirma la actualización.'),
('macOS.','Usa arm64 para Apple Silicon o x64 para Intel. Descomprime el ZIP y copia Tramíndigo en Aplicaciones. Conserva tus copias de seguridad.'),
('Comprueba la versión.','Vuelve a abrir la aplicación y consulta <b>Ayuda › Acerca de Tramíndigo</b>. Comprueba que puedes leer la novela y reproducir las notas de voz.')],40,185,515,11.8)
text(40,y+22,'Si la descarga falla','Lora',16,purple)
para(40,y+39,515,'Comprueba tu conexión y el espacio disponible. Vuelve a consultar y descarga de nuevo. Desde la versión 3.7.2 o anterior, descarga el paquete directamente en <a color="#6045B6" href="https://github.com/manuelantgonzc74/-Tramindigo-360/releases">GitHub Releases</a>.',11.5)
tip('La verificación SHA-256 comprueba la integridad del archivo. El instalador de Windows carece de firma de editor y la aplicación de macOS no está notarizada. Mantén activas las protecciones del sistema.')
c.showPage()
wide(56,'15   /   Manuscrito','Haz clic derecho en un capítulo de la barra izquierda o pulsa Mayús + F10 con el capítulo seleccionado.','Menu38','El menú muestra el título y el recuento de palabras del capítulo.',[
('Reordena.','Arrastra sobre otro capítulo para ocupar su posición. También puedes usar Subir o Bajar dentro del grupo. La numeración indica el orden de lectura.'),
('Clasifica.','Elige Estado y etiqueta para indicar si es un borrador o está en revisión. Prueba un color distinto por narrador.'),
('Prueba otra versión.','Duplicar capítulo crea una copia editable. Cambia el título y revisa qué versiones incluyes al compilar.')],
'<b>Carpetas.</b> Suelta un capítulo sobre una carpeta o usa Mover a carpeta. Para sacar un capítulo elige Sin carpeta. Mover una carpeta reagrupa el manuscrito en el orden lateral y sitúa los capítulos sueltos al final.')
wide(57,'15   /   Manuscrito','La papelera está en la barra izquierda, encima del objetivo de escritura. Cada novela tiene su propia papelera.','Bin38','Una carpeta completa se recupera con una sola acción.',[
('Retira un capítulo.','Abre su menú contextual y pulsa Enviar a la papelera. Confirma el título. Si retiras el último, se crea un capítulo vacío.'),
('Decide qué conservar.','En el menú de una carpeta puedes quitar solo la agrupación o enviar la carpeta y sus capítulos a la papelera.'),
('Recupera.','Pulsa Papelera y elige Recuperar o Recuperar carpeta. Si después de eliminar cambiaste el orden, revisa las posiciones recuperadas.')],
'<b>Borrado definitivo.</b> Haz clic derecho en Papelera para vaciarla. Dentro, haz clic derecho en una fila o pulsa ··· para eliminar solo ese elemento. Confirma con cuidado. Las carpetas incluyen todos sus capítulos. Las copias anteriores permanecen intactas.')
head(58,'15   /   Manuscrito','Mueve los controles que más utilizas para tenerlos a mano. El orden se guarda con la configuración de la biblioteca.')
steps([('Elige una zona.','Puedes ordenar los nombres de los menús, los accesos rápidos de la derecha, las pestañas de la cinta, los botones de cada pestaña y las herramientas de formato.'),
('Arrastra.','Mantén pulsado el botón izquierdo sobre el control y llévalo hasta otro de su grupo. Suelta cuando veas el contorno de destino. Los controles se intercambian de posición dentro de su zona.'),
('Organiza la cinta.','Actívala en Vista. Selecciona una pestaña y reordena sus botones. Cambia de pestaña para personalizar otro grupo. Los comandos que dependen del manuscrito pueden ocultarse al abrir otras secciones.'),
('Comprueba el resultado.','Cambia de capítulo o vuelve a abrir el programa. El orden de los controles permanece guardado.'),
('Recupera el diseño original.','Pulsa Vista › Restablecer barras superiores y confirma. El cambio solo afecta a la disposición de los controles.')],40,195,515,12)
tip('Los botones se mueven dentro de su grupo. Por ejemplo, puedes acercar el micrófono al buscador sin cambiar el orden de Archivo o Novela.')
c.showPage()
wide(59,'16   /   Publicación','En Archivo › Compilar libro impreso prepara un PDF del interior. Elige los capítulos que quieres incluir y revisa el título y el autor.','Print38','La vista a dos páginas permite comprobar el margen de encuadernación.',[
('Configura.','Elige A5, A4, 6 × 9 o 5,5 × 8,5 pulgadas. Ajusta fuente, cuerpo, interlineado y márgenes interior y exterior.'),
('Revisa.','Activa la portadilla y la numeración si las necesitas. Empezar capítulos en página derecha puede añadir páginas en blanco.'),
('Exporta.','Recorre las páginas y pulsa Exportar PDF. Comprueba el documento final e imprime una prueba a tamaño real antes de encargar ejemplares.')],
'<b>Alcance.</b> Se unifica el formato del texto. El PDF no incluye cubierta, sangrado, imágenes ni estilos enriquecidos. Consulta las especificaciones de tu imprenta.')
c.save()
