// Ejercita la búsqueda de términos en el tesauro integrado para detectar errores de lectura del
// índice.
package main

import (
	"encoding/json"
	"testing"
)

func TestTerms41(t *testing.T) {
	for _, w := range []string{"oscuro", "alegría", "casa"} {
		p, _ := json.Marshal(map[string]string{"word": w})
		v, e := lookup41(p)
		if e != nil || len(v) == 0 {
			t.Fatal(w, e)
		}
		t.Log(w, len(v))
	}
}
