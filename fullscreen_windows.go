// Control de la ventana de Windows. Conserva el estilo y la posición para poder salir del modo de
// concentración.
// Las llamadas a user32 trabajan con el identificador nativo de la ventana de WebView2.
package main

import (
	"golang.org/x/sys/windows"
	"runtime"
	"unsafe"
)

type screenRect struct{ Left, Top, Right, Bottom int32 }
type placement struct {
	Size, Flags, Show uint32
	Min, Max          [2]int32
	Normal            screenRect
}
type monitorInfo struct {
	Size          uint32
	Monitor, Work screenRect
	Flags         uint32
}
type presentation struct {
	active   bool
	style    uintptr
	original placement
}

var user32Screen = windows.NewLazySystemDLL("user32.dll")

func screenCall(name string, args ...uintptr) uintptr {
	v, _, _ := user32Screen.NewProc(name).Call(args...)
	return v
}

const styleIndex = ^uintptr(15)

func (s *presentation) set(hwnd uintptr, on bool) bool {
	var pin runtime.Pinner
	pin.Pin(s)
	defer pin.Unpin()
	if on == s.active {
		return true
	}
	if !on {
		screenCall("SetWindowLongPtrW", hwnd, styleIndex, s.style&^0x01000000)
		screenCall("SetWindowPos", hwnd, 0, 0, 0, 0, 0, 0x37)
		if screenCall("SetWindowPlacement", hwnd, uintptr(unsafe.Pointer(&s.original))) == 0 {
			return false
		}
		s.active = false
		return true
	}
	s.original.Size = uint32(unsafe.Sizeof(s.original))
	if screenCall("GetWindowPlacement", hwnd, uintptr(unsafe.Pointer(&s.original))) == 0 {
		return false
	}
	s.style = screenCall("GetWindowLongPtrW", hwnd, styleIndex)
	m := screenCall("MonitorFromWindow", hwnd, 2)
	info := new(monitorInfo)
	pin.Pin(info)
	info.Size = uint32(unsafe.Sizeof(*info))
	if m == 0 || s.style == 0 || screenCall("GetMonitorInfoW", m, uintptr(unsafe.Pointer(info))) == 0 {
		return false
	}
	// Keep the normal rectangle and maximized state for the return trip.
	if s.original.Show == 3 {
		screenCall("ShowWindow", hwnd, 9)
	}
	s.active = true
	r := info.Monitor
	if screenCall("SetWindowLongPtrW", hwnd, styleIndex, (s.style&^0x01cf0000)|0x80000000) == 0 ||
		screenCall("SetWindowPos", hwnd, 0, uintptr(r.Left), uintptr(r.Top), uintptr(r.Right-r.Left), uintptr(r.Bottom-r.Top), 0x30) == 0 {
		s.set(hwnd, false)
		return false
	}
	return true
}

func maximizeOnStart(hwnd uintptr) {
	screenCall("ShowWindow", hwnd, 3) // SW_SHOWMAXIMIZED
}
