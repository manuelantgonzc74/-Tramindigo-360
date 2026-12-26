# Colaborar con Tramíndigo

Soy Manuel Antonio González Cabrera, escritor, fundador y director de Tramíndigo. Creé esta herramienta con la asistencia de ChatGPT y Codex. Busco personas que quieran aportar su propio criterio técnico, revisar lo que ya existe y ayudarme a depender cada vez menos de la IA. La colaboración es voluntaria.

[Lee mi carta](README.md#una-carta-del-creador-de-tramíndigo) · [Elige una tarea](HOJA-DE-RUTA.md) · [Consulta las incidencias](https://github.com/manuelantgonzc74/-Tramindigo-360/issues)

## Cómo empezar

- **Si programas en Go o JavaScript**, puedes empezar revisando un cambio pequeño, escribiendo una prueba o explicando una parte del código. Una revisión independiente también es una contribución.
- **Si escribes**, prueba un flujo que uses a diario con una novela ficticia. Cuenta qué intentabas hacer, dónde te detuviste y qué esperabas que sucediera.
- **Si trabajas en diseño, accesibilidad o traducción**, identifica la pantalla, el idioma, el sistema y, cuando proceda, el tamaño de la ventana. Propón una alternativa que podamos probar.

Busca primero si alguien ya está trabajando en el tema. Puedes [abrir una incidencia](https://github.com/manuelantgonzc74/-Tramindigo-360/issues/new) para presentarte, describir tu idea o proponer una revisión. Para cambios grandes conviene acordar el alcance antes de programar.

## Informar de un error

Indica la versión de Tramíndigo, el sistema operativo, los pasos para reproducir el problema, el resultado esperado y lo que observaste. Si afecta a un archivo, intenta reproducirlo con un proyecto de prueba.

**Protege tu privacidad.** Evita adjuntar manuscritos reales, bibliotecas personales, grabaciones, credenciales o capturas con datos privados. Si descubres un problema de seguridad, comunícalo en privado al responsable. Si GitHub ofrece la opción de informar de una vulnerabilidad en la pestaña Security, puedes usarla. Evita publicar detalles sensibles en incidencias o solicitudes de cambios.

## Enviar una mejora

1. Crea una copia del repositorio en tu cuenta con **Fork**. Desde tu copia actualizada de `main`, crea una rama para la tarea.
2. Limita cada solicitud de cambios a una mejora o corrección. Si corriges un fallo, incluye una prueba que lo reproduzca cuando sea posible.
3. Revisa los archivos modificados antes de confirmar los cambios. Algunas pruebas generan capturas. Excluye las imágenes accidentales y los datos de tu equipo.
4. Abre una solicitud de cambios (*pull request*) hacia `main`. Explica el problema, tu solución, las pruebas realizadas y cualquier limitación. Indica si afecta a archivos de versiones anteriores.
5. Si utilizaste IA, explica en qué te ayudó y cómo comprobaste el resultado. Revisa y comprende el código que propones. Para guardado, recuperación o migración de proyectos, agradecemos especialmente una segunda revisión humana.

## Preparar el entorno y probar

Desde la raíz de tu copia, con Node.js 24 y la versión de Go indicada en [go.mod](go.mod), prepara el editor y ejecuta las comprobaciones básicas.

```sh
npm ci
npm run build
go test -buildvcs=false ./...
npm test
```

Instala Chromium con `npx playwright install chromium` o define la variable de entorno `CHROMIUM` con la ruta del ejecutable. Para comprobar el editor, ejecuta lo siguiente.

```sh
node testR5.mjs
node test36.mjs
node testStability532.mjs
```

Si cambias la interfaz, prueba también el modo oscuro, la navegación por teclado y una ventana estrecha. Consulta la [guía de pruebas](PRUEBAS-5.md) y el [flujo de compilación](.github/workflows/tramindigo.yml) para las pruebas de cada plataforma. Indica qué sistemas pudiste comprobar.

Para regenerar el suplemento del manual 5.3.2, instala PyMuPDF y ejecuta `python manual53.py` desde la raíz con el PDF base 5.2.0. El generador de `manual/` es histórico. Si cambias la versión o la licencia, comprueba el instalador, los textos de Ayuda, los nombres de archivo y el flujo de publicación.

## Licencias, reconocimiento y convivencia

Aporta únicamente material que tengas derecho a compartir bajo [GPL-3.0-only](LICENSE). Identifica la procedencia y licencia de los recursos externos, conserva los [avisos de terceros](Licencias.txt) y comprueba la compatibilidad de las dependencias. Si tienes dudas sobre un recurso, consúltalas antes de incorporarlo.

Puedes indicar cómo prefieres que se reconozca tu contribución, con tu nombre o seudónimo. En las revisiones, explica tus motivos y trata con respeto a quienes tengan otra experiencia o nivel técnico.
