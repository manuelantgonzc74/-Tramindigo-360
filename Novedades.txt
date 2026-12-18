## Tramíndigo 4.7.0 · Edición para papel y Kindle

- **Vista → Guía de páginas** muestra una estimación opcional por capítulo y novela, ajustable entre 200 y 400 palabras por página.
- **Archivo → Compilar libro impreso** conserva la alineación de los párrafos, incluida la justificación. Incorpora seis fuentes libres, carga de TTF, interlineados, encabezados alternos, adornos, separadores y formatos de tapa blanda y dura. Guarda el diseño por novela.
- **Archivo → Editar eBook · Kindle** permite modificar los metadatos, el diseño y una copia en texto plano de cada capítulo sin tocar el original. Genera EPUB adaptable para revisar en Kindle Previewer y subir a KDP.
- **Copyright y dedicatoria** se comparten entre ambas ediciones. **Novela → Notas al pie** añade referencias vinculadas al texto, al pie en PDF y con enlaces de retorno en EPUB.

La guía es aproximada. Para imprimir, revisa el PDF y las especificaciones de KDP. Los avisos corresponden a interiores sin sangrado en negro sobre blanco. Las fuentes del sistema dependen de su disponibilidad y permisos de incrustación.

## Instalación

Haz una copia de tus proyectos antes de actualizar. Cierra Tramíndigo y elige el archivo de tu sistema en Assets. Windows sin firma comercial y macOS sin notarización de Apple.

**Linux x86-64** · [Configura Flatpak y Flathub](https://flatpak.org/setup/). En la carpeta de descarga ejecuta

```sh
flatpak install --user --bundle ./Tramindigo-4.7.0-Linux-x86_64.flatpak
flatpak run com.tramindigo.Tramindigo
```

Si ya tienes el Flatpak instalado, añade `--reinstall` a la primera orden. Si vienes del DEB, guarda tus novelas como archivos .tramindigo en Documentos y ábrelas desde el Flatpak. Las bibliotecas son independientes.
