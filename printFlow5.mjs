// SPDX-License-Identifier: GPL-3.0-only
// La división usa patrones del español empaquetados localmente. No altera el manuscrito.
import hyphenES from 'hyphen/es/index.js'

function cutSpanish(token, fits) {
  // No dividir URLs, acrónimos ni las referencias [^n]. Nunca partir junto a un signo inicial.
  const match = token.match(/^([«¿¡“(—]*)([A-Za-záéíóúüñÁÉÍÓÚÜÑ]{5,72})([.,;:!?”»)…]*)$/u)
  if (!match || match[2] === match[2].toUpperCase()) return
  const parts = hyphenES.hyphenateSync(match[2], {hyphenChar:'-'}).split('-')
  let count = match[2].length
  for (let i=parts.length-1; i>0; i--) {
    count -= parts[i].length
    if (count < 2 || match[2].length-count < 2) continue
    const idx = count + match[1].length
    if (fits(token.slice(0,idx)+'-')) return idx
  }
}

// La primera línea puede tener ancho distinto. Cada elemento conserva la línea completa
// hasta asignarle página, de modo que moverla no deje atrás su llamada al pie.
export function lines5(text, width, first, measure, hyphenate) {
  const lines = []
  let row = ''
  const fits = value => measure(value) <= width - (lines.length ? 0 : first)
  function send() {
    lines.push(row)
    row = ''
  }
  for (let token of text.normalize('NFC').trim().split(/\s+/u)) {
    const prefix = row ? row+' ' : ''
    if (fits(prefix+token)) {
      row = prefix+token
      continue
    }
    if (hyphenate) {
      const idx = cutSpanish(token, part => fits(prefix+part))
      if (idx) {
        row = prefix+token.slice(0,idx)+'-'
        token = token.slice(idx)
      }
    }
    if (row) send()
    if (fits(token)) {
      row = token
      continue
    }
    // El ancho de una sola referencia no se debe desbordar ni separar de su nota.
    for (const char of token.matchAll(/\[\^\d{1,8}\]|./gu)) {
      const ch = char[0]
      if (!fits(row+ch) && row) send()
      if (!fits(ch)) throw Error('Una referencia no cabe en la línea. Amplía el área de texto.')
      row += ch
    }
  }
  send()
  return lines
}

// Evitar un fragmento de una línea al pie o en la cabeza de página. En una columna
// muy corta se permite avanzar para no producir páginas en blanco indefinidamente.
export function fit5(remaining, capacity, fresh, protect) {
  if (capacity >= remaining || !protect) return Math.min(remaining,capacity)
  if (!fresh && (capacity===1 || remaining===3)) return 0
  if (remaining-capacity===1 && capacity>=3) return capacity-1
  return capacity
}

// Los tamaños se guardan en puntos y los márgenes en milímetros. El primer perfil
// reproduce los valores iniciales y permite deshacer un preset sin borrar la obra.
export const templates5 = [
  ['Original',0,11,1.4,19,22,17,0,'',0],
  ['Fantasía épica',0,11,1.5,22,23,18,4,'',1],
  ['Novela histórica',0,12,1.4,21,24,18,5,'',2],
  ['Romance',0,11,1.55,23,21,18,1,'',3],
  ['Terror',1,11,1.45,20,25,19,3,'',1],
  ['Ciencia ficción',1,11,1.5,22,22,16,4,'',2],
  ['Thriller',1,11,1.35,20,20,16,3,'— — —',0],
  ['Literatura clásica',0,12,1.5,21,24,19,4,'',3],
  ['Poesía',0,12,1.75,22,26,22,7,'',0],
  ['Ensayo',1,11,1.6,21,23,18,2,'',0],
  ['Minimalista',1,10,1.5,18,24,20,7,'',0]
]

// Solo trazos estáticos propios en formato de ruta SVG. El renderizador no lee SVG externos.
export const ornaments5 = [
  '',
  'M0 9 L41 7 L48 9 L41 11 Z M60 0 L68 9 L60 18 L52 9 Z M72 9 L79 7 L120 9 L79 11 Z',
  'M0 8 H48 V10 H0 Z M50 9 L57 2 L64 9 L57 16 Z M63 2 L70 9 L63 16 L66 9 Z M72 8 H120 V10 H72 Z',
  'M0 9 Q26 0 53 9 Q19 5 0 9 Z M60 10 Q45 10 46 1 Q59 1 60 10 Q61 1 74 1 Q75 10 60 10 L64 15 L60 18 L56 15 Z M67 9 Q94 0 120 9 Q101 5 67 9 Z'
]
