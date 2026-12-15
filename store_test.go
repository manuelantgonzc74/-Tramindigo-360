package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestDisk(t *testing.T) {
	root = t.TempDir()
	for _, name := range []string{"María", "María y el mar"} {
		if _, err := call("save", json.RawMessage(`{"library":{"books":[{"title":"`+name+`"}]}}`)); err != nil {
			t.Fatal(err)
		}
	}
	vs, e := versions()
	if e != nil || len(vs) != 1 {
		t.Fatal(vs, e)
	}
	v, e := call("version", []byte(`{"rev":`+filepath.Base(filepath.Join("", "0"))+`}`))
	_ = v
	if e == nil {
		t.Fatal()
	}
	payload, _ := json.Marshal(vs[0])
	v, e = call("version", payload)
	if e != nil || string(v.(json.RawMessage)) != `{"books":[{"title":"María"}]}` {
		t.Fatal(v, e)
	}
	for _, path := range []string{"Biblioteca.json", "Novelas/001/Novela.json"} {
		data, e := os.ReadFile(filepath.Join(root, path))
		if e != nil || !strings.Contains(string(data), "María y el mar") {
			t.Fatal(string(data), e)
		}
	}
}
func TestRepair(t *testing.T) {
	root = t.TempDir()
	example := []byte(`{"books":[{"index":0,"lists":[[{}],[],[],[],[]]}],"id":0}`)
	h := filepath.Join(root, "Historial")
	os.MkdirAll(h, 0700)
	os.WriteFile(filepath.Join(h, "100.json"), example, 0600)
	os.WriteFile(filepath.Join(h, "200.json"), []byte("corrupto"), 0600)
	path := filepath.Join(root, "Biblioteca.json")
	os.WriteFile(path, []byte("dañada"), 0600)
	if err := repairLibrary(); err != nil {
		t.Fatal(err)
	}
	data, _ := os.ReadFile(path)
	if string(data) != string(example) {
		t.Fatal("restauración")
	}
	originals, _ := filepath.Glob(filepath.Join(root, "Original-*.json"))
	if len(originals) != 1 || repairLibrary() == nil {
		t.Fatal("protección original")
	}
}
