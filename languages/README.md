# Diccionarios ortográficos locales

Los archivos en.txt, fr.txt y pt.txt son pares JSON [aff, dic] en UTF-8 comprimidos con gzip y codificados en base64. Incluyen el texto de los diccionarios Hunspell, sin código de terceros ejecutable. Para extraer las fuentes en Python, sustituye en.txt por el idioma que quieras.

```python
import json, gzip, base64
from pathlib import Path
aff, dic = json.loads(gzip.decompress(base64.b64decode(Path("languages/en.txt").read_bytes())))
```

- [Inglés de EE. UU.](https://registry.npmjs.org/dictionary-en/-/dictionary-en-4.0.0.tgz) · avisos en en.license.
- [Francés](https://registry.npmjs.org/dictionary-fr/-/dictionary-fr-3.0.0.tgz) · Grammalecte, MPL 2.0, fr.license.
- [Portugués de Brasil](https://registry.npmjs.org/dictionary-pt/-/dictionary-pt-4.0.0.tgz) · VERO, MPL 2.0, pt.license.

El instalador incluye los avisos y los enlaces al código fuente en Licencias.txt. Los índices de consulta se construyen en memoria. El lector reconoce raíces y afijos simples, con sugerencias por distancia de una edición. No implementa todas las combinaciones de Hunspell. La gramática de LanguageTool y el tesauro incluidos siguen siendo específicos del español.

Para el español se reutilizan el diccionario y las reglas de diccionario/index.aff. El lematizador inverso y las entradas de conectores en morph44.mjs son aportaciones del proyecto bajo GPL-3.0-only.
