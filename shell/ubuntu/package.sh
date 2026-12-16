#!/bin/bash
set -eu
root=$1
out=$2
test -L "$root/usr/bin/tramindigo" && unlink "$root/usr/bin/tramindigo"
install -m755 tramindigo "$root/usr/bin/tramindigo"
install -Dm644 tramindigo.apparmor "$root/usr/share/tramindigo/tramindigo.apparmor"
install -m755 postinst prerm "$root/DEBIAN/"
sed -i 's/^Version: .*/Version: 3.7.2-1/;s/^Description:/Recommends: zenity\nDescription:/' "$root/DEBIAN/control"
sed -i 's|^Exec=.*|Exec=/usr/bin/tramindigo|' "$root/usr/share/applications/tramindigo.desktop"
dpkg-deb --root-owner-group -Zxz -z2 --threads-max=2 --build "$root" "$out"
