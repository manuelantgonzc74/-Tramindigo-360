package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"time"
)

var root string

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
	return os.Rename(f.Name(), path)
}

type Library struct {
	Books []json.RawMessage `json:"books"`
	Id    int               `json:"id"`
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
		if e == nil && f.Name() == fmt.Sprint(n, ".json") {
			out = append(out, Version{n, time.UnixMilli(n).UTC().Format("2006-01-02 15:04:05")})
		}
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Rev > out[j].Rev })
	return out, nil
}
func call(action string, payload json.RawMessage) (any, error) {
	var p struct {
		Library json.RawMessage
		Rev     int64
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
	var prev Library
	if e == nil && (json.Unmarshal(old, &prev) != nil || len(prev.Books) == 0) {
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
		return map[string]any{"content": string(old), "rev": 0}, nil
	case "history":
		return versions()
	case "version":
		v, e := os.ReadFile(filepath.Join(history, fmt.Sprint(p.Rev, ".json")))
		return json.RawMessage(v), e
	case "save":
		var lib Library
		if json.Unmarshal(p.Library, &lib) != nil || len(lib.Books) == 0 {
			return nil, errors.New("Datos incompletos")
		}
		list, e := versions()
		if e != nil {
			return nil, e
		}
		now := time.Now().UnixMilli()
		if len(old) > 0 && !bytes.Equal(old, p.Library) && (len(list) == 0 || now-list[0].Rev >= 900000) {
			if e = atomic(filepath.Join(history, fmt.Sprint(now, ".json")), old); e != nil {
				return nil, e
			}
			if len(list) >= 30 {
				for _, v := range list[29:] {
					os.Remove(filepath.Join(history, fmt.Sprint(v.Rev, ".json")))
				}
			}
		}
		for i, book := range lib.Books {
			folder := filepath.Join(root, "Novelas", fmt.Sprintf("%03d", i+1))
			file := filepath.Join(folder, "Novela.json")
			if i < len(prev.Books) && bytes.Equal(book, prev.Books[i]) {
				if _, e = os.Stat(file); e == nil {
					continue
				}
			}
			if e = os.MkdirAll(folder, 0700); e != nil {
				return nil, e
			}
			if e = atomic(file, book); e != nil {
				return nil, e
			}
		}
		if e = atomic(path, p.Library); e != nil {
			return nil, e
		}
		return map[string]int64{"rev": p.Rev + 1}, nil
	}
	return nil, errors.New("Acción desconocida")
}

// La recuperación solo se ofrece a petición del usuario. Conserva el original.
func repairLibrary() error {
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
		backup, e := os.ReadFile(filepath.Join(root, "Historial", fmt.Sprint(v.Rev, ".json")))
		if e != nil || !validLibrary(backup) {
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
	var lib Library
	if json.Unmarshal(data, &lib) != nil || len(lib.Books) == 0 || lib.Id < 0 || lib.Id >= len(lib.Books) {
		return false
	}
	for _, raw := range lib.Books {
		var b struct {
			Index int
			Lists [][]json.RawMessage
		}
		if json.Unmarshal(raw, &b) != nil || len(b.Lists) != 5 || b.Index < 0 || b.Index >= len(b.Lists[0]) {
			return false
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
