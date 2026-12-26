# Prioridades de colaboración

Estas son ideas para empezar a colaborar. Antes de elegir una, consulta las [incidencias abiertas](https://github.com/manuelantgonzc74/-Tramindigo-360/issues) y la [guía de colaboración](CONTRIBUTING.md). Puedes aportar una revisión o un informe de pruebas aunque no escribas código.

| Área | Primera tarea | Resultado útil |
|---|---|---|
| Go y archivos | Revisar [document.go](document.go) y las [pruebas de recuperación](recovery5_test.go) | Documentar qué ocurre al cerrar durante el guardado y proponer una prueba para un caso pendiente. |
| JavaScript y edición | Revisar el [contador y la sustitución de palabras](manuscript532.js) | Comprobar con texto ficticio los límites entre negritas, cursivas y saltos de párrafo. |
| Rendimiento | Repetir las [pruebas de manuscritos largos](testLong532.mjs) siguiendo el [flujo de compilación](.github/workflows/tramindigo.yml) | Compartir sistema, tamaño del proyecto y resultados de guardado y reapertura. |
| Accesibilidad | Recorrer el editor y el Taller del escritor usando solo el teclado | Identificar controles inaccesibles o pérdidas de foco y explicar cómo reproducirlas. |
| Escritura y documentación | Seguir una tarea del manual con un proyecto de prueba | Señalar el paso que resultó confuso y proponer una redacción más clara. |

## Archivo histórico de la versión 3.6.0

La siguiente comparativa recoge propuestas de aquella etapa. Algunas ya se implementaron. Comprueba el estado actual antes de iniciar una tarea a partir de este archivo.

### Comparativa para novelistas

| Referencia oficial | Disponible en Tramíndigo 3.6.0 | Mejora propuesta |
|---|---|---|
| [Scrivener](https://www.literatureandlatte.com/scrivener/features) · vistas simultáneas e instantáneas | Consulta de capítulos y comparación por párrafos | Dos editores independientes con desplazamiento y selección propios. Resaltar cambios de palabras dentro de un párrafo. |
| [Novelcrafter](https://www.novelcrafter.com/) · Codex | Fichas y búsqueda de menciones por nombre o alias temporal | Guardar alias por ficha y permitir excluir homónimos. Vincular resultados a la posición exacta en el texto. |
| [Plottr](https://plottr.com/) · arcos y series | Cronología, tablero de escenas y tramas por novela | Compartir fichas y una cronología entre los libros de una saga. |

### Orden propuesto en aquella versión

1. Alias persistentes y navegación directa. Comprobar nombres compuestos, coincidencias ambiguas y cambios tras editar el texto.
2. Comparación palabra a palabra y segunda vista editable. Probar recuperación de borradores y deshacer por separado sin sobrescribir el otro capítulo.
3. Biblioteca de saga. Conservar identificadores al importar y exportar, y permitir desvincular un libro sin perder fichas.

En la versión 3.6.0 las menciones eran coincidencias literales en el cuerpo de los capítulos. Una mención puede referirse a alguien ausente de la escena.
