//go:build !windows

// Entrada del núcleo para Linux y macOS. Recibe la carpeta de datos y, opcionalmente, una novela
// que abrir.
// Electron intercambia mensajes JSON por las tuberías del proceso. Los diagnósticos se envían a la
// salida de errores.
package main

import (
	_ "embed"
	"encoding/json"
	"fmt"
	"os"
	"runtime"
	"strings"
)

//go:embed editor.html
var pageHTML string

// handle recibe las acciones reenviadas por Electron a través de la entrada
// estándar. Las operaciones compartidas con Windows se delegan en call.
func handle(a string, p json.RawMessage) (any, error) {
	switch a {
	case "page":
		platform := "Linux x64"
		if runtime.GOOS == "darwin" {
			platform = "macOS Intel"
			if runtime.GOARCH == "arm64" {
				platform = "macOS Apple Silicon"
			}
		}
		return strings.NewReplacer("Windows x64", platform, "WebView2", "Electron").Replace(pageHTML), nil
	case "repair":
		return true, repairLibrary()
	case "proof32":
		return proof(p)
	case "getAudio", "addAudio", "dropAudio":
		return audioFile(a, p)
	case "sound":
		var v struct {
			Kind   string
			Volume int
		}
		if e := json.Unmarshal(p, &v); e != nil {
			return nil, e
		}
		return melody(v.Kind, v.Volume), nil
	case "aiStatus", "aiCancel", "aiModels", "aiChat":
		return assistant(a, p)
	case "legacy":
		return "", nil
	}
	return call(a, p)
}
func main() {
	if len(os.Args) < 2 {
		return
	}
	root = os.Args[1]
	if e := migrationBackup(); e != nil {
		fmt.Fprintln(os.Stderr, e)
		return
	}
	sessionStart()
	if len(os.Args) == 3 {
		openingPath = os.Args[2]
	}
	in := json.NewDecoder(os.Stdin)
	out := json.NewEncoder(os.Stdout)
	for {
		var msg struct {
			ID     int
			Action string
			Data   json.RawMessage
		}
		if in.Decode(&msg) != nil {
			return
		}
		if msg.Action == "sessionEnd" {
			sessionEnd()
			return
		}
		v, e := handle(msg.Action, msg.Data)
		reply := map[string]any{"id": msg.ID, "value": v}
		if e != nil {
			reply["error"] = e.Error()
		}
		if out.Encode(reply) != nil {
			return
		}
	}
}
