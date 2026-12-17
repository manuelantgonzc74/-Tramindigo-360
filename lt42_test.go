// Distingue las pruebas de rechazo y cancelación de la prueba real del motor.
// LT42_TEST debe señalar un directorio de ensayo. Sin esa variable se omite la prueba que puede
// descargar Java y LanguageTool.
package main

import (
	"bytes"
	"context"
	"os"
	"path/filepath"
	"testing"
	"time"
)

func TestWrongChecksum42(t *testing.T) {
	dir := t.TempDir()
	file := filepath.Join(dir, "invalid.zip")
	if err := os.WriteFile(file, []byte("invalid"), 0600); err != nil {
		t.Fatal(err)
	}
	if unpack42(dir, file, engine42) == nil {
		t.Fatal("invalid checksum accepted")
	}
}
func TestReal42(t *testing.T) {
	dir := os.Getenv("LT42_TEST")
	if dir == "" {
		t.Skip()
	}
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Minute)
	defer cancel()
	if _, err := os.Stat(java42(dir)); os.IsNotExist(err) {
		if err := install42(ctx, dir, func(s string) { t.Log(s) }); err != nil {
			t.Fatal(err)
		}
	}
	var w worker42
	defer w.close()
	for i := 0; i < 2; i++ {
		text := "😃. La casa son bonito."
		data, err := w.run(ctx, dir, text)
		if err != nil {
			t.Fatal(err)
		}
		v, err := parse42([]string{text}, bytes.NewReader(data))
		if err != nil || len(v) < 2 || v[0].Offset != 12 {
			t.Fatal(v, err)
		}
	}
}

func TestCancel42(t *testing.T) {
	if os.Getenv("GOOS") == "windows" {
		t.Skip()
	}
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	dest := filepath.Join(t.TempDir(), "engine")
	if install42(ctx, dest, func(string) {}) == nil {
		t.Fatal("cancel ignored")
	}
	if _, e := os.Stat(dest); !os.IsNotExist(e) {
		t.Fatal("partial install")
	}
}
