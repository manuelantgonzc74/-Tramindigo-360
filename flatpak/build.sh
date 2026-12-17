#!/bin/bash
set -euo pipefail
id=com.tramindigo.Tramindigo
runtime=org.freedesktop.Platform
base=org.electronjs.Electron2.BaseApp
branch=25.08
flatpak remote-add --user --if-not-exists flathub https://flathub.org/repo/flathub.flatpakrepo
flatpak install --user --noninteractive --no-related flathub "$runtime//$branch" "$base//$branch"
flatpak build-init --base="$base" --base-version="$branch" fp "$id" "$runtime" "$runtime" "$branch"
d=fp/files
cp -a .electron341/linux "$d/tramindigo"
chmod +x "$d"/tramindigo/{electron,chrome_crashpad_handler,resources/biblioteca}
install -Dm755 flatpak/launch "$d/bin/tramindigo"
install -Dm644 flatpak/app.desktop "$d/share/applications/$id.desktop"
install -Dm644 flatpak/mime.xml "$d/share/mime/packages/$id.xml"
convert icono.png -resize 256x256 logo256.png
install -Dm644 logo256.png "$d/share/icons/hicolor/256x256/apps/$id.png"
install -Dm644 LICENSE "$d/share/licenses/$id/LICENSE"
desktop-file-validate "$d/share/applications/$id.desktop"
test -x "$d/bin/zypak-wrapper.sh"
flatpak build-finish --command=tramindigo --share=ipc --share=network --socket=x11 --socket=wayland --socket=pulseaudio --device=dri --filesystem=xdg-documents --talk-name=org.freedesktop.Notifications fp
flatpak build-export repo fp stable
file=Tramindigo-4.0.2-Linux-x86_64.flatpak
flatpak build-bundle --runtime-repo=https://flathub.org/repo/flathub.flatpakrepo repo "$file" "$id" stable
flatpak install --user --noninteractive --no-related --bundle "$file"
flatpak info --user --show-permissions "$id"
sha256sum "$file"
