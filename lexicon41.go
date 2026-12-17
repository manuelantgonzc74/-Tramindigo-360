// Consulta local de sinónimos. El índice del tesauro se construye bajo demanda y se comparte entre
// consultas.
package main

import (
	_ "embed"
	"encoding/json"
	"strings"
	"sync"
)

//go:embed thesaurus.dat
var rawThesaurus string
var loadThesaurus = sync.OnceValue(func() map[string][]string {
	var b strings.Builder
	for i := 0; i < len(rawThesaurus); i++ {
		b.WriteRune(rune(rawThesaurus[i]))
	}
	terms := map[string][]string{}
	var k string
	for _, l := range strings.Split(b.String(), "\n") {
		s := strings.Split(strings.TrimSpace(l), "|")
		if len(s) < 2 {
			continue
		}
		if s[0] == "-" {
			terms[k] = append(terms[k], s[1:]...)
		} else {
			k = strings.ToLower(s[0])
		}
	}
	return terms
})

func lookup41(p json.RawMessage) ([]string, error) {
	var v struct{ Word string }
	if json.Unmarshal(p, &v) != nil || len(v.Word) > 180 {
		return nil, projectFailure
	}
	return loadThesaurus()[strings.ToLower(strings.TrimSpace(v.Word))], nil
}
