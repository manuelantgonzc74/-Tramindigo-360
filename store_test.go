package main

import (
	"encoding/json"
	"os"
	"path/filepath"

	"testing"
)

func fixture(title string) []byte {
	return []byte(`{"id":0,"books":[{"title":"` + title + `","index":0,"goal":500,"lists":[[{"title":"Ámbar","body":"","note":""}],[],[],[],[]]}]}`)
}
func saveSample(t *testing.T, data []byte, rev int64) (any, error) {
	p, _ := json.Marshal(map[string]any{"library": json.RawMessage(data), "rev": rev})
	return call("save", p)
}
func TestDisk(t *testing.T) {
	root = t.TempDir()
	first, next := fixture("María"), fixture("María y el mar")
	if _, e := saveSample(t, first, 0); e != nil {
		t.Fatal(e)
	}
	row, e := call("load", []byte("{}"))
	if e != nil || row.(map[string]any)["rev"] != diskRev(first) {
		t.Fatal(row, e)
	}
	if _, e := saveSample(t, next, diskRev(first)); e != nil {
		t.Fatal(e)
	}
	stale, e := saveSample(t, fixture("Atrasada"), diskRev(first))
	if e != nil || stale.(map[string]any)["conflict"] != true {
		t.Fatal(stale, e)
	}
	if _, e = saveSample(t, []byte(`{"books":[{}]}`), diskRev(next)); e == nil {
		t.Fatal("incomplete save accepted")
	}
	vs, e := versions()
	if e != nil || len(vs) != 1 {
		t.Fatal(vs, e)
	}
	payload, _ := json.Marshal(vs[0])
	v, e := call("version", payload)
	if e != nil || string(v.(json.RawMessage)) != string(first) {
		t.Fatal(v, e)
	}
	data, _ := os.ReadFile(filepath.Join(root, "Biblioteca.json"))
	if string(data) != string(next) {
		t.Fatal(string(data))
	}
}
func TestFailedBackup(t *testing.T) {
	root = t.TempDir()
	first := fixture("Primera")
	if _, e := saveSample(t, first, 0); e != nil {
		t.Fatal(e)
	}
	history := filepath.Join(root, "Historial")
	if e := os.Rename(history, history+"-anterior"); e != nil {
		t.Fatal(e)
	}
	if e := os.WriteFile(history, []byte("ocupado"), 0600); e != nil {
		t.Fatal(e)
	}
	if _, e := saveSample(t, fixture("Segunda"), diskRev(first)); e == nil {
		t.Fatal("expected failure")
	}
	data, _ := os.ReadFile(filepath.Join(root, "Biblioteca.json"))
	if string(data) != string(first) {
		t.Fatal("lost original")
	}
}
func TestRepair(t *testing.T) {
	root = t.TempDir()
	example := fixture("Reparada")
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
