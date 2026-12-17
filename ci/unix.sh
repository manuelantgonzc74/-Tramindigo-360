#!/usr/bin/env bash
set -euo pipefail
# Run in a clean checkout. Reuse the release's installer scripts.
mkdir -p .electron341/bundle
node shell/bundle.mjs
fetch(){
  local file="electron-v41.0.2-$1.zip"
  curl --retry 3 -fsSL "https://github.com/electron/electron/releases/download/v41.0.2/$file" -o "$file"
  grep -F "*$file" shell/electron-SHA256.txt | shasum -a 256 -c -
  unzip -q "$file" -d ".electron341/$2"
}
core(){
  GOOS=$1 GOARCH=$2 CGO_ENABLED=0 go build -trimpath -buildvcs=false -ldflags='-s -w' -o ".electron341/$1-$2-core" .
}
if [[ $(uname) == Linux ]];then
  fetch linux-x64 linux
  core linux amd64
  sed '/^for a in /,$d' shell/install.py | python3
  sed '/^for arch in /,$d' shell/package.sh | bash -e
  dpkg-deb --info ./*.deb
  dpkg-deb -c ./*.deb | grep 'usr/bin/tramindigo'
  xvfb-run -a node shell/test.mjs
  xvfb-run -a node shell/session402.mjs
  mv ./*.deb out/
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
  { head -n 3 shell/package.sh;sed -n '/^for arch in /,$p' shell/package.sh; } | bash -e
  for arch in arm64 x64;do
    unzip -tq ./*-macOS-"$arch".zip
    mv ./*-macOS-"$arch".zip out/
  done
fi
