## Tramíndigo 4.7.2 · Sangrías para el copyright y la dedicatoria

Puedes dar un formato distinto a cada página sin cambiar las sangrías de los capítulos.

1. Abre **Archivo → Compilar libro impreso** o **Archivo → Editar eBook · Kindle**. Despliega **Copyright y dedicatoria**.
2. Ajusta la izquierda, la primera línea y la derecha de cada texto. Las medidas van de 0 a 3 cm. Al elegir un campo, revisa la página correspondiente en la vista previa.
3. Usa **Restablecer** para poner a cero únicamente las tres sangrías de esa sección.

Los ajustes se guardan con tu novela. También puedes modificarlos en **Herramientas → Edición del libro** y pulsar **Guardar edición**.

El PDF y el DOCX conservan las medidas en centímetros. El EPUB aplica sangrías proporcionales al ancho de lectura. Si queda poco espacio para imprimir, reduce las sangrías o los márgenes. Los proyectos anteriores empiezan con los valores en cero.

## Instalación

Haz una copia de tus proyectos antes de actualizar. Cierra Tramíndigo y elige el archivo de tu sistema en Assets. Windows sin firma comercial y macOS sin notarización de Apple.

**Linux x86-64** · [Configura Flatpak y Flathub](https://flatpak.org/setup/). En la carpeta de descarga ejecuta

```sh
flatpak install --user --bundle ./Tramindigo-4.7.2-Linux-x86_64.flatpak
flatpak run com.tramindigo.Tramindigo
```

Si ya tienes el Flatpak instalado, añade `--reinstall` a la primera orden. Si vienes del DEB, guarda tus novelas como archivos .tramindigo en Documentos y ábrelas desde el Flatpak. Las bibliotecas son independientes.
