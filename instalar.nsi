Unicode true
Name "Tramíndigo Pruebas"
VIProductVersion "3.7.0.1"
VIAddVersionKey "ProductName" "Tramíndigo Pruebas"
VIAddVersionKey "ProductVersion" "3.7.0.1"
VIAddVersionKey "FileVersion" "3.7.0.1"
VIAddVersionKey "FileDescription" "Tramíndigo Pruebas · Código abierto para Windows x64"
VIAddVersionKey "LegalCopyright" "© 2026 Manuel Antonio González Cabrera"
OutFile "Instalar-Tramindigo-3.7.0-beta.1.exe"
InstallDir "$LOCALAPPDATA\Programs\Tramindigo-Pruebas"
RequestExecutionLevel user
Icon "pluma.ico"
UninstallIcon "pluma.ico"
!include "MUI2.nsh"
!include "x64.nsh"
!insertmacro MUI_PAGE_LICENSE "Acuerdo-Instalacion.txt"
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\Tramindigo.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Spanish"
Section
${IfNot} ${RunningX64}
  MessageBox MB_ICONSTOP "Tramíndigo Pruebas requiere Windows de 64 bits."
  Abort
${EndIf}
SetOutPath "$INSTDIR"
File "Tramindigo.exe"
File "Licencias.txt"
File "Novedades.txt"
File "Privacidad.txt"
File "Manual-Tramindigo-3.6.0.pdf"
File "Licencia-Tramindigo-3.6.0.txt"
SetOutPath "$INSTDIR\Diccionario"
File "diccionario\*"
SetOutPath "$INSTDIR"
WriteUninstaller "$INSTDIR\Desinstalar.exe"
CreateShortcut "$DESKTOP\Tramíndigo Pruebas.lnk" "$INSTDIR\Tramindigo.exe"
CreateShortcut "$SMPROGRAMS\Tramíndigo Pruebas.lnk" "$INSTDIR\Tramindigo.exe"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo-Pruebas" "DisplayName" "Tramíndigo Pruebas"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo-Pruebas" "DisplayVersion" "3.7.0.1"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo-Pruebas" "DisplayIcon" "$INSTDIR\Tramindigo.exe"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo-Pruebas" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo-Pruebas" "Publisher" "Manuel Antonio González Cabrera"
SectionEnd
Section "Uninstall"
Delete "$DESKTOP\Tramíndigo Pruebas.lnk"
Delete "$SMPROGRAMS\Tramíndigo Pruebas.lnk"
Delete "$INSTDIR\Tramindigo.exe"
Delete "$INSTDIR\Licencias.txt"
Delete "$INSTDIR\Novedades.txt"
Delete "$INSTDIR\Privacidad.txt"
Delete "$INSTDIR\Manual-Tramindigo-3.6.0.pdf"
Delete "$INSTDIR\Licencia-Tramindigo-3.6.0.txt"
Delete "$INSTDIR\Diccionario\index.aff"
Delete "$INSTDIR\Diccionario\index.dic"
Delete "$INSTDIR\Diccionario\license"
RMDir "$INSTDIR\Diccionario"
Delete "$INSTDIR\Desinstalar.exe"
RMDir "$INSTDIR"
DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo-Pruebas"
SectionEnd
