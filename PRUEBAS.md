# Tramíndigo 3.8.1 · Beta pública

**Papelera.** Haz clic derecho en la papelera lateral para vaciarla. Dentro puedes hacer clic derecho sobre una fila o pulsar ··· para recuperar o eliminar definitivamente un elemento. Confirma antes de borrar. Se afecta únicamente la novela activa. Una carpeta incluye sus capítulos. Las copias anteriores y el historial no se borran.

**Windows 11.** A partir de esta versión, al detectar una actualización posterior, puedes elegir Descargar e instalar. Confirma y mantén abierto el panel. Tras verificar el ZIP de GitHub y guardar la novela, se abre el asistente y se cierra Tramíndigo. La instalación requiere que completes el asistente. También puedes elegir Solo descargar.

Para pasar de 3.8.0 a 3.8.1, extrae el ZIP y abre el instalador manualmente. En Ubuntu y macOS sigue el procedimiento habitual. Haz primero una copia de la biblioteca y de Voces.

El manual incluido cubre estas opciones en las páginas 54, 55 y 57. Windows sin firma de editor. macOS sin notarización.

# Tramíndigo 3.8.0 · Beta pública

Antes de actualizar, guarda una copia del JSON de la biblioteca y de la carpeta Voces. Cierra la aplicación para instalar el paquete. Desde 3.7.3 o 3.7.4 puedes descargarlo en **Ayuda → Buscar actualizaciones**.

## Organiza la novela
- La papelera de la barra izquierda permite recuperar capítulos y carpetas con su contenido.
- Haz clic derecho en un capítulo o carpeta para ver sus opciones. Arrastra para reordenar. Puedes duplicar un capítulo, cambiar su título y añadir un estado de revisión o una etiqueta de color.
- Al mover carpetas se agrupan los capítulos en el orden lateral y los capítulos sin carpeta quedan al final. Revisa los números antes de exportar.
- Arrastra los menús, accesos rápidos, pestañas, botones de la cinta y controles de formato dentro de sus grupos. **Vista → Restablecer barras superiores** recupera la disposición inicial.

## Prepara un libro impreso
En **Archivo → Compilar libro impreso** elige capítulos, portadilla, numeración, tipografía, interlineado y márgenes alternos. Revisa una o dos páginas a la vez y exporta el interior en PDF. Admite A5, A4, 6 × 9 y 5,5 × 8,5 pulgadas. La maquetación unifica el texto sin conservar estilos enriquecidos. No incluye imágenes, cubierta ni sangrado. Comprueba el PDF con tu imprenta antes de producir ejemplares.

Consulta las páginas 56 a 59 del manual incluido. Las capturas son ilustrativas.

**Instalación.** Windows 11 x64 requiere extraer el ZIP y ejecutar el instalador. En Ubuntu abre el DEB amd64. En Mac elige arm64 para Apple Silicon o x64 para Intel. Windows sin firma de editor y macOS sin notarización.

# Tramíndigo 3.7.4 · Manual actualizado y corrección del actualizador

El manual de 55 páginas está incluido en los instaladores y se abre desde **Ayuda → Manual de usuario**. También puedes descargar el PDF por separado.

- Páginas 50 y 51. Grabación, reproducción, traslado y respaldo de las notas de voz.
- Páginas 52 y 53. Temas, barra de título y sonidos de escritura.
- Páginas 54 y 55. Avisos, descarga verificada e instalación por sistema operativo.

Se ha corregido la visibilidad de los botones para descargar y abrir la carpeta de actualizaciones. Los controles de la grabadora también respetan su estado de visibilidad.

**Si tienes la 3.7.3**, abre Ayuda → Buscar actualizaciones, pulsa Consultar ahora y espera la recomendación antes de descargar. Desde la 3.7.2 o anterior descarga el archivo correspondiente a tu equipo desde esta publicación.

Guarda una copia de la biblioteca y de la carpeta Voces. Cierra Tramíndigo antes de instalar. En Windows 11 x64 extrae el ZIP y abre el instalador. En Ubuntu abre el paquete DEB. En macOS usa arm64 para Apple Silicon o x64 para Intel. Windows sin firma de editor y macOS sin notarización.

# Tramíndigo 3.7.3 · Notas de voz, apariencia y actualizaciones

Esta edición conserva la interfaz original y la biblioteca de 3.7.2. Antes de instalar, cierra Tramíndigo y copia la carpeta Biblioteca completa en otro disco.

- **Herramientas → Notas de voz**. Escribe un título, pulsa Grabar y después Detener y guardar. Puedes escuchar o eliminar las notas de la novela. Se indica el capítulo de origen. Cada toma dura hasta tres minutos.
- **Barra de título**. Sigue la apariencia clara u oscura. Algunos gestores de ventanas de Linux controlan sus propios bordes y colores.
- **Ayuda → Buscar actualizaciones**. Al abrir y cada 24 horas se consultan las publicaciones públicas de la serie 3.x en GitHub. Puedes desactivar los avisos y consultar manualmente. La búsqueda no envía manuscritos ni grabaciones.
- **Descarga voluntaria**. Si existe una versión posterior compatible, pulsa Descargar actualización. Puedes continuar escribiendo. La aplicación comprueba el tamaño y SHA-256 publicado por GitHub antes de dejar el archivo en Biblioteca/Actualizaciones. Guarda, cierra la aplicación e instala el paquete. En Windows extrae el ZIP y abre el instalador. En macOS extrae la aplicación y cópiala en Aplicaciones. En Ubuntu abre el DEB con el instalador de paquetes.

Para pasar de 3.7.2 a 3.7.3 descarga el paquete manualmente desde esta publicación. El manual PDF 3.7.0 se complementa con esta guía.

Las grabaciones locales se guardan en Biblioteca/Voces, en WAV en Windows y WebM en Linux y macOS. Para trasladar o respaldar los audios conserva esa carpeta junto al JSON. Eliminar un audio afecta a las referencias de las copias anteriores. Si cambias de sistema, copia también Voces. Comprueba el micrófono con una toma breve y concede permiso al sistema si lo solicita.

Los paquetes de Windows carecen de firma de editor y los de macOS tienen firma ad hoc sin notarización. Los avisos de seguridad del sistema pueden impedir la instalación. Verifica el origen de los paquetes antes de abrirlos.

# Tramíndigo 3.7.2 · Sonidos de escritura

En Herramientas → Sonidos, activa Sonido al escribir, elige un perfil y pulsa Probar. Ajusta el volumen y pulsa Guardar.

- Máquina antigua · estilo Olivetti recrea el golpe contra el rodillo, el mecanismo de avance y el retorno del carro. La campanilla al pulsar Intro es opcional.
- Teclado mecánico recrea el clic, el fondo de la pulsación y el rebote de la tecla.

Ambos perfiles usan síntesis local, sin grabaciones ni descargas. Se conservan el volumen y la selección anterior. Teclado mecánico sustituye al antiguo perfil de computadora. El manual 3.7.0 muestra los nombres anteriores.

# Tramíndigo 3.7.1 · Corrección del panel lateral

Notas y Consulta se ajustan al espacio del manuscrito con la cinta visible u oculta. Los botones de guardado y exportación permanecen accesibles. Esta revisión conserva la biblioteca y el manual de la 3.7.0.

# Tramíndigo 3.7.0 · Guía de actualización

Antes de actualizar, cierra Tramíndigo tras guardar una copia JSON de la biblioteca y una copia separada de tus audios. La versión 3.7.0 utiliza la ubicación de la biblioteca de 3.6.0. Consulta las novedades en el manual 3.7.0, páginas 36 a 49.

1. En Windows extrae el ZIP y abre el instalador. Ubuntu usa el DEB amd64 y el comando tramindigo. En macOS extrae el ZIP arm64 o x64. Los instaladores no tienen firma comercial ni notarización.
2. Si trabajaste en la beta, exporta allí tus novelas nuevas e impórtalas en la versión pública mediante Archivo → Importar novelas. Restaurar biblioteca completa reemplaza toda la biblioteca.
3. Con dos capítulos, abre Vista → Dos capítulos en paralelo. Elige capítulos distintos y edita en ambos. Esc vuelve al editor. Prueba también Vista → Manuscrito continuo. Estas vistas son para redactar. Usa la vista individual para las herramientas de formato y revisión.
4. Selecciona una frase y abre Herramientas → Comentarios del capítulo. Si el texto cambia, la cita original se conserva. Buscar y reemplazar admite coincidencias literales en tramos con formato uniforme y crea borradores antes de aplicar.
5. Coloca el cursor en un capítulo y abre Novela → Dividir o unir capítulos. Comprueba Archivo → Papelera y Borradores del capítulo. Al dividir, las notas y escenas permanecen en el primero. Al unir se conserva una copia del segundo en la papelera.
6. Configura el intervalo y la cantidad en Archivo → Copias automáticas. Se guarda en Biblioteca.json y se conservan versiones anteriores en Historial. Para obtener un JSON individual usa Exportar. Guarda una copia adicional fuera del equipo.
7. Cierra y abre la aplicación. Comprueba texto, comentarios y preferencias. Ayuda → Buscar actualizaciones solo contacta con GitHub al pulsar Consultar ahora.

En Novela → Menciones en la novela puedes guardar varios alias de cada personaje o lugar y pulsar sobre un alias para buscar sus apariciones.

## Planificación y escritura en 3.7

- En Vista → Mostrar cinta de opciones encontrarás Escritura, Planificación, Revisión y Aspecto. La × la oculta y los menús clásicos siguen disponibles.
- En Novela → Nueva carpeta marca los capítulos. Usa los tres puntos para cambiar la agrupación. Las carpetas son de un nivel y no modifican el orden del libro.
- En Novela → Pizarra de capítulos edita la sinopsis, asigna carpetas y arrastra la cabecera o usa las flechas para cambiar el orden real. Si falta la sinopsis se muestra la nota del capítulo como punto de partida.
- En Novela → Mapa mental haz doble clic para crear una idea. Arrastra por ⠿ y pulsa Unir en dos tarjetas para conectarlas. Repite para quitar la línea.
- En Notas pulsa + Imagen. Admite JPG, PNG y WebP de hasta 10 MB. Guarda copias JPEG reducidas en la biblioteca y sus respaldos. Conserva los originales por separado.
- En Ayuda → ¿Sabías que? puedes consultar otro consejo y elegir si aparece al iniciar.
