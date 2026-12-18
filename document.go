// Ciclo de vida del archivo .tramindigo. Distingue una ruta elegida del documento activo.
// La selección permite leer y validar el archivo antes de cambiar el destino del guardado.
package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"time"
)

type documentState struct{ path, hash, pass string }

var activeDoc documentState
var chosen string
var staleDoc = errors.New("El archivo cambió o no está disponible")

func docPath(name string) bool {
	return filepath.IsAbs(name) && strings.EqualFold(filepath.Ext(name), ".tramindigo") && !strings.Contains(filepath.Base(name), ":")
}
func readDoc(name string) ([]byte, error) {
	if !docPath(name) {
		return nil, projectFailure
	}
	st, e := os.Lstat(name)
	if e != nil || !st.Mode().IsRegular() || st.Size() > maxProject {
		return nil, projectFailure
	}
	return os.ReadFile(name)
}
func recentFiles(add string) []string {
	f := filepath.Join(root, "Recientes4.json")
	data, _ := os.ReadFile(f)
	var items []string
	json.Unmarshal(data, &items)
	result := []string{}
	if add != "" {
		result = append(result, add)
	}
	for _, s := range items {
		if len(result) < 10 && docPath(s) && s != add {
			result = append(result, s)
		}
	}
	if add != "" {
		v, _ := json.Marshal(result)
		atomic(f, v)
	}
	return result
}

// writeDoc usa la huella del último archivo leído o guardado para detectar
// cambios externos. Una huella vacía exige crear un archivo nuevo.
func writeDoc(target documentState, lib json.RawMessage) (any, error) {
	if !docPath(target.path) {
		return nil, projectFailure
	}
	prev, err := readDoc(target.path)
	if target.hash == "" {
		if _, e := os.Lstat(target.path); !os.IsNotExist(e) {
			return nil, staleDoc
		}
	} else if err != nil || checksum(prev) != target.hash {
		return nil, staleDoc
	}
	temp, e := writeProject(filepath.Dir(target.path), lib, target.pass)
	if e != nil {
		return nil, e
	}
	defer os.Remove(temp)
	data, e := readDoc(temp)
	if e != nil {
		return nil, e
	}
	if target.hash != "" {
		dir := filepath.Join(root, "Recuperacion")
		if e = os.MkdirAll(dir, 0700); e != nil {
			return nil, e
		}
		backup := filepath.Join(dir, checksum([]byte(target.path))[:20]+".tramindigo")
		if backup == target.path {
			return nil, staleDoc
		}
		if e = atomic(backup, prev); e != nil {
			return nil, e
		}
		// La copia de recuperación puede tardar. Volvemos a leer antes del cambio
		// de nombre para reducir la ventana de conflicto. No hay bloqueo entre procesos.
		current, e := readDoc(target.path)
		if e != nil || !bytes.Equal(current, prev) {
			return nil, staleDoc
		}
		if e = os.Rename(temp, target.path); e != nil {
			return nil, e
		}
	} else {
		if e = os.Link(temp, target.path); e != nil {
			f, e := os.OpenFile(target.path, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0600)
			if e != nil {
				return nil, e
			}
			_, e = f.Write(data)
			if e == nil {
				e = f.Sync()
			}
			c := f.Close()
			if e != nil || c != nil {
				return nil, projectFailure
			}
		}
	}
	target.hash = checksum(data)
	activeDoc = target
	recentFiles(target.path)
	return map[string]any{"path": target.path, "rev": time.Now().UnixMilli()}, nil
}
func documentAction(action string, payload json.RawMessage) (any, error) {
	var p struct {
		Library    json.RawMessage
		Pass, Path string
		Index      int
		Startup    bool
	}
	if json.Unmarshal(payload, &p) != nil {
		return nil, projectFailure
	}
	switch action {
	case "pending4":
		if !docPath(p.Path) {
			return false, nil
		}
		openingPath = p.Path
		return true, nil
	// Solo inspecciona el archivo activo. El editor no puede indicar rutas arbitrarias.
	case "docCheck46":
		raw, err := readDoc(activeDoc.path)
		if err != nil {
			return "unavailable", nil
		}
		if checksum(raw) != activeDoc.hash {
			return "changed", nil
		}
		return "same", nil
	case "docRecent":
		return recentFiles(""), nil
	case "docSelect":
		chosen = p.Path
		return true, nil
	case "docClose":
		activeDoc = documentState{}
		return true, nil
	case "docWrite":
		return writeDoc(activeDoc, p.Library)
	case "docAs":
		path := chosen
		chosen = ""
		if !docPath(path) {
			return nil, projectFailure
		}
		return writeDoc(documentState{path: path, pass: activeDoc.pass}, p.Library)
	case "docChoose":
		if p.Startup {
			chosen = openingPath
		} else if p.Index >= 0 {
			paths := recentFiles("")
			if p.Index >= len(paths) {
				return nil, projectFailure
			}
			chosen = paths[p.Index]
		}
		raw, e := readDoc(chosen)
		if e != nil {
			return nil, e
		}
		return map[string]any{"path": chosen, "encrypted": bytes.HasPrefix(raw, []byte(encryptedHeader))}, nil
	case "docRead":
		raw, e := readDoc(chosen)
		if e != nil {
			return nil, e
		}
		data, e := unpack4(raw, p.Pass, true)
		if e != nil {
			return nil, e
		}
		return map[string]any{"library": data, "hash": checksum(raw)}, nil
	// Aunque el campo se llama Path, aquí contiene la huella devuelta por docRead.
	// La ruta procede de chosen. Confirmar que el archivo sigue siendo el mismo
	// antes de convertirlo en destino de los próximos guardados.
	case "docAttach":
		raw, e := readDoc(chosen)
		if e != nil || checksum(raw) != p.Path {
			return nil, staleDoc
		}
		if _, e = unpack4(raw, p.Pass, false); e != nil {
			return nil, e
		}
		activeDoc = documentState{chosen, p.Path, p.Pass}
		chosen = ""
		recentFiles(activeDoc.path)
		return true, nil
	}
	return nil, projectFailure
}
