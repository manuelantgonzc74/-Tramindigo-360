// Genera las señales breves de la aplicación a partir del tipo de aviso y su volumen.
// La entrega del audio al reproductor depende de la plataforma.
package main

import (
	"encoding/binary"
	"math"
)

type note struct{ at, hz, duration, gain float64 }

// Síntesis PCM mono, sin archivos externos ni dispositivos de red.
func melody(kind string, volume int) []byte {
	const rate = 44100
	var notes []note
	switch kind {
	case "timer":
		notes = []note{{0, 659.255, 1.1, .67}, {.32, 493.883, 1.45, .8}}
	case "victory":
		notes = []note{{0, 392, .47, .55}, {.13, 493.883, .49, .55}, {.26, 587.33, .54, .6}, {.4, 784, .7, .68}, {.68, 987.77, 1.15, .64}, {.68, 587.33, 1.15, .36}, {.68, 392, 1.15, .38}}
	default:
		return nil
	}
	if volume < 1 || volume > 100 {
		return nil
	}
	data := make([]byte, 44+rate*4)
	copy(data, "RIFF")
	copy(data[8:], "WAVEfmt ")
	copy(data[36:], "data")
	put := func(i, v int) { binary.LittleEndian.PutUint32(data[i:], uint32(v)) }
	put(4, len(data)-8)
	put(16, 16)
	put(20, 0x00010001)
	put(24, rate)
	put(28, rate*2)
	put(32, 0x00100002)
	put(40, len(data)-44)
	for i := 0; i < rate*2; i++ {
		var sample float64
		for _, n := range notes {
			t := float64(i)/rate - n.at
			if t < 0 || t >= n.duration {
				continue
			}
			phase := 2 * math.Pi * t * n.hz
			envelope := math.Min(1, t/.012) * math.Exp(-4*t/n.duration) * math.Min(1, (n.duration-t)/.06)
			sample += n.gain * envelope * (math.Sin(phase) + .24*math.Sin(2*phase) + .09*math.Sin(3*phase))
		}
		binary.LittleEndian.PutUint16(data[44+i*2:], uint16(int16(math.Tanh(sample)*26000*float64(volume)/100)))
	}
	return data
}
