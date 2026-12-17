## Tramíndigo 4.1.0

**Antes de actualizar**, guarda una copia de tus archivos y de la biblioteca en otra carpeta. La 4.1 abre proyectos de la 4.0.3. Las instantáneas compactas y los archivos con imágenes de la 4.1 requieren la versión nueva. Conserva los originales si prevés volver a la anterior.

- En **Novela → Versiones y tareas**, las instantáneas comparten capítulos idénticos. Puedes eliminar versiones individuales. Las imágenes JPEG se almacenan aparte dentro del archivo y se verifican al leerlo. En **Herramientas → Diagnóstico del proyecto** puedes consultar las estimaciones de tamaño. Se mantienen los límites de 96 MiB de índice y 256 MiB totales.
- En **Herramientas → Recursos lingüísticos** encontrarás OpenThesaurus Español sin conexión, un glosario editable, perfiles de revisión y vocabularios complementarios. Clic derecho sobre una palabra para consultarla. Se añaden variantes de Argentina, Uruguay, Cuba y Puerto Rico. Las definiciones, los antónimos y el presente de indicativo incluyen una selección inicial. LanguageTool sigue siendo opcional y requiere instalación independiente.
- En **Novela → Mapa mental**, Atlas admite varios mapas, plantillas, conexiones con texto, grupos, imágenes y vínculos con el manuscrito. Exporta como JSON, texto, SVG, PNG o PDF. Para conservar el texto íntegro de tarjetas extensas usa JSON o TXT.
- Manual actualizado incluido y motor Electron actualizado en Linux y macOS.

## Instalación

Haz una copia de tus proyectos antes de actualizar. Cierra Tramíndigo y elige el archivo de tu sistema en Assets. Windows sin firma comercial y macOS sin notarización de Apple.

**Linux x86-64** · [Configura Flatpak y Flathub](https://flatpak.org/setup/). En la carpeta de descarga ejecuta

```sh
flatpak install --user --bundle ./Tramindigo-4.1.0-Linux-x86_64.flatpak
flatpak run com.tramindigo.Tramindigo
```

Si ya tienes el Flatpak instalado, añade `--reinstall` a la primera orden. Si vienes del DEB, guarda tus novelas como archivos .tramindigo en Documentos y ábrelas desde el Flatpak. Las bibliotecas son independientes.
