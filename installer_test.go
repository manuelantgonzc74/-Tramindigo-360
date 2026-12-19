// Comprueba las condiciones de aceptación de un paquete de actualización antes de utilizar el
// instalador.
package main

import (
	"archive/zip"
	"bytes"
	"crypto/sha256"
	"fmt"
	"testing"
)

func TestVerifiedInstaller(t *testing.T) {
	const tag = "v3.9.9"
	const name = "Instalar-Tramindigo-3.9.9.exe"
	for _, tc := range []struct {
		names []string
		ok    bool
	}{
		{[]string{name, "Manual.pdf"}, true}, {[]string{name, name}, false}, {[]string{"other.exe"}, false}, {[]string{"nested/" + name}, false},
	} {
		var b bytes.Buffer
		z := zip.NewWriter(&b)
		for _, s := range tc.names {
			w, e := z.Create(s)
			if e != nil {
				t.Fatal(e)
			}
			w.Write([]byte("MZsimulated"))
		}
		if e := z.Close(); e != nil {
			t.Fatal(e)
		}
		a := asset{Name: packageName(tag, "windows", "amd64"), Size: int64(b.Len()), Digest: fmt.Sprintf("sha256:%x", sha256.Sum256(b.Bytes()))}
		v, e := unpackInstaller(b.Bytes(), a, tag)
		if (e == nil) != tc.ok || tc.ok && string(v) != "MZsimulated" {
			t.Fatal(tc, e)
		}
		b.Bytes()[0] ^= 1
		if _, e = unpackInstaller(b.Bytes(), a, tag); e == nil {
			t.Fatal("modified package")
		}
	}
}
