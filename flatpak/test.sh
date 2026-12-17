#!/bin/bash
# Prueba de sesión con un perfil de ensayo. Compara el manual instalado y vuelve a abrir el editor
# para verificar la persistencia.
set -euo pipefail
id=com.tramindigo.Tramindigo
cmp Manual-Tramindigo-4.4.0.pdf "$(flatpak info --user --show-location "$id")/files/tramindigo/resources/Manual-Tramindigo-4.4.0.pdf"
root="$HOME/.var/app/$id/config/Tramindigo4/Biblioteca"
mkdir -p "$root"
test ! -e "$root/Biblioteca.json"
echo '{"id":0,"welcome":false,"tips":false,"dark":true,"books":[{"title":"Prueba","goal":2000,"index":0,"lists":[[{"title":"Capitulo","note":"","body":"<p>Inicio</p>"}],[],[],[],[]]}]}' > "$root/Biblioteca.json"
trap 'cat /tmp/tram.log; flatpak kill "$id" || true' ERR
openbox >/tmp/wm.log 2>&1 &
for pass in uno dos;do
 flatpak run --user "$id" > /tmp/tram.log 2>&1 &
 pid=$!
 sleep 6
 xwininfo -root -tree |head -35 || true
 window=$(xdotool getactivewindow)
 sleep 4
 xdotool windowactivate --sync "$window"
 xdotool getwindowname "$window"
 import -window root "/tmp/test-$pass.png"
 xdotool mousemove --window "$window" 770 472 click 1
 xdotool key ctrl+End
 xdotool type --delay 80 " texto$pass"
 sleep 3
 xdotool key alt+F4
 for attempt in {1..15};do kill -0 "$pid" 2>/dev/null || break; sleep 1;done
 ! kill -0 "$pid" 2>/dev/null || exit 1
 wait "$pid"
 head -c 500 "$root/Biblioteca.json"
 grep -q "texto$pass" "$root/Biblioteca.json"
 grep -q textouno "$root/Biblioteca.json"
 test ! -e "$root/Sesion4"
 echo "Sesión $pass OK"
done
