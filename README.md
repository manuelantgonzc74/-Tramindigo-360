<div align="center">
  <img src="icono.png" alt="" width="92">
  <h1>Tramíndigo</h1>
  <p>Planifica, escribe y revisa tu novela sin conexión. Tus proyectos se guardan en tu equipo.</p>
  <p><strong>Versión estable 5.3.2</strong> · Windows · macOS · Linux con Flatpak</p>
  <p><a href="https://github.com/manuelantgonzc74/-Tramindigo-360/releases/latest"><strong>Descargar gratis</strong></a> · <a href="https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v5.3.2/Manual-Tramindigo-5.3.2.pdf">Manual en PDF</a> · <a href="https://tramindigo.com/">Sitio oficial</a></p>
</div>

Tramíndigo es una aplicación de escritorio gratuita y de código abierto para escribir novelas. Organiza capítulos, personajes y lugares en un mismo proyecto, compara borradores y prepara tu libro para impresión o lectura digital. Puedes trabajar sin crear una cuenta ni pagar una suscripción.

> **Busco programadores que quieran sumarse a Tramíndigo.** Soy escritor y he desarrollado esta herramienta con ayuda de ChatGPT y Codex. Quiero depender cada vez menos de la IA y contar con personas que revisen el código y me ayuden a mantenerlo.
>
> [Lee mi carta](#una-carta-del-creador-de-tramíndigo) · [Cómo colaborar](CONTRIBUTING.md) · [Elige una primera tarea](HOJA-DE-RUTA.md)

![Editor de Tramíndigo 5.3.0 en modo oscuro con el capítulo La isla invisible y el índice de la novela](docs/imagenes/5.3.0/manuscrito.jpg)

[Instalación](#instalación) · [Primeros pasos](#primeros-pasos) · [Código fuente y pruebas](#código-fuente-y-pruebas) · [Comunidad](#proyecto-y-comunidad)

## Tramíndigo 5.3.2 · Estabilidad al escribir y guardar manuscritos

- El autoguardado respeta el intervalo elegido si sigues escribiendo mientras se guarda el archivo.
- Al escribir en un capítulo largo, el contador reutiliza el recuento de los fragmentos que no han cambiado.
- Si abres otro archivo desde el sistema durante la edición en paralelo o continua, Tramíndigo espera a que cierres esa vista y guarda lo pendiente antes de cambiar de novela.
- Guardar como conserva el tema que acabas de elegir. Los ajustes del editor permanecen en el equipo.
- Buscar en el Taller del escritor incluye las sinopsis de la pizarra y los datos de las fichas de personajes.
- La opción Palabras completas respeta las palabras partidas por un cambio de formato. Los selectores de la vista en paralelo muestran la numeración personalizada.

Las pruebas con el editor y el núcleo local incluyen el guardado y la reapertura de proyectos sintéticos de 100.000, 250.000 y 500.000 palabras con hojas numeradas. Los tiempos dependen del equipo y de la estructura de cada novela.

## 5.3.1 · Desplazamiento en modo concentración

En Windows, pulsa **F8** con el manuscrito abierto y gira la rueda sobre la página. Esta actualización cambia cómo se desplaza el texto para evitar que el puntero quede inmóvil. Pulsa **Esc** para volver al editor. Si el problema se repite, prueba el acceso de Windows **Tramíndigo 5 (modo compatible)** y dinos qué sucede en cada modo.

## Taller del escritor · 5.3.0

Abre **Herramientas → Taller del escritor**. Si quieres saber dónde repites una palabra, entra en **Diagnóstico**, pulsa uno de los términos frecuentes y elige un capítulo entre los resultados. También puedes abrir **Buscar** con **Ctrl+K** en Windows y Linux o **Cmd+K** en macOS para consultar el manuscrito, los personajes, los lugares y las notas.

| Diagnóstico | Glosario | Hábitos |
| --- | --- | --- |
| [![Recuento de palabras, diálogo estimado y términos frecuentes](docs/imagenes/5.3.0/diagnostico.jpg)](docs/imagenes/5.3.0/diagnostico.jpg) | [![Glosario de la novela con los términos Isla de Nácar y Guardaluz](docs/imagenes/5.3.0/glosario.jpg)](docs/imagenes/5.3.0/glosario.jpg) | [![Calendario de ocho semanas, mejor racha y días estimados hasta la meta](docs/imagenes/5.3.0/habitos.jpg)](docs/imagenes/5.3.0/habitos.jpg) |
| Compara la extensión de los capítulos y consulta las estimaciones de diálogo y tiempo de lectura. | Define palabras de tu mundo ficticio. El corrector local reconoce los términos de cada novela. | Consulta los últimos 56 días y estima cuánto tardarás en llegar a tu meta al ritmo actual. |

*Pulsa las imágenes para ampliarlas. Las capturas muestran una novela ficticia y datos de actividad de ejemplo.*

- **Continuidad** compara los hechos que registraste para cada personaje. Si en una misma fecha anotaste dos lugares distintos o dos valores para el mismo atributo, abre los capítulos relacionados y decide si hay una contradicción.
- **Historial** permite guardar y comparar borradores de un capítulo. Al recuperar uno, Tramíndigo conserva el texto actual como otro borrador.
- **Revisión** reúne comentarios y propuestas pendientes. Para sugerir una sustitución, selecciona en el editor un fragmento que aparezca una sola vez y tenga un formato uniforme. Abre **Revisión → Proponer cambio**.
- **Diario de ruta** está en **Novela → Reinos de fantasía**. Abre un mapa y despliega el diario de una capa para anotar acontecimientos y elegir un capítulo de referencia. Si cambias su título, actualiza la referencia manualmente.

[Notas de la versión](Notas532.md) · [Descargas y sumas de verificación](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/tag/v5.3.2)

## Primeros pasos

1. Crea una novela o abre un archivo `.tramindigo` desde **Archivo**.
2. En **Manuscrito**, elige un capítulo y empieza a escribir. Si prefieres planificar antes, usa la pizarra para ordenar las sinopsis.
3. Guarda una copia de tu proyecto antes de hacer cambios importantes. Para rescatar trabajo anterior, consulta la [guía de recuperación](docRecovery5.md).

El [manual de usuario de 132 páginas](Manual-Tramindigo-5.3.2.pdf) comienza con el Taller del escritor. Después encontrarás las herramientas de escenas y revisión, seguidas de la guía ilustrada con su índice.

### Cómo abrir varios capítulos en la barra superior

En **Vista → Pestañas y favoritos**, pulsa **Mostrar pestañas**. Aparecerá el capítulo actual sobre el editor. Pulsa **＋ Abrir** y elige otro capítulo. Para volver al anterior, haz clic en su título. La **×** cierra la pestaña y conserva el capítulo.

Puedes abrir también personajes, lugares y notas. Marca una ficha con **☆** y activa **Solo favoritos** para encontrarla enseguida.

## Retoma la escritura donde la dejaste

Pulsa **Continuar** para volver al último archivo abierto. Si desactivaste la pantalla de bienvenida, Tramíndigo intentará abrirlo al iniciar. El tema, la paleta y los patrones se guardan en cada equipo.

¿Ves una página en blanco después de actualizar desde la 4.0.1? El borrador de la biblioteca local y el archivo externo son independientes. Elige **Reabrir último archivo** o **Archivo → Abrir** y selecciona tu novela `.tramindigo`. Si la versión anterior olvidó tus preferencias, aplícalas una vez en **Vista**.

## Instalación

Abre [la última versión estable en GitHub](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/latest) y busca **Assets**. Los archivos «Source code» son para quienes quieran compilar el programa.

| Equipo | Archivo que debes elegir | Instalación |
| --- | --- | --- |
| Windows x64 | `Tramindigo-5.3.2-Windows.zip` | Extrae el ZIP y abre el instalador. Requiere Microsoft Edge WebView2 Runtime. |
| Mac con Apple Silicon | `Tramindigo-5.3.2-macOS-arm64.zip` | Descomprime y arrastra la app a Aplicaciones. |
| Mac con Intel | `Tramindigo-5.3.2-macOS-x64.zip` | Descomprime y arrastra la app a Aplicaciones. |
| Linux x86-64 | `Tramindigo-5.3.2-Linux-x86_64.flatpak` | Abre el paquete con un instalador compatible o usa la terminal. |

Antes de actualizar, cierra la aplicación y haz una copia de tus novelas y de la biblioteca. Windows no cuenta con firma comercial y macOS utiliza firma ad hoc sin notarización de Apple. Comprueba el origen de la descarga y las [sumas SHA-256 de la 5.3.2](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v5.3.2/SHA256SUMS.txt).

### Linux con Flatpak

El paquete declara una clasificación OARS 1.1 para todos los públicos. La ventana se adapta al espacio disponible a partir de 600 píxeles en el lado corto. Recomendamos 1024 × 600 píxeles o más.

[Configura Flatpak y Flathub para tu distribución](https://flatpak.org/setup/). Tramíndigo se descarga desde GitHub. La primera instalación puede necesitar Internet para obtener componentes de ejecución.

Desde la carpeta de descarga de la 5.3.2, ejecuta

```sh
flatpak install --user --bundle ./Tramindigo-5.3.2-Linux-x86_64.flatpak
flatpak run com.tramindigo.Tramindigo
```

La revisión de Linux incluye metadatos **AppStream** con la licencia GPL-3.0-only, utiliza **Wayland** cuando está disponible y conserva **X11** como alternativa.

<details>
<summary>Ya tenía el Flatpak 4.0.2 o el antiguo DEB</summary>

**Flatpak anterior.** Descarga otra vez el archivo, cierra Tramíndigo y ejecuta desde la carpeta de descarga

```sh
flatpak install --user --reinstall --bundle ./Tramindigo-5.3.2-Linux-x86_64.flatpak
```

**Paquete DEB.** Las dos instalaciones tienen bibliotecas independientes. Desde la anterior, guarda una copia de cada novela en Documentos con la extensión `.tramindigo`. Cierra la aplicación y abre las copias en Flatpak desde **Archivo → Abrir**. Conserva tus datos anteriores hasta verificar los capítulos, las notas y los audios.

</details>

## De la primera idea al libro

| Organiza la historia | Escribe en el orden que prefieras |
| --- | --- |
| ![Pizarra con seis capítulos y sus sinopsis](docs/imagenes/4.0.3/pizarra.png) | ![Creación del capítulo 10 en la carpeta Segunda parte](docs/imagenes/4.0.3/capitulo.png) |
| Lee las sinopsis en la pizarra para detectar saltos en la trama. Completa la planificación con mapas mentales, fichas de personajes y lugares. | ¿Ya sabes qué sucede en el capítulo 10? Asígnale su número y su carpeta sin crear capítulos vacíos. Puedes cambiar el orden más tarde. |

| Personaliza el manuscrito | Revisa dos capítulos a la vez |
| --- | --- |
| ![Manuscrito en tema claro con patrones de caligrafía y controles de formato](docs/imagenes/4.0.3/manuscrito.png) | ![La señal y El mapa de sal abiertos en paralelo](docs/imagenes/4.0.3/paralelo.png) |
| Ajusta la tipografía y las sangrías, define una meta diaria o activa el modo concentración con sonidos ambientales. | Compara el final de una escena con el inicio de la siguiente. Edita ambos textos sin cambiar de ventana. |

Estas últimas capturas muestran la interfaz de la versión 4.0.3 con *La última luz*, una novela ficticia creada para esta demostración. Pulsa cada imagen para ampliarla.

- **Investigación**. Guarda notas, imágenes y grabaciones de voz junto al manuscrito.
- **Revisión**. Consulta sugerencias de ortografía, gramática y estilo. También puedes conectar un modelo de IA local.
- **Publicación**. Previsualiza el libro impreso y exporta a PDF, DOCX o EPUB.

## Versiones anteriores

<details>
<summary>Ver las novedades y capturas de la 5.0.0 a la 5.2.0</summary>

## Tramíndigo 5.2.0 · Escenas y revisión local

- **Novela → Matriz de tramas → Documento de escena.** Escribe un borrador independiente o vincula párrafos completos. Publicar en manuscrito inserta o actualiza el texto y permite trasladarlo a otro capítulo. Arrastrar la tarjeta solo mueve el plan.
- **Herramientas → Estudio de escritura.** Calcula el ritmo con días de descanso, revisa cuatro semanas de hábitos, propón cambios, acepta o rechaza sustituciones y compara dos borradores.
- Exporta una copia TXT para lectores beta y registra respuestas manualmente. La constancia local identifica el texto del capítulo con SHA-256 y datos declarados. Carece de certificación externa.
- En Reparto, asigna perfiles de voz locales y usa líneas como «Alba: Hola». En Academia encontrarás seis ejercicios con espacio para practicar.

## Tramíndigo 5.1.0 · Personajes e IA local

En **Personajes**, crea o edita una ficha. Elige un estilo y pulsa **Sugerir nombres**. Selecciona una propuesta para editarla o escribe tu propio nombre. Las combinaciones se generan en el dispositivo sin conexión ni modelos de IA.

Añade una imagen de referencia, el pasado y la descripción física. Despliega la ficha para trabajar las motivaciones, relaciones, objetivos y evolución. Solo se conserva una copia reducida de la imagen al guardar. Al cerrar sin guardar se descartan los cambios.

**Ollama** ahora reúne respuestas fragmentadas, solicita respuestas directas a modelos compatibles y distingue el agotamiento del límite de generación de otros errores. Detecta los modelos de nuevo tras cambiar el servidor y usa un modelo de chat instalado en el equipo.

## Tramíndigo 5.0.2 · Lectura en voz alta, mapas recuperables y accesos personalizables

**Vista → Modo lectura** abre un espacio de lectura con controles de tamaño de letra y selector de capítulos. Con **Herramientas → Leer en voz alta** escucha la selección o el capítulo. Puedes elegir una frase, pausar, reanudar y cambiar la velocidad. Las 12 voces sintéticas incluidas funcionan sin conexión en español, inglés, portugués, francés, alemán, italiano, catalán, neerlandés y polaco. También puedes elegir las voces locales que ofrezca el equipo.

En **Novela → Mapa mental**, selecciona **Mapa… → Enviar a la papelera**. Usa **Papelera → Recuperar** para rescatar las ideas, conexiones y trazos. La recuperación y el borrado de los mapas de saga afectan a todos sus libros.

| Escucha el fragmento resaltado | Recupera mapas de la novela o la saga |
| --- | --- |
| ![Lectura en voz alta con una voz de español latinoamericano](docs/imagenes/5.0.2/lectura.png) | ![Papelera con dos mapas locales y uno de la saga](docs/imagenes/5.0.2/papelera.png) |

Al escribir un párrafo que continúa en la hoja siguiente, el cursor permanece visible. Puedes desplazarte a mano y seguir escribiendo con la numeración activa. El modo máquina de escribir conserva el centrado de la línea. Activa o desactiva la numeración en **Vista → Numerar hojas del manuscrito** o **Vista → Ocultar números de hoja**.

En **Vista → Personalizar accesos** elige qué herramientas se ven en la barra izquierda y en cada pestaña de la cinta. Busca por nombre, marca o desmarca cada opción, ordénala con las flechas y pulsa **Guardar**. **Restablecer esta barra** recupera los accesos iniciales de la barra elegida. Si la cinta está oculta, ve a **Vista → Mostrar cinta de opciones**.

| Elige los accesos | Escribe con tus herramientas a mano |
| --- | --- |
| ![Búsqueda de mapa mental en Personalizar accesos](docs/imagenes/5.0.2/accesos.png) | ![Manuscrito numerado con accesos a Mapa mental y Compilar libro impreso](docs/imagenes/5.0.2/barras.png) |

[Prueba de escritura](testSheets.mjs) · [Prueba de accesos](testAccess502.mjs) · [Lectura](testReader502.mjs) · [Voces](testSpeech502.mjs) · [Papelera de mapas](testMapBin502.mjs)

## Tramíndigo 5.0.1 · Avisos de actualización

En **Ayuda → Buscar actualizaciones** puedes pulsar **Comprobar ahora** o dejar que Tramíndigo consulte GitHub al abrir y cada 24 horas mientras siga en uso. La aplicación comprueba que la versión estable tenga un paquete para tu equipo. El aviso ofrece **Ver actualización** y **Más tarde**.

| Tema claro | Tema oscuro |
| --- | --- |
| ![Buscar actualizaciones en el tema claro](docs/imagenes/5.0.1/actualizaciones-claro.png) | ![Comprobación de versión en el tema oscuro](docs/imagenes/5.0.1/actualizaciones-oscuro.png) |

La consulta automática está activa por defecto, respeta la desactivación anterior y se puede quitar en ese panel. La preferencia es local. GitHub recibe tu dirección IP. El manuscrito permanece en tu equipo. La descarga y la instalación requieren tu intervención.

**Si tienes la 5.0.0**, pulsa **Comprobar ahora → Abrir descargas en GitHub**. Desde la 4.7.2, usa directamente **Abrir descargas en GitHub**. Conserva una copia externa y cierra la aplicación antes de instalar.

[Notas de la 5.0.1](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/tag/v5.0.1) · [Consulta de GitHub](stable501.go) · [Interfaz](desktop501.js) · [Pruebas](test501.mjs)

## Novedades de Tramíndigo 5.0.0

**¿En qué capítulo descubre tu protagonista el secreto?** En **Novela → Continuidad de la saga**, anota quién sabe qué, dónde queda cada objeto y qué pistas siguen abiertas. Al reordenar los capítulos, revisa los avisos que surgen de tus anotaciones. En la **Matriz de tramas**, mueve las escenas y consulta el reparto de narradores.

| Sigue las pistas de una saga | Cruza las tramas de cada capítulo |
| --- | --- |
| ![Avisos de continuidad a partir de hechos registrados](docs/imagenes/5.0.0/continuidad-de-la-saga.png) | ![Matriz de escenas por trama y capítulo](docs/imagenes/5.0.0/matriz-de-tramas.png) |

- **Escritura.** Organiza subcarpetas y cambia el estado de varios capítulos a la vez. Con **Vista → Pestañas y favoritos** deja a mano capítulos, personajes, lugares y notas. En [paralelo](docs/imagenes/5.0.0/paralelo.png) puedes apilar los editores o ajustar el ancho de cada columna.
- **[Investigación](docResearch5.md).** Guarda fuentes, citas y apuntes vinculados a capítulos. Importa TXT y Markdown como texto. Consulta audio o vídeo compatible durante la sesión.
- **[Revisión literaria](docLiterary5.md).** Busca repeticiones, muletillas, posibles cambios de tiempo verbal y problemas de diálogo en español. Salta del informe al fragmento. Tú decides qué cambiar.
- **[Mundos y familias](docWorld5.md).** Dibuja capas sobre un mapa, estima distancias, configura un calendario y documenta sistemas de magia. Exporta una rama del árbol familiar.
- **[Mapas mentales](docMap5.md).** Selecciona varias ideas, pliega grupos, dibuja, enlaza escenas y comparte mapas con los otros tomos de la saga.

| Rutas y fronteras de un reino | Ideas conectadas en el mapa mental |
| --- | --- |
| ![Atlas con rutas sobre una geografía ficticia](docs/imagenes/5.0.0/atlas-de-reinos.png) | ![Tarjetas y minimapa de El faro de sal](docs/imagenes/5.0.0/mapa-mental-el-faro-de-sal.png) |

### Prepara el interior del libro

En **Archivo → Compilar libro impreso**, prueba diez plantillas y ajusta los capítulos por separado. Revisa la separación silábica en español, las líneas viudas y huérfanas y la guía de corte. En **Archivo → Verificar EPUB y calcular lomo**, comprueba la estructura básica de un EPUB 3 y estima el ancho del lomo. Verifica el resultado con EPUBCheck, el lector de destino y la imprenta.

| [Composición y sangrado](docPrint5.md) | [EPUB y lomo](docEditorial5.md) |
| --- | --- |
| ![Vista previa del interior de un libro](docs/imagenes/5.0.0/imprenta-composicion.png) | ![Informe local de EPUB y cálculo de lomo](docs/imagenes/5.0.0/epub-y-lomo.png) |

### Pasar de la 4 a la 5

Guarda primero una copia externa de tus novelas y de tu biblioteca. En la 4.7.2 usa **Ayuda → Buscar actualizaciones → Abrir descargas en GitHub** aunque indique que estás al día. El comprobador anterior solo reconoce la serie 4. La nueva versión conserva el perfil local. En macOS el paquete mantiene el nombre interno `Tramindigo4.app` por compatibilidad.

En **Archivo → [Recuperar versión anterior](docRecovery5.md)** puedes revisar las copias disponibles y guardar un libro aparte o añadir el texto de un capítulo al final del manuscrito. Para conservar adjuntos y notas al pie, recupera la copia completa. Mantén también un respaldo externo.

[Notas de publicación](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/tag/v5.0.0) · [Manual en PDF](Manual-Tramindigo-5.0.0.pdf) · [Continuidad y tramas](docContinuity5.md) · [19 capturas de ejemplo](docs/imagenes/5.0.0) · [Pruebas de la versión](PRUEBAS-5.md)

</details>

<details>
<summary>Ver las novedades y capturas de la serie 4</summary>

## Novedades de Tramíndigo 4.7.2

**Da un formato distinto a los créditos y a la dedicatoria.** En **Archivo → Compilar libro impreso** o **Archivo → Editar eBook · Kindle**, despliega **Copyright y dedicatoria**. Cada texto dispone de tres ajustes independientes de 0 a 3 cm. Al seleccionar un campo, la vista previa muestra la página correspondiente si ya tiene texto.

| Copyright en el libro impreso | Dedicatoria en la vista móvil del eBook |
| --- | --- |
| ![Sangrías de la página de créditos](docs/imagenes/4.7.2/copyright.png) | ![Dedicatoria adaptada al ancho de la pantalla](docs/imagenes/4.7.2/ebook-sangria.png) |

- **Izquierda** y **Derecha** ajustan el bloque de texto. **1.ª línea** añade una sangría al inicio de cada párrafo.
- **[Restablecer](docs/imagenes/4.7.2/dedicatoria.png)** vuelve a cero las tres medidas de una sección sin borrar el texto ni cambiar la otra. El manuscrito mantiene sus propias sangrías.
- Puedes guardar los ajustes también en **Herramientas → [Edición del libro](docs/imagenes/4.7.2/edicion-libro.png)**. PDF y DOCX conservan las medidas físicas. EPUB adapta las proporciones al ancho de lectura.

[Manual 4.7.2](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v4.7.2/Manual-Tramindigo-4.7.2.pdf) · [Capturas de la versión](docs/imagenes/4.7.2) · [Pruebas de exportación](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v4.7.2/test472.mjs)

### La aplicación en los tres sistemas

| Windows | macOS | Linux · Ubuntu |
| --- | --- | --- |
| ![Editor en Windows](docs/imagenes/4.7.2/Windows-Claro.png) | ![Editor en macOS](docs/imagenes/4.7.2/macOS-Claro.png) | ![Editor en Ubuntu](docs/imagenes/4.7.2/Ubuntu-Claro.png) |
| [Tema oscuro en Windows](docs/imagenes/4.7.2/Windows-Oscuro.png) | [Tema oscuro en macOS](docs/imagenes/4.7.2/macOS-Oscuro.png) | [Tema oscuro en Ubuntu](docs/imagenes/4.7.2/Ubuntu-Oscuro.png) |

Capturas de la versión 4.7.2 con la novela ficticia *Las islas del Alba*. Pulsa una imagen para ampliarla.

## Novedades de Tramíndigo 4.7.1

Abre un capítulo y elige **Vista → Numerar hojas del manuscrito**. El margen derecho muestra el número de cada hoja y resalta la que contiene el cursor. La numeración continúa entre capítulos. Para desactivarla elige **Vista → Ocultar números de hoja**. Cada novela recuerda tu elección.

![Dos hojas del manuscrito con sus números y la segunda hoja resaltada](docs/imagenes/4.7.1/salto.png)

La [numeración visible](docs/imagenes/4.7.1/hojas.png) cambia al ajustar el ancho o la tipografía. La guía por palabras de la barra inferior sigue siendo opcional. Para conocer la paginación impresa, revisa el PDF.

En **Ayuda → Buscar actualizaciones** pulsa [Abrir descargas en GitHub](docs/imagenes/4.7.1/descargas.png) para abrir la publicación estable más reciente en tu navegador.

[Manual 4.7.1](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v4.7.1/Manual-Tramindigo-4.7.1.pdf) · [Pruebas de numeración y actualizaciones](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v4.7.1/test471.mjs)

## Novedades de Tramíndigo 4.7.0

En **Vista → [Guía de páginas](docs/imagenes/4.7.0/guia.png)** puedes estimar la extensión del capítulo y la novela. Activa la guía, indica cuántas palabras caben en una página y ocúltala cuando quieras. El PDF tiene su propia paginación.

| Interior impreso | eBook adaptable |
| --- | --- |
| ![Párrafos alineados y nota al pie en el PDF](docs/imagenes/4.7.0/impreso.png) | ![Edición y vista previa de un EPUB](docs/imagenes/4.7.0/ebook.png) |

- **Archivo → Compilar libro impreso** conserva la alineación y justificación de cada párrafo. Elige entre [formatos de impresión](docs/imagenes/4.7.0/formatos.png), seis nuevas fuentes incluidas, interlineados, encabezados alternos y adornos. Guarda el diseño por novela.
- **Archivo → Editar eBook · Kindle** permite preparar una [variante en texto plano](docs/imagenes/4.7.0/edicion.png) por capítulo sin modificar el manuscrito. Exporta un EPUB y revísalo en Kindle Previewer antes de enviarlo a KDP.
- Los dos editores comparten [copyright y dedicatoria](docs/imagenes/4.7.0/preliminares.png). En **Novela → [Notas al pie](docs/imagenes/4.7.0/notas.png)** inserta llamadas que se imprimen en su página y enlazan a la nota en EPUB.

Consulta el [manual ilustrado](https://github.com/manuelantgonzc74/-Tramindigo-360/releases/download/v4.7.0/Manual-Tramindigo-4.7.0.pdf) y las [pruebas del editor](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v4.7.0/test47.mjs).

## Novedades de Tramíndigo 4.6.0

En **Herramientas → Taller de autor** puedes explorar el parentesco entre personajes, escribir un guion independiente para cada capítulo y organizar referencias. El [instalador de Windows](docs/imagenes/4.6.0/instalador46.png) estrena una bienvenida con el logo de la aplicación.

**Si la ventana queda negra en Windows**, cierra Tramíndigo y busca **Tramíndigo 5 (modo compatible)** o, en la edición anterior, **Tramíndigo 5 (modo compatible)** en Inicio. Usa otro perfil de WebView2 sin aceleración gráfica y conserva la misma biblioteca. La versión 4.6.0 carga el editor por partes en Windows.

| Árbol familiar | Guion |
| --- | --- |
| ![Familia de Alba](docs/imagenes/4.6.0/arbol.png) | ![Escena con diálogo y vista previa](docs/imagenes/4.6.0/guion.png) |

- [Fuentes y Zotero](docs/imagenes/4.6.0/zotero.png). Importa una selección de tu biblioteca en CSL JSON, busca fuentes, inserta citas estáticas y exporta la bibliografía en TXT.
- **Guion**. Previsualiza escenas, acciones, personajes, acotaciones, diálogos y transiciones. Exporta un subconjunto de Fountain y FDX. Comprueba el resultado en el programa de destino.
- [Voz](docs/imagenes/4.6.0/voz.png). Revisa el borrador dictado mediante tu sistema y escucha el texto con voces locales disponibles. El dictado puede requerir Internet.
- [Carpeta sincronizada](docs/imagenes/4.6.0/carpeta.png). Comprueba cambios en el archivo local. El proveedor que elijas gestiona la transferencia. Espera la sincronización antes de cambiar de equipo y evita editar simultáneamente.

[Pruebas de estas herramientas](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v4.6.0/test46.mjs)

## Novedades de Tramíndigo 4.5.0

En **Herramientas → Mesa de trabajo**, filtra capítulos por texto, estado, etiqueta, carpeta o datos narrativos. Guarda búsquedas para volver a ellas. Desde **Ficha** puedes indicar punto de vista, tipo de escena, lugar, personajes, palabras clave y colección para cada capítulo.

| Esquema del manuscrito | Archivo del mundo |
| --- | --- |
| ![Filtro y recuento de capítulos](docs/imagenes/4.5.0/esquema.png) | ![Ficha de una facción](docs/imagenes/4.5.0/mundo.png) |

El **Archivo del mundo** reúne culturas, facciones, sistemas de magia, religiones, tecnologías, idiomas y objetos. Busca las palabras del nombre en tu novela con **Ver menciones**.

**Exportar los resultados** genera copias de títulos y texto plano en ODT, LaTeX, Fountain o FDX básico. No conserva imágenes ni estilos enriquecidos. Revisa los guiones en el programa de destino. La pantalla de inicio animada respeta el movimiento reducido.

[Inicio](docs/imagenes/4.5.0/inicio.png) · [Ficha de capítulo](docs/imagenes/4.5.0/ficha.png) · [Exportar una selección](docs/imagenes/4.5.0/exportar.png) · [Código de las pruebas](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v4.6.0/test45.mjs)

## Novedades de Tramíndigo 4.4.0

**Idioma y diccionario.** En Herramientas puedes elegir español, inglés, francés o portugués de Brasil para los menús principales y el editor. La traducción es parcial. Algunos paneles, avisos y el manual siguen en español. Cada novela conserva su propio diccionario. Pulsa F7 para revisar la ortografía. El texto de la obra permanece en el idioma en que lo escribiste.

**Vocabulario español.** Si falta una entrada exacta, el panel busca la forma base. Prueba «llegaba», «hermosas» y «oscuros». Las propuestas adaptadas se muestran separadas de los términos de consulta. Verifica que concuerden con el contexto. También se añadieron alternativas para «durante», «siempre» y «sin embargo».

| Lematización en español | Idioma y diccionario |
| --- | --- |
| ![Consulta de llegaba en el panel lateral](docs/imagenes/4.4.0/lemas.png) | ![Selección independiente de idioma y diccionario](docs/imagenes/4.4.0/idiomas.png) |

[Inglés](docs/imagenes/4.4.0/ingles.png) · [Francés](docs/imagenes/4.4.0/frances.png) · [Portugués de Brasil](docs/imagenes/4.4.0/portugues.png)

Estas funciones trabajan sin conexión. La gramática, el estilo, el tesauro y LanguageTool están orientados al español. Las nuevas variantes ortográficas admiten raíces y afijos simples. Consulta los [diccionarios y sus licencias](https://github.com/manuelantgonzc74/-Tramindigo-360/tree/v4.6.0/languages).

## Símbolos, reinos y mapas mentales

**Reinos de fantasía.** Desde Novela, crea fichas de geografía, gobierno y cultura. Importa varios mapas por reino y pulsa para marcar lugares. La novela conserva una copia reducida de cada imagen. Guarda los originales por separado.

| Mapas y lugares | Geografía y sociedad |
| --- | --- |
| ![Mapa de las islas del Alba](docs/imagenes/4.3.0/reinos.png) | ![Ficha geográfica de un reino](docs/imagenes/4.3.0/geografia.png) |

**Atlas.** Arrastra la esquina inferior derecha de una idea para ampliar el espacio de escritura. Elige uno de seis patrones para la cabecera o déjala lisa. Con un clic derecho en la anotación puedes consultar y aplicar sugerencias de ortografía y gramática.

| Tarjetas ajustables | Revisión local de una idea |
| --- | --- |
| ![Ideas conectadas con cabeceras decoradas](docs/imagenes/4.3.0/oscuro/atlas.png) | ![Opciones para corregir una idea](docs/imagenes/4.3.0/revision.png) |

**Símbolos en el manuscrito.** Pulsa Ω en la barra de formato y busca por nombre, carácter o código Unicode. Recientes conserva hasta 16 símbolos durante la sesión.

![Selector de símbolos del manuscrito](docs/imagenes/4.3.0/oscuro/simbolos.png)

**Sinónimos y vocabulario.** Haz clic derecho sobre una palabra del manuscrito. El panel reconoce el motor local de LanguageTool de Corrección avanzada y muestra su estado. Si falta, puedes iniciar la instalación desde ahí. Los sinónimos funcionan también sin el motor.

![Recursos lingüísticos con LanguageTool activo](docs/imagenes/4.3.0/vocabulario.png)

[Ver las capturas en ambos temas](docs/imagenes/4.3.0)

## Corrección avanzada y portadas PDF

### Revisa tu novela con LanguageTool

Abre **Herramientas → LanguageTool · Corrección avanzada**. Con una sola descarga instalas LanguageTool 6.6 y su entorno Java. Reserva 1 GB. Después puedes revisar sin conexión, activar el subrayado mientras escribes y consultar las sugerencias con clic derecho. Pulsa **F7** para revisar el capítulo o elige **Revisar manuscrito** para recorrer la novela capítulo por capítulo.

| Motor local | Sugerencias de concordancia |
| --- | --- |
| ![Panel de LanguageTool](docs/imagenes/4.2.0/02-languagetool.png) | ![Revisión en español](docs/imagenes/4.2.0/03-revision.png) |

### Añade una portada al PDF

En **Archivo → Compilar libro impreso**, selecciona un JPG o PNG de hasta 15 MiB. Ajusta el encuadre y comprueba las páginas antes de exportar. Puedes añadir un reverso en blanco para imprimir a doble cara.

![Vista previa de la portada frontal de La última luz](docs/imagenes/4.2.0/04-portada.png)

En Linux, **Ayuda → Manual de usuario** abre el PDF incluido dentro de Tramíndigo. Antes de actualizar, conserva una copia de tus archivos y de la biblioteca. Si usaste la beta en Windows, exporta tus novelas de prueba como archivos .tramindigo y ábrelas en la estable.

## Otras herramientas de escritura

### Guarda versiones sin repetir capítulos idénticos

En **Novela → Versiones y tareas**, puedes conservar distintas revisiones y eliminar una en particular. Consulta el tamaño estimado en **Herramientas → Diagnóstico del proyecto**. El límite sigue siendo de 96 MiB para el índice y 256 MiB en total.

### Organiza las tramas en Atlas

En **Novela → Mapa mental**, crea un mapa por trama, agrupa tarjetas, etiqueta las conexiones y vincula las ideas con capítulos, personajes y lugares. Conserva el JSON para volver a editar el mapa.

![Mapa mental de Tramíndigo 4.1](docs/imagenes/4.1.0/atlas410.png)

### Consulta sinónimos mientras escribes

Haz clic derecho en una palabra para consultar OpenThesaurus Español sin conexión. En **Herramientas → Recursos lingüísticos** puedes editar el glosario y ajustar los perfiles de revisión. El motor opcional LanguageTool se instala desde Herramientas.

![Recursos lingüísticos de Tramíndigo 4.1](docs/imagenes/4.1.0/lex410.png)

## Objetivos de escritura por capítulo

Si te propones escribir **2.500 palabras** y ya llevas **1.850**, el indicador del manuscrito te mostrará que faltan **650**. Puedes seguir escribiendo después de alcanzar la meta y consultar el avance en las vistas continua y en paralelo.

- **Al [crear un capítulo](docs/imagenes/4.0.3/capitulo.png)**, indica el número de palabras que quieres escribir o deja el campo vacío.
- **Para el capítulo abierto**, elige **Novela → Objetivo del capítulo**. También puedes pulsar el indicador del manuscrito para cambiar o quitar la meta sin borrar texto.
- **Para otro capítulo**, haz clic derecho en su nombre en la barra lateral y elige **Objetivo del capítulo**.

Cada meta se guarda con su capítulo en el archivo `.tramindigo` y se conserva al moverlo. Los objetivos del día y de la novela siguen siendo independientes.

![Objetivo de palabras de un capítulo y avance del manuscrito](docs/imagenes/4.0.3/objetivo.png)

### Linux con Flatpak

El paquete incluye la clasificación OARS 1.1 para todos los públicos y datos sobre el tamaño de pantalla compatible. Si reduces la ventana, el editor adapta la distribución. Para trabajar con comodidad, recomendamos **1024 × 600 píxeles** o más.

</details>

## Código fuente y pruebas

### Taller del escritor

El panel está en [panel53.js](panel53.js) y sus estilos en [panel53.css](panel53.css). [test530.mjs](test530.mjs) comprueba la búsqueda, el glosario, la recuperación de borradores y el diseño en los cuatro idiomas de la interfaz. [testWorld5.mjs](testWorld5.mjs) comprueba el diario de ruta y las capas del mapa.

Para seguir la compilación de la rama `estable/5.3.2` en Windows 11, guarda los dos archivos de [monitor53](monitor53) en la misma carpeta y ejecuta `Abrir.cmd`. El script compila `Monitor.cs` con .NET Framework. La ventana consulta GitHub cada 75 segundos y muestra los pasos de la última ejecución de esa rama.

### Guía para revisar el código

Los archivos de código, scripts, pruebas y configuración de compilación revisados en la [versión 5.3.2](https://github.com/manuelantgonzc74/-Tramindigo-360/tree/v5.3.2) incluyen comentarios para facilitar la lectura. Los paquetes de terceros, recursos y datos se documentan por separado.

- **Organización y recuperación.** [workspace5.js](workspace5.js) gestiona pestañas y selección múltiple. [recovery5.go](recovery5.go) comprueba y recupera archivos. [Las pruebas](recovery5_test.go) incluyen la simulación de interrupciones del guardado.
- **Planificación.** [continuityModel5.mjs](continuityModel5.mjs) reconstruye los hechos anotados en orden de lectura. [atlasWorld5.js](atlasWorld5.js) contiene la lógica de trazado geográfico.
- **Revisión y edición.** Consulta [literary5.js](literary5.js), [printFlow5.mjs](printFlow5.mjs) y [editorial5.js](editorial5.js) para seguir el análisis literario, la composición y las comprobaciones locales de EPUB.

- **Idiomas.** [ui44.js](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/ui44.js) contiene las etiquetas locales. [morph44.mjs](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/morph44.mjs) busca las formas base y [test44.mjs](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/test44.mjs) prueba el flujo sin acceso a servicios externos.
- **Vocabulario.** [words41.js](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/words41.js) consulta el estado de LanguageTool. [test42.mjs](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/test42.mjs) prueba el motor real con un perfil aislado.
- **Símbolos y geografía.** [symbols.js](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/symbols.js) conserva la selección del manuscrito. [realms.js](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/realms.js) valida los reinos, mapas y coordenadas. [testSymbols.mjs](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/testSymbols.mjs) comprueba la inserción y la recuperación de los datos al recargar.
- **Ideas y correcciones.** [atlas.js](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/atlas.js) gestiona el tamaño, las conexiones y la exportación de tarjetas. En [revision.js](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/revision.js), busca `ideaReview` para seguir una sugerencia hasta su aplicación. [test410.mjs](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/test410.mjs) prueba estos cambios.
- **Guardado y recuperación.** Empieza en `flush` en [main.js](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/main.js). Sigue `save` en [store.go](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/store.go) para la biblioteca o `writeDoc` en [document.go](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/document.go) para un archivo abierto.
- **Formato de las novelas.** [project4.go](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/project4.go) contiene el cifrado y la validación. [media41.go](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/media41.go) reconstruye las imágenes y [archive41.mjs](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/archive41.mjs) organiza las instantáneas.
- **Privacidad.** Sigue la revisión desde [revision.js](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/revision.js) y [motor42.js](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/motor42.js) hasta el proceso local de [lt42.go](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/lt42.go). Las consultas al servidor propio y a la IA tienen rutas distintas en [proof.go](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/proof.go) y [local.go](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/local.go).
- **Acceso al sistema.** Examina la entrada de WebView2 en [main_windows.go](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/main_windows.go) y la de Electron en [shell/main.cjs](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/shell/main.cjs).

### Reproducir la versión publicada

Para trabajar con el código exacto de la versión publicada, usa la [etiqueta v5.3.2](https://github.com/manuelantgonzc74/-Tramindigo-360/tree/v5.3.2). Desde un clon limpio, con Node.js 24 y Go 1.24.4, prepara el editor y prueba el núcleo.

```sh
git fetch origin tag v5.3.2
git switch --detach v5.3.2
npm ci
npm run build
go test -buildvcs=false ./...
```

Consulta el [proceso de compilación de Windows y macOS](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/.github/workflows/tramindigo.yml) y las [pruebas de escritorio](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/PRUEBAS-5.md). Para reproducir el Flatpak usa la [revisión del empaquetado Linux](https://github.com/manuelantgonzc74/-Tramindigo-360/tree/v5.3.2/flatpak) y su [flujo de construcción y pruebas](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/.github/workflows/tramindigo.yml).

## Una carta del creador de Tramíndigo

Mi nombre es **Manuel Antonio González Cabrera**, soy escritor de ficción especulativa y vivo en la República Dominicana.

Quiero ser completamente transparente con quienes utilizan Tramíndigo y con quienes estén interesados en contribuir a su desarrollo.

**No soy programador. Soy un escritor que quería aportar algo a otros escritores.**

Tramíndigo nació de mis propias necesidades como autor y del deseo de ofrecer una herramienta que permitiera a cualquier persona escribir, organizar y desarrollar sus novelas, independientemente de sus posibilidades económicas.

Gracias a los avances de la inteligencia artificial, particularmente a la asistencia de ChatGPT y Codex de OpenAI, pude materializar una idea que, por mis limitados conocimientos de programación, difícilmente habría podido desarrollar por mi cuenta.

Mi participación ha consistido en concebir el proyecto, definir sus funcionalidades, orientar su diseño, probar la aplicación, identificar problemas y dirigir su evolución desde la perspectiva de un escritor.

Sin embargo, soy consciente de las limitaciones del desarrollo asistido por inteligencia artificial y de la importancia que tienen el conocimiento y la experiencia de los profesionales del desarrollo de software.

### Una invitación a los desarrolladores

Me gustaría que Tramíndigo pudiera evolucionar hasta convertirse en un proyecto desarrollado y mantenido por una comunidad de personas comprometidas con el software libre y la literatura.

Por esa razón, quiero invitar a programadores, ingenieros de software, especialistas en seguridad, diseñadores y demás profesionales interesados a sumarse voluntariamente al proyecto.

Uno de mis principales objetivos es **reducir progresivamente la dependencia de la inteligencia artificial** en el desarrollo de Tramíndigo e incorporar conocimientos, criterios y revisiones humanas independientes.

Toda colaboración será bienvenida, especialmente en las siguientes áreas.

- Revisión y mejora del código fuente.
- Optimización del rendimiento y la estabilidad.
- Seguridad y protección de los manuscritos.
- Mejoras en la arquitectura del software.
- Desarrollo de nuevas funcionalidades.
- Compatibilidad con diferentes sistemas operativos.
- Accesibilidad, documentación y traducciones.

También necesitamos escritores que compartan sus experiencias, prueben la aplicación y nos ayuden a comprender cómo podemos mejorarla.

### Mi compromiso con la comunidad

Mi intención es que Tramíndigo continúe siendo una herramienta libre, gratuita y de código abierto, cuyo desarrollo pueda sostenerse gracias a las contribuciones voluntarias, las donaciones y otras iniciativas de financiación compatibles con su filosofía.

Quiero que quienes participen en este proyecto reciban el reconocimiento que merecen por su trabajo.

Espero que algún día Tramíndigo pueda crecer más allá de lo que imaginé cuando comencé esta aventura y que su futuro esté respaldado por una comunidad capaz de mantenerlo y mejorarlo durante muchos años.

**Yo puedo aportar mi experiencia como escritor. Tú puedes aportar tus conocimientos como desarrollador. Juntos podemos construir una herramienta mejor para quienes aman escribir.**

Gracias por formar parte de esta historia.

**Manuel Antonio González Cabrera**

*Escritor, fundador y director del proyecto Tramíndigo*

República Dominicana 🇩🇴

[Cómo colaborar](CONTRIBUTING.md) · [Ideas para tu primera contribución](HOJA-DE-RUTA.md) · [Ver tareas y propuestas en GitHub](https://github.com/manuelantgonzc74/-Tramindigo-360/issues)

## Proyecto y comunidad

**Enlaces oficiales** · [Tramíndigo](https://tramindigo.com/) · [Sitio web de Manuel Antonio González Cabrera](https://manuelantoniogonzalezcabrera.com/) · [Blog del autor](https://blog.manuelantoniogonzalezcabrera.com/)

Si ya usas Tramíndigo, [comparte tu experiencia en AlternativeTo](https://alternativeto.net/software/tramindigo/about/). Puedes contar qué te resultó útil al escribir y qué mejorarías.

[Cómo contribuir](CONTRIBUTING.md) · [Prioridades de colaboración](HOJA-DE-RUTA.md)

## Licencia

Copyright © 2026 Manuel Antonio González Cabrera. El programa y la documentación original de esta edición se distribuyen bajo [GNU GPL versión 3 exclusivamente](LICENSE), sin garantía en la medida permitida por la ley. Se permite el uso comercial. Al redistribuir binarios facilita el código fuente correspondiente según la sección 6. Los textos creados por cada escritor le pertenecen. Consulta [los avisos de terceros](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/Licencias.txt) para las bibliotecas, fuentes, grabaciones y diccionarios. Las ediciones anteriores mantienen sus propias condiciones.

## Créditos y agradecimientos

**Manuel Antonio González Cabrera**, escritor, fundador y director del proyecto Tramíndigo, define las funciones y orienta el desarrollo desde la República Dominicana.

### Desarrollo asistido por inteligencia artificial

Manuel utilizó **ChatGPT y Codex, de OpenAI**, como herramientas de apoyo para planificar las funciones, diseñar la interfaz, escribir y depurar código y preparar la documentación.

Tramíndigo es un proyecto independiente. OpenAI no lo patrocina, respalda ni administra.

### Agradecimientos

Gracias a quienes desarrollan y mantienen las bibliotecas de software libre que hacen posible Tramíndigo y a los escritores que comparten sus experiencias, señalan errores y proponen mejoras.

Gracias a los equipos de LanguageTool y Eclipse Adoptium por los componentes opcionales para la revisión local. Consulta [las condiciones y avisos de terceros](https://github.com/manuelantgonzc74/-Tramindigo-360/blob/v5.3.2/Licencia-Tramindigo-5.3.2.txt).
