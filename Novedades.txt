## Tramíndigo 4.7.1 · Numeración de hojas en el manuscrito

En el manuscrito, abre **Vista → Numerar hojas del manuscrito**. Verás un número en el margen derecho de cada hoja y se destacará la que contiene el cursor. Para desactivar la opción, elige **Vista → Ocultar números de hoja**.

En **Ayuda → Buscar actualizaciones**, pulsa **Abrir descargas en GitHub** para consultar la última versión estable en tu navegador. Si no se abre, copia la dirección que aparece en el panel.

- La numeración continúa entre capítulos. Cada capítulo empieza en una hoja nueva. La opción se guarda en la novela.
- El editor ajusta las hojas según el espacio disponible, la tipografía y el interlineado. En sistemas con un motor web antiguo se mantienen las marcas en el margen con desplazamiento continuo.
- **Vista → Guía de páginas** sigue disponible como estimación por palabras. Puedes usar las dos opciones juntas o por separado.
- Los números de la vista quedan fuera del texto. Comprueba la paginación de impresión en **Archivo → Compilar libro impreso**. El EPUB sigue siendo adaptable.

Si vienes de la 4.6.0, también encontrarás el editor de eBooks, la exportación EPUB para Kindle, las notas al pie, las páginas de derechos y dedicatoria y las nuevas opciones de maquetación de [la versión 4.7.0](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/tag/v4.7.0).

## Instalación

Haz una copia de tus proyectos antes de actualizar. Cierra Tramíndigo y elige el archivo de tu sistema en Assets. Windows sin firma comercial y macOS sin notarización de Apple.

**Linux x86-64** · [Configura Flatpak y Flathub](https://flatpak.org/setup/). En la carpeta de descarga ejecuta

```sh
flatpak install --user --bundle ./Tramindigo-4.7.1-Linux-x86_64.flatpak
flatpak run com.tramindigo.Tramindigo
```

Si ya tienes el Flatpak instalado, añade `--reinstall` a la primera orden. Si vienes del DEB, guarda tus novelas como archivos .tramindigo en Documentos y ábrelas desde el Flatpak. Las bibliotecas son independientes.
