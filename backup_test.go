// Comprueba la copia inicial de migración para preservar la biblioteca al cambiar de versión.
package main

import (
	"bytes"
	"os"
	"path/filepath"
	"testing"
)

func TestMigration(t *testing.T) {
	root = t.TempDir()
	if e := migrationBackup(); e != nil {
		t.Fatal(e)
	}
	p := filepath.Join(root, "Biblioteca.json")
	raw := fixture("Ámbar")
	if e := atomic(p, raw); e != nil {
		t.Fatal(e)
	}
	if e := migrationBackup(); e != nil {
		t.Fatal(e)
	}
	if e := atomic(p, bytes.ReplaceAll(raw, []byte("Ámbar"), []byte("Otro"))); e != nil {
		t.Fatal(e)
	}
	if e := migrationBackup(); e != nil {
		t.Fatal(e)
	}
	v, e := os.ReadFile(filepath.Join(root, "Respaldo-inicial-3.5.0.json"))
	if e != nil || !bytes.Equal(v, raw) {
		t.Fatal("respaldo inicial alterado")
	}
}
