# Lee el catálogo integrado en el archivo Flatpak final mediante BundleRef para verificar lo que
# recibe el usuario.
import sys, gi, gzip, configparser
import xml.etree.ElementTree as ET
gi.require_version("Flatpak","1.0")
from gi.repository import Gio,Flatpak
ref=Flatpak.BundleRef.new(Gio.File.new_for_path(sys.argv[1]))
data=ref.get_appstream().get_data()
root=ET.fromstring(gzip.decompress(data))
app=next(x for x in root.iter("component") if x.findtext("id")=="com.tramindigo.Tramindigo")
print("project_license",app.findtext("project_license"))
assert app.findtext("project_license")=="GPL-3.0-only"
rating=app.find("content_rating")
assert rating is not None and rating.get("type")=="oars-1.1" and len(rating)==0
print("content_rating",rating.get("type"),"all ages")
size=app.find("supports/display_length")
assert size is not None and size.get("side")=="shortest" and size.get("compare")=="ge" and size.text=="600"
print("display_length",size.attrib,size.text)
meta=configparser.ConfigParser(interpolation=None)
meta.read_string(ref.get_metadata().get_data().decode())
sockets=meta["Context"]["sockets"].split(";")
print("sockets",sockets)
assert "fallback-x11" in sockets and "wayland" in sockets
assert not {"system-bus","session-bus"}.intersection(sockets)
