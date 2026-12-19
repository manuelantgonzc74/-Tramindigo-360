## Tramíndigo 4.2.0

- En **Herramientas → LanguageTool · Corrección avanzada**, descarga el motor local de español y Java. Reserva 1 GB. Tras instalarlo puedes revisar sin conexión, activar el subrayado al escribir y recorrer el manuscrito capítulo por capítulo. No requiere una cuenta ni incluye reglas Premium.
- En **Archivo → Compilar libro impreso**, añade una portada frontal JPG o PNG de hasta 15 MiB. Elige ajuste o recorte, añade un reverso en blanco opcional y revisa la vista previa antes de exportar el PDF.
- Si probaste la beta en Windows, exporta tus proyectos de prueba como archivos .tramindigo antes de pasar a la estable. Las bibliotecas están separadas.
- En Linux, Ayuda abre el PDF incluido en una ventana de Tramíndigo. Se corrigió el mensaje que mencionaba la 3.8.1.
- Manual actualizado y créditos de LanguageTool y Eclipse Temurin incluidos.

## Instalación

Haz una copia de tus proyectos antes de actualizar. Cierra Tramíndigo y elige el archivo de tu sistema en Assets. Windows sin firma comercial y macOS sin notarización de Apple.

**Linux x86-64** · [Configura Flatpak y Flathub](https://flatpak.org/setup/). En la carpeta de descarga ejecuta

```sh
flatpak install --user --bundle ./Tramindigo-4.2.0-Linux-x86_64.flatpak
flatpak run com.tramindigo.Tramindigo
```

Si ya tienes el Flatpak instalado, añade `--reinstall` a la primera orden. Si vienes del DEB, guarda tus novelas como archivos .tramindigo en Documentos y ábrelas desde el Flatpak. Las bibliotecas son independientes.
