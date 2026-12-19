; Asistente de Windows para el usuario actual. Instala la aplicación, registra la extensión y
; genera el desinstalador.
Unicode true
Name "Tramíndigo 5"
VIProductVersion "5.2.0.0"
VIAddVersionKey "ProductName" "Tramíndigo 5"
VIAddVersionKey "ProductVersion" "5.2.0.0"
VIAddVersionKey "FileVersion" "5.2.0.0"
VIAddVersionKey "FileDescription" "Tramíndigo · Código abierto para Windows x64"
VIAddVersionKey "LegalCopyright" "© 2026 Manuel Antonio González Cabrera"
OutFile "Instalar-Tramindigo-5.2.0.exe"
InstallDir "$LOCALAPPDATA\Programs\Tramindigo4"
RequestExecutionLevel user
Icon "pluma.ico"
UninstallIcon "pluma.ico"
!include "MUI2.nsh"
!include "x64.nsh"
!define MUI_ICON "pluma.ico"
!define MUI_UNICON "pluma.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "marca46.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_BITMAP "cabecera46.bmp"
!define MUI_WELCOMEPAGE_TITLE "Te damos la bienvenida a Tramíndigo"
!define MUI_WELCOMEPAGE_TEXT "Tu taller de escritura para Windows.$\r$\n$\r$\nEste asistente instalará Tramíndigo 5.2.0 y su manual para tu usuario. Cierra la aplicación antes de continuar.$\r$\n$\r$\nSi ya trabajas con Tramíndigo, conserva una copia de tus novelas."
!insertmacro MUI_PAGE_WELCOME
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
ReadRegStr $0 HKCU "Software\Classes\.tramindigo" ""
${If} $0 == ""
WriteRegStr HKCU "Software\Classes\.tramindigo" "" "Tramindigo4.Project"
${EndIf}
WriteRegStr HKCU "Software\Classes\Tramindigo4.Project" "" "Novela de Tramíndigo"
WriteRegStr HKCU "Software\Classes\Tramindigo4.Project\DefaultIcon" "" "$INSTDIR\Tramindigo.exe,0"
WriteRegStr HKCU "Software\Classes\.tramindigo\OpenWithProgids" "Tramindigo4.Project" ""
WriteRegStr HKCU "Software\Classes\Tramindigo4.Project\shell\open\command" "" '"$INSTDIR\Tramindigo.exe" "%1"'
SetOutPath "$INSTDIR"
File "Tramindigo.exe"
File "Licencias.txt"
File "Novedades.txt"
File "Privacidad.txt"
File "PRUEBAS-5.md"
File "Manual-Tramindigo-5.2.0.pdf"
File "Licencia-Tramindigo-5.2.0.txt"
SetOutPath "$INSTDIR\Diccionario"
File "diccionario\*"
SetOutPath "$INSTDIR"
WriteUninstaller "$INSTDIR\Desinstalar.exe"
; Mantener el directorio de datos y retirar los enlaces de la entrega anterior.
Delete "$DESKTOP\Tramíndigo 4.lnk"
Delete "$SMPROGRAMS\Tramíndigo 4.lnk"
Delete "$SMPROGRAMS\Tramíndigo 4 (modo compatible).lnk"
CreateShortcut "$DESKTOP\Tramíndigo 5.lnk" "$INSTDIR\Tramindigo.exe"
CreateShortcut "$SMPROGRAMS\Tramíndigo 5 (modo compatible).lnk" "$INSTDIR\Tramindigo.exe" "--modo-compatible"
CreateShortcut "$SMPROGRAMS\Tramíndigo 5.lnk" "$INSTDIR\Tramindigo.exe"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo4" "DisplayName" "Tramíndigo 5"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo4" "DisplayVersion" "5.2.0.0"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo4" "DisplayIcon" "$INSTDIR\Tramindigo.exe"
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo4" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo4" "Publisher" "Manuel Antonio González Cabrera"
System::Call "shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)"
SectionEnd
Section "Uninstall"
ReadRegStr $0 HKCU "Software\Classes\.tramindigo" ""
${If} $0 == "Tramindigo4.Project"
DeleteRegValue HKCU "Software\Classes\.tramindigo" ""
${EndIf}
DeleteRegKey HKCU "Software\Classes\Tramindigo4.Project"
DeleteRegValue HKCU "Software\Classes\.tramindigo\OpenWithProgids" "Tramindigo4.Project"
Delete "$DESKTOP\Tramíndigo 5.lnk"
Delete "$SMPROGRAMS\Tramíndigo 5 (modo compatible).lnk"
Delete "$SMPROGRAMS\Tramíndigo 5.lnk"
Delete "$INSTDIR\Tramindigo.exe"
Delete "$INSTDIR\Licencias.txt"
Delete "$INSTDIR\Novedades.txt"
Delete "$INSTDIR\Privacidad.txt"
Delete "$INSTDIR\PRUEBAS-5.md"
Delete "$INSTDIR\Manual-Tramindigo-5.2.0.pdf"
Delete "$INSTDIR\Licencia-Tramindigo-5.2.0.txt"
Delete "$INSTDIR\Diccionario\index.aff"
Delete "$INSTDIR\Diccionario\index.dic"
Delete "$INSTDIR\Diccionario\license"
RMDir "$INSTDIR\Diccionario"
Delete "$INSTDIR\Desinstalar.exe"
RMDir "$INSTDIR"
DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Tramindigo4"
System::Call "shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)"
SectionEnd
