// SPDX-License-Identifier: GPL-3.0-only
// Los ensayos se limitan a perfiles temporales. Ninguno toca novelas o cuentas reales.
package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"testing"
	"time"
)

func profileForTest5(t *testing.T) {
	t.Helper()
	key, doc, selection, interrupted := root, activeDoc, chosen, unclean
	t.Cleanup(func() { root = key; activeDoc = doc; chosen = selection; unclean = interrupted })
	root = t.TempDir()
	activeDoc = documentState{}
	chosen = ""
}

func TestGraphicsFallback5(t *testing.T) {
	profileForTest5(t)
	for i, row := range []struct {
		param, profile string
		painted        bool
	}{
		{"", "WebView2", true},
		{"", "WebView2", false},
		{"", "WebView2-Compatible", false},
		{"", "WebView2", true},
		{"--modo-compatible", "WebView2-Compatible", true},
		{"", "WebView2", true},
	} {
		got, finish := graphicsMode5(root, row.param)
		if got != row.profile {
			t.Fatalf("inicio %d: %s", i, got)
		}
		if row.painted {
			finish()
		}
	}
}

func TestStableSelection5(t *testing.T) {
	rows := []stableRelease5{{"v4.7.2", false, false}, {"v5.0.0", false, false}, {"v6.0.1", true, false}, {"v5.1.0", false, true}, {"v99.01.1", false, false}, {"v8.0.1-beta", false, false}}
	if tag, e := chooseStable5(rows); e != nil || tag != "v5.0.0" {
		t.Fatal(tag, e)
	}
	rows = append(rows, stableRelease5{"v5.10.1", false, false}, stableRelease5{"v5.2.1", false, false})
	if tag, e := chooseStable5(rows); e != nil || tag != "v5.10.1" {
		t.Fatal(tag, e)
	}
	if _, e := chooseStable5(nil); e == nil {
		t.Fatal("canal vacío")
	}
}

func TestRecoveryCopies5(t *testing.T) {
	profileForTest5(t)
	p := filepath.Join(root, "Primera.tramindigo")
	pass := "Clave de prueba 500"
	first := fixture("Original")
	if _, e := writeDoc(documentState{path: p, pass: pass}, first); e != nil {
		t.Fatal(e)
	}
	raw, e := readDoc(p)
	if e != nil {
		t.Fatal(e)
	}
	if _, e = writeDoc(activeDoc, fixture("Revisión")); e != nil {
		t.Fatal(e)
	}
	list, e := listRecovery5()
	if e != nil || len(list) != 1 || !list[0].Encrypted || list[0].Name != filepath.Base(p) {
		t.Fatal(list, e)
	}
	id := list[0].ID
	perform := func(action, id, pass, hash string) (any, error) {
		v, _ := json.Marshal(map[string]string{"id": id, "pass": pass, "hash": hash})
		return call(action, v)
	}
	if _, e := perform("docRecoverPreview5", id, "", ""); e == nil {
		t.Fatal("falta contraseña")
	}
	if _, e := perform("docRecoverPreview5", "../"+id, pass, ""); e == nil {
		t.Fatal("ruta no válida")
	}
	data, e := perform("docRecoverPreview5", id, pass, "")
	if e != nil {
		t.Fatal(e)
	}
	row := data.(map[string]any)
	if !bytes.Equal(row["library"].(json.RawMessage), first) {
		t.Fatal("versión inesperada")
	}
	dest := filepath.Join(root, "Copia.tramindigo")
	chosen = dest
	if _, e := perform("docRecoverAs5", id, pass, "otra"); e == nil {
		t.Fatal("copia diferente")
	}
	chosen = dest
	if _, e := perform("docRecoverAs5", id, pass, row["hash"].(string)); e != nil {
		t.Fatal(e)
	}
	if read, e := readDoc(dest); e != nil || !bytes.Equal(raw, read) || activeDoc.path != p {
		t.Fatal("copia incorrecta", e)
	}
	if e := saveCopy5(dest, []byte("distinta")); e == nil {
		t.Fatal("sobrescritura no permitida")
	}
	if read, e := readDoc(dest); e != nil || !bytes.Equal(raw, read) {
		t.Fatal("no conservada", e)
	}
}

func TestTruncatedHistory5(t *testing.T) {
	profileForTest5(t)
	if e := os.Mkdir(filepath.Join(root, "Historial"), 0700); e != nil {
		t.Fatal(e)
	}
	if e := os.WriteFile(filepath.Join(root, "Historial", "1.json"), []byte("{"), 0600); e != nil {
		t.Fatal(e)
	}
	if _, e := call("version", []byte(`{"rev":1}`)); e == nil {
		t.Fatal("versión truncada")
	}
	if _, e := call("history", []byte("{}")); e != nil {
		t.Fatal("historial no disponible", e)
	}
}

func TestRotatingRecovery5(t *testing.T) {
	profileForTest5(t)
	p := filepath.Join(root, "Novela.tramindigo")
	if _, e := writeDoc(documentState{path: p}, fixture("A")); e != nil {
		t.Fatal(e)
	}
	backup := filepath.Join(root, "Recuperacion", backupPrefix5(p)+".tramindigo")
	for i := 0; i < 9; i++ {
		if _, e := writeDoc(activeDoc, fixture(fmt.Sprint(i))); e != nil {
			t.Fatal(e)
		}
		old := time.Now().Add(-time.Hour)
		if e := os.Chtimes(backup, old, old); e != nil {
			t.Fatal(e)
		}
	}
	list, e := listRecovery5()
	if e != nil || len(list) < 1 || len(list) > 4 {
		t.Fatal(list, e)
	}
	if data, e := readDoc(backup); e != nil {
		t.Fatal(e)
	} else if r, e := unpack4(data, "", false); e != nil || !bytes.Equal(r, fixture("7")) {
		t.Fatal("última copia no recuperada", e)
	}
}

// No corta la alimentación de un dispositivo. Deja temporales abandonados en
// diferentes puntos del guardado y comprueba la relectura tras iniciar otra sesión.
func TestCyclesAndInterruptions5(t *testing.T) {
	if os.Getenv("TRAM_STRESS5") != "1" {
		t.Skip("TRAM_STRESS5=1 para prueba extensa")
	}
	profileForTest5(t)
	p := filepath.Join(root, "Ensayo.tramindigo")
	doc := documentState{path: p}
	for i := 0; i < 1000; i++ {
		data := fixture(fmt.Sprint(i))
		if _, err := writeDoc(doc, data); err != nil {
			t.Fatal(i, err)
		}
		if i%10 == 0 {
			sessionStart()
			temp, err := stageProject5(root, fixture("Pendiente"), "")
			if err != nil {
				t.Fatal(err)
			}
			if i%20 == 0 {
				if err := os.Truncate(temp, 11); err != nil {
					t.Fatal(err)
				}
			}
			sessionStart()
			if !unclean {
				t.Fatal("No se detectó interrupción")
			}
			sessionEnd()
			if err := os.Remove(temp); err != nil {
				t.Fatal(err)
			}
		}
		read, err := readDoc(p)
		if err != nil {
			t.Fatal(i, err)
		}
		loaded, err := unpack4(read, "", false)
		if err != nil || !bytes.Equal(loaded, data) {
			t.Fatal("No se conservó el documento", i, err)
		}
		doc = documentState{path: p, hash: checksum(read)}
	}
}
