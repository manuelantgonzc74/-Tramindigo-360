## Tramíndigo 5.0.1 · Comprobador de actualizaciones

La 5.0.0 permitía comprobar la versión manualmente, pero el aviso automático de escritorio no se iniciaba. La 5.0.1 consulta la última versión estable publicada en este repositorio y comprueba que haya un paquete disponible para tu sistema y arquitectura.

- **Ayuda → Buscar actualizaciones → Comprobar ahora** sigue disponible aunque desactives la consulta automática.
- El comprobador automático está activado por defecto, salvo que tu perfil ya lo tuviera desactivado. Consulta GitHub unos segundos después de abrir la aplicación y cada 24 horas mientras siga abierta. Puedes desmarcar la casilla en cualquier momento.
- Si hay una versión más reciente, elige **Ver actualización** o **Más tarde**. El aviso espera a que salgas del modo concentración o cierres el diálogo activo.
- El ajuste se guarda en el equipo, por separado de los archivos de las novelas. GitHub recibe los datos habituales de conexión, incluida la IP. La consulta no transmite el manuscrito, descarga instaladores ni ejecuta programas.
- Si la consulta falla, la comprobación manual permite reintentarla. La escritura y el guardado siguen disponibles sin conexión.

**Para pasar a la 5.0.1**, abre **Ayuda → Buscar actualizaciones → Abrir descargas en GitHub** y elige tu archivo en **Assets**. En la 5.0.0 también puedes pulsar **Comprobar ahora**. Si usas la 4.7.2, sigue el enlace aunque indique que ya estás al día. Las versiones 4.x solo reconocen la serie 4.

El manual incluido en los paquetes estrena portada ilustrada y reúne 120 temas en 12 secciones. En la página 2 encontrarás una guía para tu primera sesión y en la 127 una lista de comprobación antes de entregar el libro. Consulta las páginas 122 y 123 para configurar los avisos y descargar actualizaciones.

[Manual ilustrado](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v5.0.1/Manual-Tramindigo-5.0.1.pdf) · [Novedades de la serie 5](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/tag/v5.0.0)

## Instalación

Haz una copia de tus proyectos antes de actualizar. Cierra Tramíndigo y elige el archivo de tu sistema en Assets. Windows sin firma comercial y macOS sin notarización de Apple.

**Linux x86-64** · [Configura Flatpak y Flathub](https://flatpak.org/setup/). En la carpeta de descarga ejecuta

```sh
flatpak install --user --bundle ./Tramindigo-5.0.1-Linux-x86_64.flatpak
flatpak run com.tramindigo.Tramindigo
```

Si ya tienes el Flatpak instalado, añade `--reinstall` a la primera orden. Si vienes del DEB, guarda tus novelas como archivos .tramindigo en Documentos y ábrelas desde el Flatpak. Las bibliotecas son independientes.
