// Prueba la lectura y escritura directa de archivos de novela y la detección de cambios ajenos a
// la sesión.
package main

import (
	"bytes"
	"encoding/json"
	"os"
	"path/filepath"
	"testing"
)

func TestDirectFile(t *testing.T) {
	old, oldDoc := root, activeDoc
	defer func() { root = old; activeDoc = oldDoc }()
	root = t.TempDir()
	lib := json.RawMessage(`{"id":0,"books":[{"index":0,"goal":10,"title":"Novela","lists":[[{"title":"Uno","body":"La orilla","note":""}],[],[],[],[]]}]}`)
	path := filepath.Join(root, "Cetrácaris.tramindigo")
	key := "clave de prueba"
	if _, e := writeDoc(documentState{path: path, pass: key}, lib); e != nil {
		t.Fatal(e)
	}
	if _, e := writeDoc(documentState{path: path}, lib); e == nil {
		t.Fatal("overwrite")
	}
	first, _ := readDoc(path)
	revised := bytes.Replace(lib, []byte("orilla"), []byte("playa"), 1)
	if _, e := writeDoc(activeDoc, revised); e != nil {
		t.Fatal(e)
	}
	raw, _ := readDoc(path)
	if out, e := unpack4(raw, key, false); e != nil || !bytes.Equal(out, revised) {
		t.Fatal("reopen", e)
	}
	if _, e := unpack4(raw, "", false); e == nil {
		t.Fatal("lost encryption")
	}
	backups, _ := filepath.Glob(filepath.Join(root, "Recuperacion", "*.tramindigo"))
	if len(backups) != 1 {
		t.Fatal("backup")
	}
	prev, _ := os.ReadFile(backups[0])
	if !bytes.Equal(prev, first) {
		t.Fatal("previous")
	}
	if e := os.WriteFile(path, first, 0600); e != nil {
		t.Fatal(e)
	}
	if _, e := writeDoc(activeDoc, lib); e != staleDoc {
		t.Fatal("external change")
	}
	if s, _ := readDoc(path); !bytes.Equal(s, first) {
		t.Fatal("conflict")
	}
}
