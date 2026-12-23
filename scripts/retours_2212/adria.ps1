# Vignettes proposees pour la recherche du titan d'Adria : adria.ps1 <photos> <sortie>
param($photos,$sortie)
Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force $sortie | Out-Null
$tailles=@{'tooltip_picture'=@(459,216);'tooltip_picture150'=@(689,324);'tooltip_picture200'=@(918,432);'hud_icon'=@(85,40);'hud_icon150'=@(128,60);'hud_icon200'=@(170,80)}
$portrait=New-Object Drawing.Bitmap "$photos/adria.jpg"; $mere=New-Object Drawing.Bitmap "$photos/im_galaxie.jpg"
function Set-Cadre($g,$im,$x,$y,$lw,$lh,$sx,$sy,$sw){ $sh=$sw*$lh/$lw; $g.DrawImage($im,(New-Object Drawing.RectangleF ([single]$x),([single]$y),([single]$lw),([single]$lh)),(New-Object Drawing.RectangleF ([single]$sx),([single]$sy),([single]$sw),([single]$sh)),'Pixel') }
foreach($cle in $tailles.Keys){ $lw,$lh=$tailles[$cle]; foreach($choix in 'a','b'){
  $b=New-Object Drawing.Bitmap $lw,$lh,([Drawing.Imaging.PixelFormat]::Format32bppArgb); $g=[Drawing.Graphics]::FromImage($b); $g.InterpolationMode='HighQualityBicubic'; $g.PixelOffsetMode='HighQuality'
  if($choix -eq 'a'){ Set-Cadre $g $portrait 0 0 $lw $lh 190 60 760 }
  if($choix -eq 'b'){ Set-Cadre $g $mere 0 0 $lw $lh 40 60 1240 }
  $b.Save("$sortie/adria_${choix}_$cle.png"); $g.Dispose(); $b.Dispose() } }
"$((Get-ChildItem $sortie).Count) images"
