#!/usr/bin/env bash
# Compila el núcleo y comprueba las sumas de Electron antes del empaquetado para macOS y Linux.
# En Linux, las pruebas de instalación y reinstalación requieren un entorno desechable de GitHub.
set -euo pipefail
# Run in a clean checkout. Reuse the release's installer scripts.
mkdir -p .electron341/bundle
node shell/bundle.mjs
fetch(){
  local file="electron-v45.8.1-$1.zip"
  curl --retry 3 -fsSL "https://github.com/electron/electron/releases/download/v45.8.1/$file" -o "$file"
  grep -F "*$file" shell/electron-SHA256.txt | shasum -a 256 -c -
  unzip -q "$file" -d ".electron341/$2"
}
core(){
  GOOS=$1 GOARCH=$2 CGO_ENABLED=0 go build -trimpath -buildvcs=false -ldflags='-s -w' -o ".electron341/$1-$2-core" .
}
if [[ $(uname) == Linux ]];then
  if [[ ${RUNNER_ENVIRONMENT:-} != github-hosted ]]; then echo "Las pruebas de reinstalación requieren un runner desechable de GitHub."; exit 1; fi
  fetch linux-x64 linux
  core linux amd64
  sed '/^for a in /,$d' shell/install.py | python3
  xvfb-run -a node shell/test.mjs
  xvfb-run -a node shell/session402.mjs
  dbus-run-session -- bash -x flatpak/build.sh
  xvfb-run -a -s '-screen 0 1366x900x24' dbus-run-session -- bash -x flatpak/test.sh
  file=Tramindigo-4.4.0-Linux-x86_64.flatpak
  flatpak uninstall --user --noninteractive com.tramindigo.Tramindigo
  flatpak remote-delete --user local-ci
  flatpak build-bundle --runtime-repo=https://flathub.org/repo/flathub.flatpakrepo repo "$file" com.tramindigo.Tramindigo stable
  /usr/bin/python3 flatpak/verify.py "$file"
  flatpak install --user --noninteractive --bundle "$file"
  sed 's/test ! -e .*Biblioteca.json"/grep -q textodos "$root\/Biblioteca.json"/; /^echo .*Inicio/d; s/in uno dos/in tres cuatro/' flatpak/test.sh > /tmp/check-final.sh
  xvfb-run -a -s '-screen 0 1366x900x24' dbus-run-session -- bash -x /tmp/check-final.sh
  dbus-run-session -- bash flatpak/wayland.sh
  mv "$file" out/
else
  for arch in arm64 x64;do
    fetch "darwin-$arch" "mac-$arch"
    core darwin "${arch/x64/amd64}"
  done
  sed '/^setup(base.*linux/d' shell/install.py | python3
  for arch in arm64 x64;do
    app=".electron341/mac-$arch/Tramindigo.app"
    codesign --force --deep --sign - "$app"
    codesign --verify --deep --strict "$app"
    lipo -archs "$app/Contents/MacOS/Electron"
  done
  # Test the native core on the Mac runner. No Developer ID or notarization.
  native=$(uname -m)
  echo '{"id":1,"action":"page","data":{}}' | ".electron341/darwin-${native/x86_64/amd64}-core" "$(mktemp -d)" | python3 -c 'import json,sys; assert "Tramíndigo" in str(json.load(sys.stdin)["value"])'
  # Ejecutar el script completo evita depender de la posición de su cabecera.
  bash shell/package.sh --mac-only
  for arch in arm64 x64;do
    unzip -tq ./*-macOS-"$arch".zip
    mv ./*-macOS-"$arch".zip out/
  done
fi
