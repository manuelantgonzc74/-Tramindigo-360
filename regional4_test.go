// Comprueba la selección de los recursos regionales de español incrustados al compilar.
package main

import (
	"bytes"
	"compress/gzip"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"testing"
)

func TestRegional(t *testing.T) {
	for i := 0; i <= 11; i++ {
		s, e := regional4([]byte(fmt.Sprintf(`{"locale":%d}`, i)))
		if i == 0 || i == 11 {
			if e == nil {
				t.Fatal("locale")
			}
			continue
		}
		data, e := base64.StdEncoding.DecodeString(s)
		if e != nil {
			t.Fatal(e)
		}
		r, e := gzip.NewReader(bytes.NewReader(data))
		if e != nil {
			t.Fatal(e)
		}
		var parts []string
		if json.NewDecoder(r).Decode(&parts) != nil || len(parts) != 2 || len(parts[1]) < 500000 {
			t.Fatal(i)
		}
		r.Close()
	}
}
