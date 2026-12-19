# Revisión literaria en español

En **Herramientas → Revisión literaria** se abre el informe del capítulo activo. Para revisar el libro completo, elige **Toda la novela** y pulsa **Analizar**. Puedes detener el análisis. El contenido se procesa en el equipo y no se envía a un servicio.

- **Perfil** ajusta los límites de extensión y proximidad. En **Personalizar la revisión** puedes consultar las cifras y definir muletillas de hasta cinco palabras, separadas por comas. Pulsa **Guardar perfil en la novela** si quieres conservar tus ajustes.
- **Mostrar** filtra las sugerencias por repeticiones, adverbios en «-mente», muletillas, verbos de habla, cambios de tiempo verbal, nombres, rayas de diálogo, comillas, oraciones o párrafos extensos. Cada categoría presenta hasta cien ejemplos y el recuento total.
- **Ir al texto** abre el capítulo y selecciona el fragmento para que decidas si lo cambias. El informe no modifica el texto ni reemplaza al corrector gramatical.

Los números son orientativos. El porcentaje de diálogo se calcula a partir de líneas que comienzan con raya o guion, dejando fuera los incisos. Las oraciones se estiman por signos de puntuación y los párrafos por saltos. Los avisos de tiempo narrativo usan una lista breve de formas verbales frecuentes y pueden señalar diálogos indirectos o cambios deliberados. Los nombres se comparan con fichas de personajes, lugares y universo. Se tienen en cuenta alias y palabras protegidas, pero puede haber nombres diferentes que se parezcan.

Para reproducir la comprobación de los diez tipos de aviso, navegación, cancelación y recuento de un millón de palabras en una biblioteca sintética en memoria, ejecuta `node testLiterary5.mjs` con Chromium de Playwright o la variable `CHROMIUM` configurada.
