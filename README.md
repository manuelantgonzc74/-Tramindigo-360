# Tramíndigo 3.7.0

**Acceso anticipado · Gratis y de código abierto · Windows, Ubuntu y macOS**

Planifica, escribe y revisa tu novela en español desde tu computadora. Trabaja sin conexión, guarda tus proyectos localmente y exporta tu obra a PDF, Word o EPUB. Si quieres utilizar IA, puedes conectar un modelo local.

[Descargar Tramíndigo](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/tag/v3.7.0) · [Manual de usuario en PDF](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v3.7.0/Manual-Tramindigo-3.7.0.pdf) · [Código fuente de los instaladores](https://github.com/manuelantgonzc74/-Tramindigo-360/tree/94ac82e15d3b19ce2c59fb903f88830cb39074e9)

![Dos capítulos de Donde acaba la marea abiertos para editar en paralelo](https://raw.githubusercontent.com/manuelantgonzc74/-Tramindigo-360/94ac82e15d3b19ce2c59fb903f88830cb39074e9/manual/Paralelo37.png)

## Novedades de la versión 3.7.0

- **Compara dos capítulos.** En **Vista → Dos capítulos en paralelo**, edita dos escenas en la misma ventana. Usa **Manuscrito continuo** para leer las transiciones sin cambiar de capítulo.
- **Organiza la novela.** Agrupa capítulos en carpetas sin cambiar el orden de lectura. En **Novela → Pizarra de capítulos**, edita las sinopsis y arrastra las fichas para reordenar el libro.
- **Conecta ideas.** Traza relaciones entre pistas y personajes en el mapa mental. Añade imágenes a tus notas para consultarlas mientras escribes.
- **Revisa el texto.** Comenta fragmentos, busca y reemplaza palabras en toda la novela o divide y une capítulos. Al unirlos se conservan ambas sinopsis.
- **Personaliza el editor.** Activa la cinta opcional desde **Vista → Mostrar cinta de opciones**. En **Ayuda** puedes elegir si quieres recibir consejos de escritura al iniciar.
- **Recupera tu trabajo.** Configura las copias automáticas y recupera capítulos o fichas eliminados desde **Archivo → Papelera**.

| Pizarra de capítulos | Mapa mental |
| --- | --- |
| ![Ocho fichas con títulos, sinopsis y carpetas](https://raw.githubusercontent.com/manuelantgonzc74/-Tramindigo-360/94ac82e15d3b19ce2c59fb903f88830cb39074e9/manual/Pizarra37.png) | ![Ideas conectadas en torno al misterio de una carta](https://raw.githubusercontent.com/manuelantgonzc74/-Tramindigo-360/94ac82e15d3b19ce2c59fb903f88830cb39074e9/manual/Mapa37.png) |

## Descargas

| Sistema | Instalación |
| --- | --- |
| Windows 11 x64 | [Descargar ZIP](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v3.7.0/Tramindigo-3.7.0-Windows11.zip) · Extrae el archivo y abre el instalador. Requiere WebView2. |
| Ubuntu amd64 | [Descargar DEB](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v3.7.0/Tramindigo-3.7.0-1-Ubuntu-amd64.deb) · Instala el paquete con el gestor de aplicaciones. |
| macOS con Apple Silicon | [Descargar ZIP arm64](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v3.7.0/Tramindigo-3.7.0-macOS-arm64.zip) · Arrastra la aplicación a Aplicaciones. |
| macOS con Intel | [Descargar ZIP x64](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v3.7.0/Tramindigo-3.7.0-macOS-x64.zip) · Arrastra la aplicación a Aplicaciones. |

Los paquetes incluyen el [manual de 49 páginas](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v3.7.0/Manual-Tramindigo-3.7.0.pdf). Ábrelo desde **Ayuda → Manual de usuario**. Las novedades de la 3.7.0 se explican en las páginas 36 a 49.

**Antes de actualizar**, guarda una copia desde **Archivo → Copia de la biblioteca**, conserva aparte los audios importados y cierra la aplicación. Los instaladores carecen de firma comercial y la versión de macOS está pendiente de notarización. [Verificar descargas con SHA-256](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v3.7.0/SHA256SUMS.txt).

## Proyecto y comunidad

Creado en República Dominicana por **Manuel Antonio González Cabrera**, escritor y autor, como un aporte a quienes aman escribir.

**Enlaces oficiales** · [Tramíndigo](https://tramindigo.com/) · [Sitio web de Manuel Antonio González Cabrera](https://manuelantoniogonzalezcabrera.com/) · [Blog del autor](https://blog.manuelantoniogonzalezcabrera.com/)

[Cómo contribuir](CONTRIBUTING.md) · [Comparativa y próximos pasos](HOJA-DE-RUTA.md)

## Compilar la edición publicada

Para reproducir los paquetes que incluyen el manual actualizado, usa la [revisión 94ac82e](https://github.com/manuelantgonzc74/-Tramindigo-360/tree/94ac82e15d3b19ce2c59fb903f88830cb39074e9). Desde un clon limpio, con Node.js 24, Go 1.24.4 y Python 3.12, ejecuta lo siguiente.

```sh
git switch --detach 94ac82e15d3b19ce2c59fb903f88830cb39074e9
npm ci
npm run build
go test -buildvcs=false ./...
```

- Windows x64 requiere WebView2 y NSIS 3. Ejecuta `node compilar.mjs --instalador` y luego `python empaquetar31.py`.
- Linux amd64 requiere ImageMagick, Xvfb, xauth, dpkg, unzip y las bibliotecas de Electron. macOS requiere las herramientas de línea de comandos de Xcode. En ambos sistemas instala Pillow 11 o 12, crea la carpeta `out` y ejecuta `bash ci/unix.sh`. Descarga Electron y comprueba sus sumas. macOS genera ZIP para Intel y Apple Silicon con firma ad hoc, sin notarización.

## Licencia

Copyright © 2026 Manuel Antonio González Cabrera. El programa y la documentación original de esta edición se distribuyen bajo [GNU GPL versión 3 exclusivamente](LICENSE), sin garantía en la medida permitida por la ley. Se permite el uso comercial. Al redistribuir binarios facilita el código fuente correspondiente según la sección 6. Los textos creados por cada escritor le pertenecen. Consulta [los avisos de terceros](Licencias.txt) para las bibliotecas, fuentes, grabaciones y diccionarios. Las ediciones anteriores mantienen sus propias condiciones.

## Créditos y agradecimientos

**Manuel Antonio González Cabrera**, escritor y autor dominicano, concibió y dirige Tramíndigo. Él define las funciones de la aplicación y decide cómo evoluciona el proyecto.

### Desarrollo asistido por inteligencia artificial

Manuel utilizó **ChatGPT, de OpenAI**, como herramienta de apoyo para planificar las funciones, diseñar la interfaz, escribir y depurar código y preparar la documentación.

Tramíndigo es un proyecto independiente. OpenAI no lo patrocina, respalda ni administra.

### Agradecimientos

Gracias a quienes desarrollan y mantienen las bibliotecas de software libre que hacen posible Tramíndigo y a los escritores que comparten sus experiencias, señalan errores y proponen mejoras.
