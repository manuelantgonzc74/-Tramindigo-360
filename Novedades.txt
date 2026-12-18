## Tramíndigo 4.5.0 · Mesa de trabajo y archivo del mundo

- Pantalla de inicio animada con el logo mientras se abre la biblioteca. Respeta el movimiento reducido del sistema.
- **Herramientas → Mesa de trabajo**. Consulta el esquema, combina filtros y guarda búsquedas por novela. Asigna a cada capítulo una colección, un punto de vista, un tipo de escena, lugares, personajes y palabras clave.
- **Archivo del mundo**. Crea fichas de culturas, facciones, sistemas de magia, religiones, tecnologías, idiomas y objetos. Localiza capítulos que contengan los términos del nombre.
- Exporta todos los resultados en orden de manuscrito como ODT, LaTeX, Fountain o FDX básico. Son copias de títulos y texto sin imágenes ni formato enriquecido. FDX no interpreta automáticamente los diálogos. Revisa la copia en el programa de destino.
- El manual actualizado incluye las nuevas herramientas. Los datos siguen en tu equipo. Guarda una copia antes de actualizar y evita editar proyectos nuevos con versiones anteriores.
## Instalación

Haz una copia de tus proyectos antes de actualizar. Cierra Tramíndigo y elige el archivo de tu sistema en Assets. Windows sin firma comercial y macOS sin notarización de Apple.

**Linux x86-64** · [Configura Flatpak y Flathub](https://flatpak.org/setup/). En la carpeta de descarga ejecuta

```sh
flatpak install --user --bundle ./Tramindigo-4.5.0-Linux-x86_64.flatpak
flatpak run com.tramindigo.Tramindigo
```

Si ya tienes el Flatpak instalado, añade `--reinstall` a la primera orden. Si vienes del DEB, guarda tus novelas como archivos .tramindigo en Documentos y ábrelas desde el Flatpak. Las bibliotecas son independientes.
