#!/usr/bin/env bash
# Entrada de compilación para sistemas Unix. Comprueba las herramientas necesarias antes de
# preparar los paquetes.
set -euo pipefail
cd "$(dirname "$0")"
command -v rcodesign >/dev/null || { echo 'Se requiere rcodesign 0.29.0'; exit 1; }
mkdir .electron341
mkdir .electron341/bundle
for arch in linux-x64 darwin-arm64 darwin-x64; do
 f=electron-v45.8.1-$arch.zip
 dir=mac-${arch#darwin-}
 if [ "$arch" = linux-x64 ];then dir=linux;fi
 curl -fLsS "https://github.com/electron/electron/releases/download/v45.8.1/$f" -o ".electron341/$f"
 (cd .electron341; grep -F "*$f" ../shell/electron-SHA256.txt | sha256sum -c -; unzip -q "$f" -d "$dir")
done
npm run build
node shell/bundle.mjs
bash shell/core.sh
python3 shell/install.py
for arch in arm64 x64;do rcodesign sign ".electron341/mac-$arch/Tramindigo.app";done
bash shell/package.sh
