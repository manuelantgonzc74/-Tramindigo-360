// Comprueba los límites de pantalla completa y la recuperación de la posición de ventana previa en
// Windows.
package main

import (
	"golang.org/x/sys/windows"
	"runtime"
	"testing"
	"unsafe"
)

func TestDesktop(t *testing.T) {
	runtime.LockOSThread()
	defer runtime.UnlockOSThread()
	class := windows.StringToUTF16Ptr("STATIC")
	var pin runtime.Pinner
	pin.Pin(class)
	defer pin.Unpin()
	h := screenCall("CreateWindowExW", 0, uintptr(unsafe.Pointer(class)), 0, 0x10cf0000, 30, 40, 780, 510, 0, 0, 0, 0)
	if h == 0 {
		t.Fatal("window")
	}
	defer screenCall("DestroyWindow", h)
	rect := new(screenRect)
	pin.Pin(rect)
	get := func() screenRect { screenCall("GetWindowRect", h, uintptr(unsafe.Pointer(rect))); return *rect }
	var s presentation
	for _, mode := range []uintptr{1, 3} {
		if mode == 3 {
			maximizeOnStart(h)
			if screenCall("IsZoomed", h) == 0 {
				t.Fatal("not maximized")
			}
		} else {
			screenCall("ShowWindow", h, mode)
		}
		before := get()
		if !s.set(h, true) {
			t.Fatal("enter")
		}
		full := get()
		if full.Left != 0 || full.Top != 0 || full.Right != int32(screenCall("GetSystemMetrics", 0)) || full.Bottom != int32(screenCall("GetSystemMetrics", 1)) {
			t.Fatal("bounds", full)
		}
		if !s.set(h, false) || before != get() {
			t.Fatal("restore", mode, before, get())
		}
		t.Log(mode, before, full, get())
	}
}
