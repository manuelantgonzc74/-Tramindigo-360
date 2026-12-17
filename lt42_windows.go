package main

import (
	"os/exec"
	"syscall"
)

func init() { hide42 = func(c *exec.Cmd) { c.SysProcAttr = &syscall.SysProcAttr{HideWindow: true} } }
