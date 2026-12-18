#!/bin/bash
# Adapta un árbol de instalación DEB con el lanzador y el perfil de AppArmor antes de
# empaquetarlo.
set -eu
root=$1
out=$2
test -L "$root/usr/bin/tramindigo4" && unlink "$root/usr/bin/tramindigo4"
install -m755 tramindigo "$root/usr/bin/tramindigo4"
install -Dm644 tramindigo.apparmor "$root/usr/share/tramindigo4/tramindigo4.apparmor"
install -m755 postinst prerm "$root/DEBIAN/"
sed -i 's/^Version: .*/Version: 4.6.0-1/;s/^Description:/Recommends: zenity\nDescription:/' "$root/DEBIAN/control"
sed -i 's|^Exec=.*|Exec=/usr/bin/tramindigo4 %f|' "$root/usr/share/applications/tramindigo4.desktop"
dpkg-deb --root-owner-group -Zxz -z2 --threads-max=2 --build "$root" "$out"
