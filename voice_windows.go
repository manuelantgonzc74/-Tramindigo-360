// Grabación mediante MCI y ajuste de la barra de título mediante DWM.
// El cambio de apariencia puede fallar aunque la grabación funcione correctamente.
package main

import (
	"encoding/json"
	"errors"
	"golang.org/x/sys/windows"
	"os"
	"sync"
	"unsafe"
)

var mciSend = windows.NewLazySystemDLL("winmm.dll").NewProc("mciSendStringW")
var micMu sync.Mutex
var micOpen bool

func mci(command string) error {
	s, e := windows.UTF16PtrFromString(command)
	if e != nil {
		return e
	}
	result, _, _ := mciSend.Call(uintptr(unsafe.Pointer(s)), 0, 0, 0)
	if result != 0 {
		return errors.New("Comprueba el micrófono y sus permisos")
	}
	return nil
}

func microphone(action string) (any, error) {
	micMu.Lock()
	defer micMu.Unlock()
	if action == "voiceStart" {
		if micOpen {
			return nil, invalidVoice
		}
		if err := mci("open new type waveaudio alias tramvoice"); err != nil {
			return nil, err
		}
		for _, cmd := range []string{
			"set tramvoice time format milliseconds",
			"set tramvoice format tag pcm channels 1 samplespersec 16000 bitspersample 16 alignment 2 bytespersec 32000",
			"record tramvoice to 180000",
		} {
			if err := mci(cmd); err != nil {
				mci("close tramvoice")
				return nil, err
			}
		}
		micOpen = true
		return true, nil
	}
	if !micOpen {
		return nil, invalidVoice
	}
	if action == "voiceCancel" {
		micOpen = false
		return true, mci("close tramvoice")
	}
	if err := mci("stop tramvoice"); err != nil {
		return nil, err
	}
	folder, err := os.MkdirTemp("", "tram-voice-")
	if err != nil {
		return nil, err
	}
	defer os.RemoveAll(folder)
	path := folder + "\\nota.wav"
	if err = mci("save tramvoice \"" + path + "\""); err != nil {
		return nil, err
	}
	audio, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	key, err := storeVoice(audio, "wav")
	if err == nil {
		mci("close tramvoice")
		micOpen = false
	}
	return key, err
}

func titleTheme(hwnd uintptr, p json.RawMessage) (bool, error) {
	var opts struct{ Dark bool }
	if err := json.Unmarshal(p, &opts); err != nil {
		return false, err
	}
	var dark uint32
	if opts.Dark {
		dark = 1
	}
	proc := windows.NewLazySystemDLL("dwmapi.dll").NewProc("DwmSetWindowAttribute")
	for _, id := range []uintptr{20, 19} {
		r, _, _ := proc.Call(hwnd, id, uintptr(unsafe.Pointer(&dark)), 4)
		if r == 0 {
			return true, nil
		}
	}
	return false, nil
}
