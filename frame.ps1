Add-Type -AssemblyName System.Windows.Forms
Add-Type @'
using System;
using System.Runtime.InteropServices;
public class Native {
[DllImport("user32.dll")] public static extern bool PrintWindow(IntPtr h,IntPtr dc,uint flags);
[DllImport("dwmapi.dll")] public static extern int DwmSetWindowAttribute(IntPtr h,int a,ref int v,int n);
}
'@
mkdir Windows
foreach($file in (Get-ChildItem gallery/Windows/*.png)){
 $f=New-Object Windows.Forms.Form
 $f.Text='Tramíndigo 4.0.1 · Código abierto'
 $f.Icon=[Drawing.Icon]::new("$pwd/pluma.ico")
 $img=[Drawing.Image]::FromFile($file.FullName)
 $f.MaximumSize=[Drawing.Size]::new(2000,1500)
 $f.MinimumSize=[Drawing.Size]::new(1356,877)
 $f.ClientSize=$img.Size
 $f.BackgroundImage=$img
 $f.BackgroundImageLayout='None'
 $dark=[int]($file.Name -notmatch 'Claro')
 [Native]::DwmSetWindowAttribute($f.Handle,20,[ref]$dark,4)
 $f.Show()
 $f.Activate()
 $f.ClientSize=$img.Size
 Write-Host $f.ClientSize
 [Windows.Forms.Application]::DoEvents()
 Start-Sleep -Milliseconds 450
 $bmp=[Drawing.Bitmap]::new($f.Width,$f.Height)
 $g=[Drawing.Graphics]::FromImage($bmp)
 $dc=$g.GetHdc()
 [Native]::PrintWindow($f.Handle,$dc,2)
 $g.ReleaseHdc($dc)
 $g.Dispose()
 $bmp.Save("$pwd/Windows/"+$file.Name,[Drawing.Imaging.ImageFormat]::Png)
 $f.Dispose()
}
