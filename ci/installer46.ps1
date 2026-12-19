# Captura exclusivamente la ventana del instalador en el ejecutor Windows de pruebas.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type @'
using System;
using System.Runtime.InteropServices;
public class WizardImage {
 [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr hwnd,IntPtr dc,uint flags);
 [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hwnd,out Bounds rect);
 public struct Bounds { public int left,top,right,bottom; }
}
'@
$proc = Start-Process -FilePath (Resolve-Path $env:TRAM_TEST_SETUP).Path -PassThru
try {
  for($i=0;$i -lt 40;$i++){
    Start-Sleep -Milliseconds 250
    $proc.Refresh()
    if($proc.MainWindowHandle -ne 0){ break }
  }
  Start-Sleep -Seconds 1
  $handle = $proc.MainWindowHandle
  $rect = New-Object WizardImage+Bounds
  if($handle -eq 0 -or ![WizardImage]::GetWindowRect($handle,[ref]$rect)){throw 'Sin ventana'}
  $bmp = [Drawing.Bitmap]::new(($rect.right-$rect.left),($rect.bottom-$rect.top))
  $g = [Drawing.Graphics]::FromImage($bmp)
  $dc = $g.GetHdc()
  try { if(![WizardImage]::PrintWindow($handle,$dc,2)){throw 'Captura fallida'} }
  finally { $g.ReleaseHdc($dc); $g.Dispose() }
  $bmp.Save((Join-Path $PWD 'instalador46.png'),[Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
} finally { if(!$proc.HasExited){$proc.Kill()} }
