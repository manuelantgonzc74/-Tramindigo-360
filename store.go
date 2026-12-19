// Persistencia de la biblioteca. El núcleo comprueba la revisión y conserva el historial antes de
// reemplazar los datos.
// Las escrituras de archivos independientes tienen su propio control de cambios en document.go.
package main

import (
	"bytes"
	"crypto/sha256"
	_ "embed"
	"encoding/binary"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

// El trabajador de síntesis solo procede del paquete verificado al compilar.
// Esta operación no acepta rutas, direcciones de red ni palabras de la novela.
//
//go:embed readerEngine502.txt
var readerEngine502 string

var root string
var diskMu sync.Mutex

// Content-based revision survives restarts and fits exactly in JS Numbers.
// diskRev reserva el cero para datos vacíos. Los 52 bits del resumen más uno
// caben en un entero exacto de JavaScript. Es un indicador de cambios, no una firma.
func diskRev(data []byte) int64 {
	if len(data) == 0 {
		return 0
	}
	sum := sha256.Sum256(data)
	return int64(binary.BigEndian.Uint64(sum[:])>>12) + 1
}

// atomic escribe el temporal en el directorio de destino para que el cambio
// de nombre no cruce sistemas de archivos. Sincroniza y cierra antes de sustituir.
func atomic(path string, data []byte) error {
	f, e := os.CreateTemp(filepath.Dir(path), ".pluma-*")
	if e != nil {
		return e
	}
	defer os.Remove(f.Name())
	_, e = f.Write(data)
	if e == nil {
		e = f.Sync()
	}
	c := f.Close()
	if e != nil {
		return e
	}
	if c != nil {
		return c
	}
	// Evitar publicar como definitivo un temporal ilegible o incompleto.
	if strings.HasSuffix(path, ".json") || docPath(path) {
		if e = verifyFile5(f.Name(), data); e != nil {
			return e
		}
	}
	if e = os.Rename(f.Name(), path); e != nil {
		return e
	}
	syncDir5(filepath.Dir(path))
	return nil
}

type Version struct {
	Rev     int64  `json:"rev"`
	Created string `json:"created"`
}

func versions() ([]Version, error) {
	files, e := os.ReadDir(filepath.Join(root, "Historial"))
	if e != nil {
		return nil, e
	}
	out := []Version{}
	for _, f := range files {
		n, e := strconv.ParseInt(f.Name()[:len(f.Name())-len(filepath.Ext(f.Name()))], 10, 64)
		if e == nil && f.Type().IsRegular() && f.Name() == fmt.Sprint(n, ".json") {
			out = append(out, Version{n, time.UnixMilli(n).UTC().Format("2006-01-02 15:04:05")})
		}
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Rev > out[j].Rev })
	return out, nil
}
func call(action string, payload json.RawMessage) (any, error) {
	// La constancia identifica solo el texto recibido. No autentica al autor.
	if action == "hash52" {
		var in struct{ Text string }
		if json.Unmarshal(payload, &in) != nil || len(in.Text) == 0 || len(in.Text) > 16<<20 {
			return nil, errors.New("texto no válido")
		}
		return fmt.Sprintf("%x", sha256.Sum256([]byte(in.Text))), nil
	}
	if action == "readerEngine502" {
		return readerEngine502, nil
	}
	if action == "typeface47" {
		return typeface47(payload)
	}
	if action == "motor42" {
		return motor42(payload)
	}
	if action == "thesaurus41" {
		return lookup41(payload)
	}
	if action == "updatePrefs501" {
		return readPrefs501()
	}
	if action == "saveUpdatePrefs501" {
		return writePrefs501(payload)
	}
	if action == "stableStart501" {
		return stableDesktop501.start(), nil
	}
	if action == "stablePoll501" {
		return stableDesktop501.poll(), nil
	}
	if action == "stableInfo" {
		return stableInfo()
	}
	if action == "regional4" {
		return regional4(payload)
	}
	if action == "downloadUpdate" || action == "updateStatus" || action == "updates" {
		return nil, errors.New("Usa la página oficial de versiones para descargar")
	}
	if action == "voiceRead" || action == "voiceWrite" || action == "voiceDelete" {
		return voiceFile(action, payload)
	}
	diskMu.Lock()
	defer diskMu.Unlock()
	if strings.HasPrefix(action, "doc") {
		return documentAction(action, payload)
	}
	if strings.HasPrefix(action, "project") {
		return project4(action, payload)
	}
	var p struct {
		ForceBackup bool
		Library     json.RawMessage
		Rev         int64
	}
	if e := json.Unmarshal(payload, &p); e != nil {
		return nil, e
	}
	history := filepath.Join(root, "Historial")
	if e := os.MkdirAll(history, 0700); e != nil {
		return nil, e
	}
	path := filepath.Join(root, "Biblioteca.json")
	old, e := os.ReadFile(path)
	if e != nil && !os.IsNotExist(e) {
		return nil, e
	}

	if e == nil && !validLibrary(old) {
		return nil, errors.New("Biblioteca dañada")
	}
	switch action {
	case "load":
		if len(old) == 0 {
			snapshots, err := versions()
			if err != nil || len(snapshots) > 0 {
				return nil, errors.New("Falta la biblioteca")
			}
		}
		if len(old) > 0 && !validLibrary(old) {
			return nil, errors.New("Biblioteca dañada")
		}
		return map[string]any{"content": string(old), "rev": diskRev(old)}, nil
	case "history":
		return versions()
	case "version":
		// El transporte no puede enviar JSON truncado. Devolver un error recuperable.
		v, e := readHistory5(p.Rev)
		if e != nil {
			return nil, e
		}
		return json.RawMessage(v), nil
	case "save":
		if !validLibrary(p.Library) {
			return nil, errors.New("Datos incompletos")
		}
		if p.Rev != diskRev(old) {
			return map[string]any{"conflict": true}, nil
		}
		var prefs struct {
			Portable4     bool
			BackupMinutes int
			BackupCount   int
		}
		if err := json.Unmarshal(p.Library, &prefs); err != nil {
			return nil, err
		}
		if prefs.BackupMinutes < 1 || prefs.BackupMinutes > 60 {
			prefs.BackupMinutes = 15
		}
		if prefs.BackupCount < 5 || prefs.BackupCount > 100 {
			prefs.BackupCount = 30
		}
		list, e := versions()
		if e != nil {
			return nil, e
		}
		now := time.Now().UnixMilli()
		// Si queda historial, una biblioteca ausente podría necesitar recuperación.
		// No tratarla como una instalación nueva.
		if len(old) == 0 && len(list) > 0 {
			return map[string]any{"conflict": true}, nil
		}
		if len(list) > 0 && now <= list[0].Rev {
			now = list[0].Rev + 1
		}
		snapshot := len(old) > 0 && !bytes.Equal(old, p.Library) && (p.ForceBackup || len(list) == 0 || now-list[0].Rev >= int64(prefs.BackupMinutes)*60000)
		if snapshot {
			if e = atomic(filepath.Join(history, fmt.Sprint(now, ".json")), old); e != nil {
				return nil, e
			}
		}
		// A single commit point. Per-book JSON is produced on explicit export only.
		if !bytes.Equal(old, p.Library) {
			if e = atomic(path, p.Library); e != nil {
				return nil, e
			}
		}
		if snapshot && len(list) >= prefs.BackupCount {
			for _, v := range list[prefs.BackupCount-1:] {
				os.Remove(filepath.Join(history, fmt.Sprint(v.Rev, ".json")))
			}
		}
		if prefs.Portable4 && !autoProject(p.Library, prefs.BackupMinutes) {
			return map[string]any{"rev": diskRev(p.Library), "copyFailed": true}, nil
		}
		return map[string]int64{"rev": diskRev(p.Library)}, nil
	}
	return nil, errors.New("Acción desconocida")
}

// La recuperación solo se ofrece a petición del usuario. Conserva el original.
// repairLibrary descarta copias ilegibles y conserva los bytes del original
// dañado antes de sustituirlo por una versión válida del historial.
func repairLibrary() error {
	diskMu.Lock()
	defer diskMu.Unlock()
	path := filepath.Join(root, "Biblioteca.json")
	old, e := os.ReadFile(path)
	if e != nil && !os.IsNotExist(e) {
		return e
	}
	if validLibrary(old) {
		return errors.New("La biblioteca es legible")
	}
	list, e := versions()
	if e != nil {
		return e
	}
	for _, v := range list {
		backup, e := readHistory5(v.Rev)
		if e != nil {
			continue
		}
		if len(old) > 0 {
			if e = atomic(filepath.Join(root, fmt.Sprintf("Original-%d.json", time.Now().UnixNano())), old); e != nil {
				return e
			}
		}
		return atomic(path, backup)
	}
	return errors.New("No hay versiones disponibles")
}

func validLibrary(data []byte) bool {
	type Item struct {
		Title, Body, Note *string
		Drafts            []struct{ Name, At, HTML *string }
		Scenes            []struct {
			Title, Body, Date *string
			Stage             *int
		}
	}
	var lib struct {
		Id    *int
		Books []struct {
			Index *int
			Title *string
			Goal  *float64
			Lists [][]Item
		}
	}
	if json.Unmarshal(data, &lib) != nil || lib.Id == nil || *lib.Id < 0 || *lib.Id >= len(lib.Books) {
		return false
	}
	for _, b := range lib.Books {
		if b.Title == nil || b.Goal == nil || b.Index == nil || len(b.Lists) != 5 || *b.Index < 0 || *b.Index >= len(b.Lists[0]) {
			return false
		}
		for _, group := range b.Lists {
			if group == nil {
				return false
			}
			for _, c := range group {
				if c.Title == nil || c.Body == nil || c.Note == nil {
					return false
				}
				for _, d := range c.Drafts {
					if d.Name == nil || d.At == nil || d.HTML == nil {
						return false
					}
				}
				for _, s := range c.Scenes {
					if s.Title == nil || s.Body == nil || s.Date == nil || s.Stage == nil || *s.Stage < 0 || *s.Stage > 2 {
						return false
					}
				}
			}
		}
	}
	return true
}

// Preserve the first valid library seen by 3.5.0 independently of rolling history.
func migrationBackup() error {
	path := filepath.Join(root, "Respaldo-inicial-3.5.0.json")
	if _, e := os.Stat(path); !os.IsNotExist(e) {
		return e
	}
	raw, e := os.ReadFile(filepath.Join(root, "Biblioteca.json"))
	if os.IsNotExist(e) {
		return nil
	}
	if e != nil {
		return e
	}
	if !validLibrary(raw) {
		return nil
	}
	return atomic(path, raw)
}

// Rechazar directorios, enlaces y versiones truncadas tanto al revisar como al reparar.
func readHistory5(rev int64) ([]byte, error) {
	path := filepath.Join(root, "Historial", fmt.Sprint(rev, ".json"))
	st, e := os.Lstat(path)
	if e != nil || !st.Mode().IsRegular() {
		return nil, projectFailure
	}
	raw, e := os.ReadFile(path)
	if e != nil || !validLibrary(raw) {
		return nil, errors.New("La versión del historial está dañada")
	}
	return raw, nil
}
