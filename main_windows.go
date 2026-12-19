// Entrada de Windows. Inicializa la biblioteca, abre WebView2 y enlaza las acciones de la interfaz
// con Go.
// El proceso mantiene el estado de la ventana y recibe solicitudes de apertura de archivos
// asociados.
package main

import (
	"crypto/rand"
	_ "embed"
	"encoding/hex"
	"encoding/json"
	"errors"
	wv "github.com/jchv/go-webview2"
	"golang.org/x/sys/windows"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"unsafe"
)

//go:embed editor.html
var html string

func ptr(s string) uintptr { p, _ := windows.UTF16PtrFromString(s); return uintptr(unsafe.Pointer(p)) }
func alert(s string) {
	windows.NewLazySystemDLL("user32.dll").NewProc("MessageBoxW").Call(0, ptr(s), ptr("Tramíndigo"), 0x30)
}
func main() {
	runtime.LockOSThread()
	m, _ := windows.UTF16PtrFromString("Local\\TramíndigoDesktop4")
	lock, e := windows.CreateMutex(nil, false, m)
	if e != nil {
		if e == windows.ERROR_ALREADY_EXISTS && len(os.Args) == 2 && docPath(os.Args[1]) && os.Getenv("LOCALAPPDATA") != "" {
			if atomic(filepath.Join(os.Getenv("LOCALAPPDATA"), "Tramindigo4", "Biblioteca", "Abrir4"), []byte(os.Args[1])) == nil {
				return
			}
		}
		alert("Tramíndigo ya está abierta o no se pudo iniciar.")
		return
	}
	defer windows.CloseHandle(lock)
	base := os.Getenv("LOCALAPPDATA")
	if base == "" {
		alert("No se encontró la carpeta de usuario.")
		return
	}
	root = filepath.Join(base, "Tramindigo4", "Biblioteca")
	if e = migrationBackup(); e != nil {
		alert("No se pudo crear la copia inicial de seguridad. Comprueba los permisos y el espacio disponible. " + e.Error())
		return
	}
	sessionStart()
	arg := ""
	if len(os.Args) == 2 {
		arg = os.Args[1]
	}
	profile, finishStart := graphicsMode5(root, arg)
	if profile == "WebView2-Compatible" {
		// El perfil de recuperación solo cambia la parte gráfica. La biblioteca
		// y los archivos asociados utilizan las rutas habituales.
		os.Setenv("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", "--disable-gpu")
	}
	if docPath(arg) {
		openingPath = arg
	}

	token := make([]byte, 32)
	if _, e = rand.Read(token); e != nil {
		return
	}
	key := hex.EncodeToString(token)
	page, payload46, err := startupPage46(strings.ReplaceAll(html, "PLUMA_TOKEN", key), key)
	if err != nil {
		alert(err.Error())
		return
	}
	w := wv.NewWithOptions(wv.WebViewOptions{AutoFocus: true, DataPath: filepath.Join(base, "Tramindigo4", profile), WindowOptions: wv.WindowOptions{Title: "Tramíndigo 5.0.2 · Código abierto", Center: true, Width: 1150, Height: 760, IconId: 1}})
	if w == nil {
		alert("Comprueba que Microsoft Edge WebView2 esté instalado.")
		return
	}
	defer w.Destroy()
	ready := false
	var screen presentation
	// Comprobar la clave de esta instancia antes de despachar cualquier acción
	// del editor. La clave no es la contraseña de un proyecto.
	w.Bind("plumaAPI", func(secret, action string, payload json.RawMessage) (any, error) {
		if secret != key {
			return nil, errors.New("Acceso denegado")
		}
		switch action {
		case "startupChunk46":
			var i int
			if json.Unmarshal(payload, &i) != nil {
				return nil, errors.New("Índice inválido")
			}
			return readChunk46(payload46, i)
		case "repairPainted5":
			finishStart()
			return true, nil
		case "painted46":
			if ready {
				finishStart()
				if profile == "WebView2-Compatible" {
					screenCall("SetPropW", uintptr(w.Window()), ptr("TramindigoCompatible5"), 1)
				}
				screenCall("SetPropW", uintptr(w.Window()), ptr("TramindigoPainted46"), 1)
			}
			return true, nil
		case "pending4":
			name := filepath.Join(root, "Abrir4")
			if content, err := os.ReadFile(name); err == nil && os.Remove(name) == nil && docPath(string(content)) {
				diskMu.Lock()
				openingPath = string(content)
				diskMu.Unlock()
				return true, nil
			}
			return false, nil
		case "docPick":
			return pickFile(uintptr(w.Window()), payload)
		case "docSelect":
			return nil, projectFailure
		case "voiceBackend":
			return "windows", nil
		case "titleTheme":
			return titleTheme(uintptr(w.Window()), payload)
		case "voiceStart", "voiceStop", "voiceCancel":
			return microphone(action)
		case "repair":
			return true, repairLibrary()
		case "openReleases471":
			// El editor no proporciona rutas, argumentos ni una URL que se pueda cambiar.
			link, err := windows.UTF16PtrFromString("https://github.com/manuelantgonzc74/-Tramindigo-360/releases/latest")
			if err != nil {
				return nil, err
			}
			return true, windows.ShellExecute(windows.Handle(uintptr(w.Window())), nil, link, nil, nil, 1)
		case "manual":
			exe, err := os.Executable()
			if err != nil {
				return nil, err
			}
			path, err := windows.UTF16PtrFromString(filepath.Join(filepath.Dir(exe), "Manual-Tramindigo-5.0.2.pdf"))
			if err != nil {
				return nil, err
			}
			return true, windows.ShellExecute(0, nil, path, nil, nil, 1)
		case "fullscreen":
			var opts struct{ On bool }
			if err := json.Unmarshal(payload, &opts); err != nil {
				return nil, err
			}
			return screen.set(uintptr(w.Window()), opts.On), nil
		case "proof32":
			return proof(payload)
		case "getAudio", "addAudio", "dropAudio":
			return audioFile(action, payload)
		case "sound":
			return enqueue(payload), nil
		case "aiStatus", "aiCancel", "aiModels", "aiChat":
			return assistant(action, payload)
		case "legacy":
			return "", nil
		case "installVerified":
			if !ready {
				return nil, updateError
			}
			if _, err := launchVerified(); err != nil {
				return nil, err
			}
			sessionEnd()
			ready = false
			w.Dispatch(w.Destroy)
			return true, nil
		case "updateFolder":
			return nil, exec.Command(filepath.Join(os.Getenv("WINDIR"), "explorer.exe"), filepath.Join(root, "Actualizaciones")).Start()
		case "folder":
			return nil, exec.Command(filepath.Join(os.Getenv("WINDIR"), "explorer.exe"), root).Start()
		case "ready":
			ready = true
			return true, nil
		case "exit":
			sessionEnd()
			ready = false
			w.Dispatch(w.Destroy)
			return true, nil
		}
		return call(action, payload)
	})
	dll := windows.NewLazySystemDLL("comctl32.dll")
	next := dll.NewProc("DefSubclassProc")
	hook := windows.NewCallback(func(hwnd, msg, wp, lp, id, ref uintptr) uintptr {
		if msg == 0x10 && ready {
			w.Eval("window.closePluma()")
			return 0
		}
		r, _, _ := next.Call(hwnd, msg, wp, lp)
		return r
	})
	dll.NewProc("SetWindowSubclass").Call(uintptr(w.Window()), hook, 1, 0)
	maximizeOnStart(uintptr(w.Window()))
	w.SetHtml(page)
	w.Run()
}

func launchVerified() (*exec.Cmd, error) {
	path, err := prepareInstaller()
	if err != nil {
		return nil, err
	}
	cmd := exec.Command(path)
	cmd.Dir = filepath.Dir(path)
	if err = cmd.Start(); err != nil {
		os.RemoveAll(cmd.Dir)
		return nil, err
	}
	return cmd, nil
}
