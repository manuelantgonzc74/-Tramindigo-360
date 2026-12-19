## Tramíndigo 4.6.0 · Taller de autor

Abre **Herramientas → Taller de autor** para explorar cinco herramientas de escritura y documentación.

- Importa bibliografía de Zotero mediante CSL JSON, inserta citas estáticas y exporta una lista de referencias.
- Explora hasta cinco generaciones en el árbol familiar y vincula personajes sin crear ciclos de ascendencia.
- Crea un guion por capítulo con vista previa y exportación Fountain y FDX. Se admite un subconjunto de estos formatos. Revisa el resultado antes de entregar.
- Revisa un borrador de voz dictado con tu sistema antes de insertarlo. La lectura requiere una voz local disponible. El dictado del sistema puede usar Internet.
- Comprueba si el archivo .tramindigo abierto cambió en disco. La transferencia entre dispositivos depende de tu proveedor de sincronización. Evita editar en paralelo.
- El asistente de Windows incorpora el logo y una nueva bienvenida. El manual incluye las cinco herramientas.

- **Inicio de Windows**. WebView2 carga el editor por partes. Si la ventana permanece negra, cierra la aplicación y abre Tramíndigo 4 (modo compatible) desde Inicio. Usa otro perfil de WebView2 sin aceleración gráfica y conserva la biblioteca.

## Instalación

Haz una copia de tus proyectos antes de actualizar. Cierra Tramíndigo y elige el archivo de tu sistema en Assets. Windows sin firma comercial y macOS sin notarización de Apple.

**Linux x86-64** · [Configura Flatpak y Flathub](https://flatpak.org/setup/). En la carpeta de descarga ejecuta

```sh
flatpak install --user --bundle ./Tramindigo-4.6.0-Linux-x86_64.flatpak
flatpak run com.tramindigo.Tramindigo
```

Si ya tienes el Flatpak instalado, añade `--reinstall` a la primera orden. Si vienes del DEB, guarda tus novelas como archivos .tramindigo en Documentos y ábrelas desde el Flatpak. Las bibliotecas son independientes.
