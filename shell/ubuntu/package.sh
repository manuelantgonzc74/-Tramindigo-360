#!/bin/bash
set -eu
root=$1
out=$2
test -L "$root/usr/bin/tramindigo-pruebas" && unlink "$root/usr/bin/tramindigo-pruebas"
install -m755 tramindigo "$root/usr/bin/tramindigo-pruebas"
install -Dm644 tramindigo.apparmor "$root/usr/share/tramindigo-pruebas/tramindigo-pruebas.apparmor"
install -m755 postinst prerm "$root/DEBIAN/"
sed -i 's/^Version: .*/Version: 3.7.0~beta1-1/;s/^Description:/Recommends: zenity\nDescription:/' "$root/DEBIAN/control"
sed -i 's|^Exec=.*|Exec=/usr/bin/tramindigo-pruebas|' "$root/usr/share/applications/tramindigo-pruebas.desktop"
dpkg-deb --root-owner-group -Zxz -z2 --threads-max=2 --build "$root" "$out"
