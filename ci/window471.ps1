# Captura exclusivamente la ventana de Tramíndigo en el ejecutor Windows de pruebas.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type @'
using System;
using System.Runtime.InteropServices;
public class WizardImage {
 [DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr hwnd,IntPtr dc,uint flags);
 [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hwnd,out Bounds rect);
 [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hwnd,int cmd);
 [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr hwnd,int x,int y,int w,int h,bool paint);
 public struct Bounds { public int left,top,right,bottom; }
}
'@
$proc = Start-Process -FilePath (Resolve-Path './Tramindigo.exe').Path -PassThru
try {
  for($i=0;$i -lt 40;$i++){
    Start-Sleep -Milliseconds 250
    $proc.Refresh()
    if($proc.MainWindowHandle -ne 0){ break }
  }
  Start-Sleep -Seconds 6
  $handle = $proc.MainWindowHandle
  [WizardImage]::ShowWindow($handle,9)
  [WizardImage]::MoveWindow($handle,20,20,1340,838,$true)
  Start-Sleep -Seconds 3
  $rect = New-Object WizardImage+Bounds
  if($handle -eq 0 -or ![WizardImage]::GetWindowRect($handle,[ref]$rect)){throw 'Sin ventana'}
  $bmp = [Drawing.Bitmap]::new(($rect.right-$rect.left),($rect.bottom-$rect.top))
  $g = [Drawing.Graphics]::FromImage($bmp)
  $dc = $g.GetHdc()
  try { if(![WizardImage]::PrintWindow($handle,$dc,2)){throw 'Captura fallida'} }
  finally { $g.ReleaseHdc($dc); $g.Dispose() }
  $bmp.Save((Join-Path $PWD "shots/Windows-$env:MODE.png"),[Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
} finally { if(!$proc.HasExited){$proc.Kill()} }
