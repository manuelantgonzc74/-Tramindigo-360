# Compila el núcleo de Go para Linux x64 y para las dos arquitecturas de macOS.
set -e
for target in linux:amd64 darwin:arm64 darwin:amd64;do
 os=${target%:*}; arch=${target#*:}
 GOOS=$os GOARCH=$arch CGO_ENABLED=0 go build -trimpath -buildvcs=false -ldflags='-s -w' -o .electron341/$os-$arch-core .
done
