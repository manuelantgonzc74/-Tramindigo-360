// SPDX-License-Identifier: GPL-3.0-only
// Recuperación de proyectos en el disco local. El editor recibe identificadores opacos
// y puede guardar una copia nueva, nunca indicar la ruta de una copia de origen.
package main

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"time"
)

type recoveryRow5 struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Modified  int64  `json:"modified"`
	Bytes     int64  `json:"bytes"`
	Encrypted bool   `json:"encrypted"`
}

var recoveryName5 = regexp.MustCompile(`^[0-9a-f]{20}(-[0-9]{19})?\.tramindigo$`)

func backupPrefix5(path string) string { return checksum([]byte(path))[:20] }

// La huella se calcula leyendo de nuevo desde el disco, sin duplicar el manuscrito en memoria.
func verifyFile5(name string, want []byte) error {
	f, e := os.Open(name)
	if e != nil {
		return e
	}
	defer f.Close()
	h := sha256.New()
	n, e := io.Copy(h, io.LimitReader(f, int64(len(want))+1))
	if e != nil || n != int64(len(want)) || hex.EncodeToString(h.Sum(nil)) != checksum(want) {
		return errors.New("La copia guardada no coincide con el original")
	}
	return nil
}

// Los sistemas sin enlaces duros admiten creación exclusiva. Si falla la escritura,
// retirar solo la entrada de directorio del archivo abierto en este intento.
func createNew5(target string, data []byte) error {
	f, e := os.OpenFile(target, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0600)
	if e != nil {
		return e
	}
	info, e := f.Stat()
	if e == nil {
		_, e = f.Write(data)
	}
	if e == nil {
		e = f.Sync()
	}
	if err := f.Close(); e == nil {
		e = err
	}
	if e == nil {
		e = verifyFile5(target, data)
	}
	if e != nil {
		if now, err := os.Lstat(target); err == nil && info != nil && os.SameFile(info, now) {
			os.Remove(target)
		}
		return e
	}
	syncDir5(filepath.Dir(target))
	return nil
}

// Si una sesión se interrumpe al grabar, la última versión completa y las capturas
// más antiguas permanecen en el disco. La rotación adicional es de bajo coste al
// enlazar la copia anterior, y no bloquea el guardado en unidades sin enlaces.
func retainPrevious5(backup string) {
	dir := filepath.Dir(backup)
	prefix := strings.TrimSuffix(filepath.Base(backup), ".tramindigo") + "-"
	st, e := os.Lstat(backup)
	if e != nil || !st.Mode().IsRegular() || st.Size() > maxProject {
		return
	}
	archived := filepath.Join(dir, "Anteriores")
	if os.MkdirAll(archived, 0700) != nil {
		return
	}
	rows, e := os.ReadDir(archived)
	if e != nil {
		return
	}
	var matches []string
	for _, r := range rows {
		if strings.HasPrefix(r.Name(), prefix) && recoveryName5.MatchString(r.Name()) && r.Type().IsRegular() {
			matches = append(matches, r.Name())
		}
	}
	// ReadDir ordena por nombre. Solo una copia cada 15 minutos por documento.
	if len(matches) > 0 {
		newest, e := os.Stat(filepath.Join(archived, matches[len(matches)-1]))
		if e != nil || time.Since(newest.ModTime()) < 15*time.Minute {
			return
		}
	}
	file := filepath.Join(archived, fmt.Sprintf("%s%d.tramindigo", prefix, time.Now().UnixNano()))
	if os.Link(backup, file) != nil {
		return
	}
	for len(matches) >= 3 {
		os.Remove(filepath.Join(archived, matches[0]))
		matches = matches[1:]
	}
	syncDir5(archived)
}

func listRecovery5() ([]recoveryRow5, error) {
	names := map[string]string{}
	for _, file := range recentFiles("") {
		names[backupPrefix5(file)] = filepath.Base(file)
	}
	list := []recoveryRow5{}
	base := filepath.Join(root, "Recuperacion")
	for _, dir := range []string{base, filepath.Join(base, "Anteriores")} {
		rows, e := os.ReadDir(dir)
		if os.IsNotExist(e) {
			continue
		}
		if e != nil {
			return nil, e
		}
		for _, item := range rows {
			id := item.Name()
			if !recoveryName5.MatchString(id) || !item.Type().IsRegular() {
				continue
			}
			st, e := item.Info()
			if e != nil || st.Size() > maxProject {
				continue
			}
			name := names[id[:20]]
			if name == "" {
				name = "Archivo " + id[:8]
			}
			f, e := os.Open(filepath.Join(dir, id))
			if e != nil {
				continue
			}
			var header [len(encryptedHeader)]byte
			_, e = io.ReadFull(f, header[:])
			f.Close()
			if e != nil {
				continue
			}
			list = append(list, recoveryRow5{id, name, st.ModTime().UnixMilli(), st.Size(), string(header[:]) == encryptedHeader})
		}
	}
	sort.Slice(list, func(i, j int) bool { return list[i].Modified > list[j].Modified })
	return list, nil
}

func recoveryAction5(action string, payload json.RawMessage) (any, error) {
	if action == "docRecoverList5" {
		return listRecovery5()
	}
	var p struct{ ID, Pass, Hash string }
	if json.Unmarshal(payload, &p) != nil || !recoveryName5.MatchString(p.ID) {
		return nil, projectFailure
	}
	dir := filepath.Join(root, "Recuperacion")
	if strings.Contains(p.ID, "-") {
		dir = filepath.Join(dir, "Anteriores")
	}
	raw, e := readDoc(filepath.Join(dir, p.ID))
	if e != nil {
		return nil, e
	}
	// Comprobar el contenedor completo sin extraer audios ni asociarlo al proyecto activo.
	lib, e := unpack4(raw, p.Pass, false)
	if e != nil {
		return nil, projectFailure
	}
	digest := checksum(raw)
	switch action {
	case "docRecoverPreview5":
		return map[string]any{"library": lib, "hash": digest}, nil
	case "docRecoverAs5":
		dest := chosen
		chosen = ""
		if !docPath(dest) || digest != p.Hash {
			return nil, staleDoc
		}
		if e = saveCopy5(dest, raw); e != nil {
			return nil, e
		}
		return true, nil
	}
	return nil, projectFailure
}

// Nunca sustituir un archivo existente. El temporal queda en la misma unidad
// que la copia final y conserva exactamente el cifrado y los adjuntos del original.
func saveCopy5(dest string, raw []byte) error {
	if _, e := os.Lstat(dest); !os.IsNotExist(e) {
		return staleDoc
	}
	tmp, e := os.CreateTemp(filepath.Dir(dest), ".recuperar-*.part")
	if e != nil {
		return e
	}
	defer os.Remove(tmp.Name())
	_, e = io.Copy(tmp, bytes.NewReader(raw))
	if e == nil {
		e = tmp.Sync()
	}
	if err := tmp.Close(); e == nil {
		e = err
	}
	if e != nil {
		return e
	}
	if e = verifyFile5(tmp.Name(), raw); e != nil {
		return e
	}
	return publishNew5(tmp.Name(), dest, raw)
}
