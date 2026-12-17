// Selector de archivos de Windows. La estructura que recibe comdlg32 debe mantener la disposición
// de campos de la API nativa.
package main

import (
	"encoding/json"
	"golang.org/x/sys/windows"
	"runtime"
	"strings"
	"syscall"
	"unsafe"
)

type nativePicker struct {
	Size                           uint32
	Owner, Instance                uintptr
	Filter, Custom                 *uint16
	CustomLen, Index               uint32
	File                           *uint16
	Max                            uint32
	Title                          *uint16
	MaxTitle                       uint32
	Initial, Caption               *uint16
	Flags                          uint32
	Offset, Ext                    uint16
	Default                        *uint16
	Data, Hook, Template, Reserved uintptr
	Reserved2, Extra               uint32
}

func pickFile(owner uintptr, payload json.RawMessage) (any, error) {
	var opts struct {
		Save bool
		Name string
	}
	if json.Unmarshal(payload, &opts) != nil {
		return nil, projectFailure
	}
	buf := make([]uint16, 32768)
	filter := syscall.StringToUTF16("Tramíndigo (*.tramindigo)|*.tramindigo||")
	for i, c := range filter {
		if c == '|' {
			filter[i] = 0
		}
	}
	suffix, _ := windows.UTF16PtrFromString("tramindigo")
	o := nativePicker{Owner: owner, Filter: &filter[0], File: &buf[0], Max: uint32(len(buf)), Flags: 0x80000 | 0x800 | 8 | 4, Default: suffix, Index: 1}
	o.Size = uint32(unsafe.Sizeof(o))
	name := "GetOpenFileNameW"
	if opts.Save {
		name = "GetSaveFileNameW"
		safe := strings.Map(func(c rune) rune {
			if c < 32 || strings.ContainsRune("/\\:*?\"<>|", c) {
				return '_'
			}
			return c
		}, opts.Name)
		if len(safe) > 160 {
			safe = "Novela"
		}
		copy(buf, syscall.StringToUTF16(safe+".tramindigo"))
		o.Flags |= 2
	} else {
		o.Flags |= 0x1000
	}
	ok, _, _ := windows.NewLazySystemDLL("comdlg32.dll").NewProc(name).Call(uintptr(unsafe.Pointer(&o)))
	runtime.KeepAlive(o)
	if ok == 0 {
		return false, nil
	}
	diskMu.Lock()
	defer diskMu.Unlock()
	chosen = windows.UTF16ToString(buf)
	return true, nil
}
