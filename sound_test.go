// Comprueba las melodías generadas por el núcleo sin depender del reproductor de Windows.
package main

import (
	"bytes"
	"encoding/binary"
	"os"
	"path/filepath"
	"testing"
)

func TestMelodies(t *testing.T) {
	var prev []byte
	for _, kind := range []string{"timer", "victory"} {
		wav := melody(kind, 70)
		if string(wav[:4]) != "RIFF" || int(binary.LittleEndian.Uint32(wav[40:])) != len(wav)-44 || bytes.Equal(prev, wav) || bytes.Equal(wav, melody(kind, 30)) || len(melody(kind, 0)) > 0 {
			t.Fatal(kind)
		}
		prev = wav
		if dir := os.Getenv("TRAMINDIGO_WAV"); dir != "" {
			if err := os.WriteFile(filepath.Join(dir, kind+".wav"), wav, 0644); err != nil {
				t.Fatal(err)
			}
		}
	}
}
