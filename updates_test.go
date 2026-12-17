// Comprueba las reglas de selección y verificación de actualizaciones y las operaciones de
// grabación.
package main

import (
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"net/url"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
)

func TestUpdate373(t *testing.T) {
	if versionCode("v3.10.0") <= versionCode(currentRelease) || versionCode("v4.0.0-alpha.1") != -1 || versionCode("v3.9.0-beta") != -1 {
		t.Fatal("versiones")
	}
	for _, s := range []string{"http://github.com", "https://example.org", "https://github.com.example.org"} {
		u, _ := url.Parse(s)
		if safeRedirect(u) {
			t.Fatal(s)
		}
	}
	body := "contenido"
	a := asset{Name: packageName("v3.8.0", runtime.GOOS, runtime.GOARCH), State: "uploaded", Size: int64(len(body)), Digest: fmt.Sprintf("sha256:%x", sha256.Sum256([]byte(body)))}
	rows := []release{{Tag: "v3.8.0", Assets: []asset{a}}, {Tag: "v3.9.0", Assets: []asset{a}}, {Tag: "v4.0.0-alpha.1"}}
	if chooseRelease(rows).Tag != "v3.8.0" {
		t.Fatal("selección")
	}
	rows[0].Draft = true
	if chooseRelease(rows).Tag != "" {
		t.Fatal("borrador")
	}
	dir := t.TempDir()
	for _, v := range []string{"incom", "contenidoX", "Contenido"} {
		if writePackage(dir, a, strings.NewReader(v)) == nil {
			t.Fatal("paquete incorrecto")
		}
	}
	if files, _ := os.ReadDir(dir); len(files) != 0 {
		t.Fatal("restos")
	}
	if writePackage(dir, a, strings.NewReader(body)) != nil {
		t.Fatal("descarga")
	}
	if b, _ := os.ReadFile(filepath.Join(dir, a.Name)); string(b) != body {
		t.Fatal("paquete")
	}
	if _, err := downloadUpdate([]byte(`{"tag":"v3.7.2"}`)); err == nil {
		t.Fatal("retroceso")
	}
}
func TestRecording373(t *testing.T) {
	previous := root
	root = t.TempDir()
	defer func() { root = previous }()
	if _, err := storeVoice([]byte(""), "wav"); err == nil {
		t.Fatal("vacío")
	}
	raw := append([]byte{26, 69, 223, 163}, make([]byte, 80)...)
	key, e := storeVoice(raw, "webm")
	if e != nil {
		t.Fatal(e)
	}
	p, _ := json.Marshal(map[string]string{"key": key})
	if v, e := voiceFile("voiceRead", p); e != nil || len(v.([]byte)) != len(raw) {
		t.Fatal("lectura")
	}
	if _, e := voiceFile("voiceDelete", p); e != nil {
		t.Fatal(e)
	}
	if _, e := voiceFile("voiceRead", p); e == nil {
		t.Fatal("borrado")
	}
}
