#!/bin/bash
# Prueba el arranque del paquete con Wayland. Complementa la prueba de escritorio ejecutada bajo
# Xvfb.
set -euo pipefail
id=com.tramindigo.Tramindigo
unset DISPLAY
export XDG_SESSION_TYPE=wayland WAYLAND_DISPLAY=wayland-test
weston --backend=headless-backend.so --socket="$WAYLAND_DISPLAY" --idle-time=0 --width=1366 --height=900 > /tmp/weston.log 2>&1 &
server=$!
trap 'kill "$server" || true' EXIT
for i in {1..30};do test -S "$XDG_RUNTIME_DIR/$WAYLAND_DISPLAY" && break;sleep .2;done
test -S "$XDG_RUNTIME_DIR/$WAYLAND_DISPLAY" || { cat /tmp/weston.log;exit 1; }
flatpak run --user --env=WAYLAND_DEBUG=client "$id" >/tmp/way.log 2>&1 &
pid=$!
sleep 9
kill -0 "$pid" && grep -q 'set_title(.*Tram' /tmp/way.log && grep -q 'wl_surface.*commit(' /tmp/way.log || { tail -50 /tmp/way.log;exit 1; }
grep 'set_title(.*Tram' /tmp/way.log |tail -2
flatpak kill "$id"
wait "$pid" || true
