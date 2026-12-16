#!/bin/bash
set -eu
root=$1
out=$2
test -L "$root/usr/bin/tramindigo4-dev" && unlink "$root/usr/bin/tramindigo4-dev"
install -m755 tramindigo "$root/usr/bin/tramindigo4-dev"
install -Dm644 tramindigo.apparmor "$root/usr/share/tramindigo4-dev/tramindigo4-dev.apparmor"
install -m755 postinst prerm "$root/DEBIAN/"
sed -i 's/^Version: .*/Version: 4.0.0-beta.1-1/;s/^Description:/Recommends: zenity\nDescription:/' "$root/DEBIAN/control"
sed -i 's|^Exec=.*|Exec=/usr/bin/tramindigo4-dev|' "$root/usr/share/applications/tramindigo4-dev.desktop"
dpkg-deb --root-owner-group -Zxz -z2 --threads-max=2 --build "$root" "$out"
