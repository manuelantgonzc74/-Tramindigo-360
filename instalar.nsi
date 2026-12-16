Unicode true
Name "Tramíndigo 4 Dev"
VIProductVersion "4.0.0.1"
VIAddVersionKey "ProductName" "Tramíndigo 4 Dev"
VIAddVersionKey "ProductVersion" "4.0.0.1"
VIAddVersionKey "FileVersion" "4.0.0.1"
VIAddVersionKey "FileDescription" "Tramíndigo · Código abierto para Windows x64"
VIAddVersionKey "LegalCopyright" "© 2026 Manuel Antonio González Cabrera"
OutFile "Instalar-Tramindigo-4.0.0-beta.1.exe"
InstallDir "$LOCALAPPDATA\Programs\Tramindigo4Dev"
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
  MessageBox MB_ICONSTOP "Tramíndigo requiere Windows de 64 bits."
  Abort
${EndIf}
WriteRegStr HKCU "Software\Classes\.tramindigo\OpenWithProgids" "Tramindigo4Dev.Project" ""
WriteRegStr HKCU "Software\Classes\Tramindigo4Dev.Project\shell\open\command" "" '"$INSTDIR\Tramindigo.exe" "%1"'
SetOutPath "$INSTDIR"
File "Tramindigo.exe"
File "Licencias.txt"
File "Novedades.txt"
File "Privacidad.txt"
File "PRUEBAS-4.md"
File "Manual-Tramindigo-4.0.0-beta.1.pdf"
File "Licencia-Tramindigo-3.6.0.txt"
SetOutPath "$INSTDIR\Diccionario"
File "diccionario\*"
SetOutPath "$INSTDIR"
WriteUninstaller "$INSTDIR\Desinstalar.exe"
CreateShortcut "$DESKTOP\Tramíndigo 4 Dev.lnk" "$INSTDIR\Tramindigo.exe"
CreateShortcut "$SMPROGRAMS\Tramíndigo 4 Dev.lnk" "$INSTDIR\Tramindigo.exe"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo4Dev" "DisplayName" "Tramíndigo 4 Dev"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo4Dev" "DisplayVersion" "4.0.0.1"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo4Dev" "DisplayIcon" "$INSTDIR\Tramindigo.exe"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo4Dev" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo4Dev" "Publisher" "Manuel Antonio González Cabrera"
SectionEnd
Section "Uninstall"
DeleteRegKey HKCU "Software\Classes\Tramindigo4Dev.Project"
DeleteRegValue HKCU "Software\Classes\.tramindigo\OpenWithProgids" "Tramindigo4Dev.Project"
Delete "$DESKTOP\Tramíndigo 4 Dev.lnk"
Delete "$SMPROGRAMS\Tramíndigo 4 Dev.lnk"
Delete "$INSTDIR\Tramindigo.exe"
Delete "$INSTDIR\Licencias.txt"
Delete "$INSTDIR\Novedades.txt"
Delete "$INSTDIR\Privacidad.txt"
Delete "$INSTDIR\PRUEBAS-4.md"
Delete "$INSTDIR\Manual-Tramindigo-4.0.0-beta.1.pdf"
Delete "$INSTDIR\Licencia-Tramindigo-3.6.0.txt"
Delete "$INSTDIR\Diccionario\index.aff"
Delete "$INSTDIR\Diccionario\index.dic"
Delete "$INSTDIR\Diccionario\license"
RMDir "$INSTDIR\Diccionario"
Delete "$INSTDIR\Desinstalar.exe"
RMDir "$INSTDIR"
DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo4Dev"
SectionEnd
