# Maquetar el interior de un libro impreso

En **Archivo → Compilar libro impreso**, ajusta el interior sin cambiar el texto del manuscrito. La vista previa y el PDF comparten los mismos saltos de página. El diseño aquí elegido se aplica al libro impreso. La edición de EPUB es independiente.

## Preparar una prueba

1. Elige el formato final de corte y una **Plantilla editorial**. Hay perfiles para fantasía épica, novela histórica, romance, terror, ciencia ficción, thriller, literatura clásica, poesía, ensayo y minimalista. **Original** recupera los valores de partida del perfil. Elegir una plantilla reemplaza la selección de fuente, incluida una TTF temporal.
2. Abre **Composición y estilos**. Ajusta el tamaño del título, la altura de apertura, la sangría y el espacio tras el párrafo. Activa **Estilizar subtítulos y citas** para personalizar estos bloques del manuscrito. Prueba el adorno vectorial de diamante, flecha u hojas. Para interiores en blanco y negro conviene dejar el fondo blanco.
3. Revisa las páginas enfrentadas con **Dos páginas**. Comprueba los párrafos a caballo entre páginas, los encabezados, los folios y las llamadas a notas al pie. Si falta espacio, reduce las sangrías o amplía la caja de texto.
4. Pulsa **Recordar diseño en esta novela** para conservar los ajustes y las excepciones por capítulo. Vuelve a abrir el diálogo para comprobarlos. Las ilustraciones y la portada se seleccionan de nuevo en cada sesión de compilación. Para recordar el diseño, usa una fuente del selector en lugar de una TTF local.
5. Genera el PDF y revísalo en un lector antes de imprimir. Si la imprenta solicita interior y cubierta por separado, exporta el interior sin portada.

## Ajustar la lectura

- **Evitar viudas y huérfanas** viene activado. El motor intenta conservar al menos dos líneas del párrafo a cada lado de un salto. Da prioridad al espacio que necesitan las notas al pie. Una caja demasiado corta puede impedir ese reparto.
- **Separar sílabas en español** calcula los cortes localmente con patrones del español. No añade guiones al original. Revisa los nombres propios y desactívalo si el texto está en otro idioma.
- **Justificar párrafos a la izquierda** extiende esos párrafos a ambos márgenes y respeta el centrado y la alineación derecha. Déjalo desactivado para mantener las alineaciones originales.

## Crear secciones

En **Secciones por capítulo**, elige un capítulo. Cada campo vacío hereda el ajuste general. Puedes asignar márgenes y un encabezado propios. Para empezar la segunda parte en la página 1, escribe 1 en **Reiniciar número en** en su primer capítulo. La numeración continuará en los siguientes hasta otro reinicio. Las excepciones guardadas se mueven con el capítulo.

Puedes añadir una ilustración de apertura JPG o PNG de hasta 15 MiB. El límite conjunto es de 20 imágenes y 32 MiB. Las transparencias aparecen sobre blanco. **Quitar ilustración** la retira del PDF sin borrar el archivo original.

## Corte, sangrado y lomo

En **Márgenes, sangrado y lomo**, activa el sangrado si la imprenta lo requiere. El PDF añade 3,175 mm arriba, abajo y por el borde exterior de cada página. El borde interior alterna según la cara. La guía de corte solo se ve en la vista previa. El PDF incluye las cajas de corte y sangrado (TrimBox y BleedBox).

Introduce el grosor de **una hoja** en milímetros. El cálculo orientativo del lomo multiplica el número de hojas interiores por ese valor, redondeando hacia arriba la última hoja. Para una cubierta definitiva usa la plantilla de tu imprenta. Este cálculo no incluye adhesivo ni encuadernación.

El PDF generado requiere revisión editorial. Si el proveedor exige PDF/X u otro perfil de impresión específico, verifica y convierte el archivo con una herramienta de preimpresión adecuada.

## Verificación para colaboradores

Tras instalar las dependencias y compilar el editor, ejecuta `node testPrint5.mjs` con Chromium de Playwright. Puedes indicar otra instalación mediante `CHROMIUM`. La variable `PRINT5` indica un archivo PDF de salida opcional y `SHOTS5` un directorio existente para la captura de prueba.
