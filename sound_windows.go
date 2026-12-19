// Reproducción de avisos en Windows. La cola separa las solicitudes de la interfaz de las llamadas
// a PlaySoundW.
package main

import (
	"encoding/json"
	"golang.org/x/sys/windows"
	"runtime"
	"unsafe"
)

var player = windows.NewLazySystemDLL("winmm.dll").NewProc("PlaySoundW")

type cue struct {
	Kind   string
	Volume int
}

var queue = make(chan cue, 3)

func init() {
	go func() {
		for c := range queue {
			data := melody(c.Kind, c.Volume)
			if len(data) == 0 {
				continue
			}
			// SND_MEMORY | SND_NODEFAULT. La reproducción síncrona vive en su propia goroutine.
			player.Call(uintptr(unsafe.Pointer(&data[0])), 0, 6)
			runtime.KeepAlive(data)
		}
	}()
}

func enqueue(raw json.RawMessage) bool {
	var c cue
	if json.Unmarshal(raw, &c) != nil || c.Volume < 1 || c.Volume > 100 || (c.Kind != "timer" && c.Kind != "victory") {
		return false
	}
	select {
	case queue <- c:
		return true
	default:
		return false
	}
}
