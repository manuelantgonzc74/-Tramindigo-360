// Imágenes del contenedor .tramindigo. El índice enlaza posiciones del JSON con entradas de imagen
// del ZIP.
// El lector debe reconstruir la secuencia original de bytes antes de comprobar el resumen.
package main

import (
	"archive/zip"
	"bytes"
	"encoding/json"
	"regexp"
	"strings"
)

var embeddedPhoto = regexp.MustCompile(`"data:image/jpeg;base64,[a-zA-Z0-9+/]+={0,2}"`)
var mediaFile = regexp.MustCompile(`^imagen-[0-9a-f]{64}\.txt$`)

type part41 struct {
	Offset int
	File   string
}
type mediaIndex struct {
	Parts  []part41
	Digest string
}

// detach41 guarda cada JPEG codificado una sola vez por contenido. Las posiciones
// del índice son desplazamientos en bytes del JSON reducido, no índices de caracteres.
func detach41(data []byte, z *zip.Writer) (json.RawMessage, *mediaIndex, int, error) {
	// Offsets refer to canonical JSON. Leave empty strings so the index stays valid JSON.
	if !bytes.Contains(data, []byte("data:image/jpeg;base64,")) {
		return data, nil, 0, nil
	}
	raw, e := json.Marshal(json.RawMessage(data))
	if e != nil {
		return nil, nil, 0, e
	}
	loc := embeddedPhoto.FindAllIndex(raw, 4097)
	if len(loc) == 0 {
		return data, nil, 0, nil
	}
	if len(loc) > 4095 {
		return nil, nil, 0, projectFailure
	}
	meta := &mediaIndex{Digest: checksum(raw)}
	var buf bytes.Buffer
	seen := map[string]bool{}
	pos := 0
	for _, p := range loc {
		img := raw[p[0]+1 : p[1]-1]
		if len(img) > 1500000 {
			return nil, nil, 0, projectFailure
		}
		name := "imagen-" + checksum(img) + ".txt"
		if !seen[name] {
			w, e := z.Create(name)
			if e != nil {
				return nil, nil, 0, e
			}
			if _, e = w.Write(img); e != nil {
				return nil, nil, 0, e
			}
			seen[name] = true
		}
		buf.Write(raw[pos : p[0]+1])
		meta.Parts = append(meta.Parts, part41{buf.Len(), name})
		pos = p[1] - 1
	}
	buf.Write(raw[pos:])
	return buf.Bytes(), meta, len(seen), nil
}
// attach41 reconstruye el JSON usando las posiciones del índice. Los nombres
// basados en el contenido y el resumen del documento permiten detectar cambios.
func attach41(m *projectPayload, files map[string][]byte) error {
	if m.Media == nil {
		return nil
	}
	if m.Format != "tramindigo-4.1" || len(m.Media.Parts) > 4095 || len(m.Media.Parts) == 0 {
		return projectFailure
	}
	var buf bytes.Buffer
	used := map[string]bool{}
	pos := 0
	size := len(m.Library)
	for _, p := range m.Media.Parts {
		img := files[p.File]
		i := p.Offset
		size += len(img)
		if size > maxProject || i <= pos || i >= len(m.Library) || m.Library[i-1] != '"' || m.Library[i] != '"' || len(img) > 1500000 {
			return projectFailure
		}
		if !used[p.File] {
			if p.File != "imagen-"+checksum(img)+".txt" || !strings.HasPrefix(string(img), "data:image/jpeg;base64,") || bytes.ContainsAny(img, "\"\\\r\n") {
				return projectFailure
			}
			used[p.File] = true
		}
		buf.Write(m.Library[pos:i])
		buf.Write(img)
		pos = i
	}
	buf.Write(m.Library[pos:])
	if checksum(buf.Bytes()) != m.Media.Digest || !json.Valid(buf.Bytes()) {
		return projectFailure
	}
	for name := range used {
		delete(files, name)
	}
	m.Library = buf.Bytes()
	m.Format = "tramindigo-4.0"
	return nil
}
