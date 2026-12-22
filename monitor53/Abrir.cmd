@echo off
rem Compila la ventana local con .NET Framework de Windows 11.
cd /d "%~dp0" || exit /b 1
"%windir%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /utf8output /target:winexe /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:System.Web.Extensions.dll /out:Monitor.exe Monitor.cs
if errorlevel 1 (
 pause
 exit /b 1
)
start "" "%~dp0Monitor.exe"
