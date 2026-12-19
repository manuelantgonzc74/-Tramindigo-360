# Recuperar una versión anterior en Tramíndigo 5

1. Ve a **Archivo → Recuperar versión anterior** y elige el archivo y la fecha. Si el nombre ya no figura en los archivos recientes, verás un identificador corto. Para una copia cifrada, introduce su contraseña.
2. Pulsa **Revisar copia**. Tramíndigo comprueba el paquete y te muestra un fragmento del capítulo elegido.
3. Para rescatar la novela completa con sus adjuntos y su cifrado original, pulsa **Guardar copia completa como…**. Elige un nombre libre y abre el archivo desde el menú Archivo. Si la versión de origen cambia entre la revisión y el guardado, repite la revisión.
4. Para rescatar un capítulo, selecciona la novela y el capítulo y pulsa **Añadir capítulo recuperado**. Se añadirán el título, el texto y la nota al final del manuscrito actual. Se mantienen los capítulos existentes. El capítulo adopta la protección del destino, que podría estar sin cifrar. Para conservar adjuntos, referencias de notas al pie y otros datos utiliza la copia completa.

## Qué se conserva

Al actualizar un archivo `.tramindigo` existente se conserva la versión anterior en la carpeta local `Recuperacion`. En volúmenes que admiten enlaces duros, la aplicación intenta retener hasta tres versiones adicionales con una separación aproximada de quince minutos por archivo. La primera creación de un archivo todavía no tiene versión anterior. La biblioteca tiene un historial independiente. Conserva también una copia externa y espera a que termine la sincronización antes de cambiar de dispositivo.

El núcleo relee y verifica los paquetes antes de darles nombre definitivo. Cuando detecta que otro programa ha modificado un documento, interrumpe la sustitución. No hay bloqueo distribuido entre equipos. Las garantías de escritura dependen del sistema de archivos y del dispositivo.

## Apertura en Windows y actualización

Si el arranque normal se interrumpe antes de que WebView2 confirme el primer dibujo, el siguiente inicio intenta el perfil gráfico compatible una sola vez. El acceso manual de emergencia sigue disponible. Los perfiles comparten la biblioteca.

La serie 4.7.2 solo compara publicaciones 4.x. Para pasar a la 5 utiliza el enlace de descargas de **Ayuda → Buscar actualizaciones** o la página oficial de GitHub Releases. La serie 5 compara también las siguientes versiones mayores estables.

## Comprobación reproducible

Con las dependencias instaladas, el editor compilado y un núcleo local de Linux o macOS, ejecuta estas pruebas desde la raíz.

```sh
TRAM_STRESS5=1 go test -count=1 ./...
go build -o /tmp/tramindigo-core .
CORE4=/tmp/tramindigo-core node testRecovery5.mjs
```

El ensayo extenso realiza mil ciclos de escritura y relectura de una novela pequeña y simula cien interrupciones dejando temporales completos o truncados. No reproduce un corte eléctrico físico. La prueba de interfaz usa un perfil temporal con Chromium y el núcleo real. La prueba del ejecutable con WebView2 requiere el entorno Windows de empaquetado.
