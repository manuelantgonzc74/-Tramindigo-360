[Setup]
AppId=TramindigoQtNativeAlpha
AppName=Tramindigo Qt Alfa
AppVersion=4.0.0-alpha.1
DefaultDirName={localappdata}\Programs\Tramindigo-Nativa-Alfa
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir=..\out
OutputBaseFilename=Tramindigo-4.0.0-alpha.1-Windows-x64
SetupIconFile=..\pluma.ico
Compression=lzma2/fast
SolidCompression=yes
UninstallDisplayIcon={app}\Tramindigo.exe
[Languages]
Name: "es"; MessagesFile: "compiler:Languages\Spanish.isl"
[Files]
Source: "..\bundle\Tramindigo\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
[Icons]
Name: "{userprograms}\Tramindigo Qt Alfa"; Filename: "{app}\Tramindigo.exe"
