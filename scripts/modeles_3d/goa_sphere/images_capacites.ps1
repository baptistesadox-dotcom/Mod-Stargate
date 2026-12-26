# images_capacites.ps1 <dossier des fonds> <sortie> <nom> : decoupe les images des quatre capacites aux tailles du jeu (icone 85 x 40, grande image 459 x 216, et leurs versions 150 et 200 %).
param($e,$o,$n)
Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force $o | Out-Null
function Lire($f){ $i=[Drawing.Image]::FromFile($f); $c=New-Object Drawing.Bitmap 918,432,([Drawing.Imaging.PixelFormat]::Format24bppRgb); $d=[Drawing.Graphics]::FromImage($c); $d.DrawImage($i,0,0,918,432); $d.Dispose(); $i.Dispose(); $c }
# Oeil d'Horus : moitie doree, moitie bleue, separees par un trait oblique
$or=Lire "$e/oeil_or.png"; $bl=Lire "$e/oeil_bleu.png"; $d=[Drawing.Graphics]::FromImage($or); $d.SmoothingMode='AntiAlias'; $p=New-Object Drawing.Drawing2D.GraphicsPath; $p.AddPolygon([Drawing.PointF[]]@((New-Object Drawing.PointF 512,0),(New-Object Drawing.PointF 918,0),(New-Object Drawing.PointF 918,432),(New-Object Drawing.PointF 384,432))); $d.SetClip($p); $d.DrawImage($bl,0,0,918,432); $d.ResetClip(); $t=New-Object Drawing.Pen ([Drawing.Color]::FromArgb(235,255,246,224)),4; $d.DrawLine($t,512,0,384,432); $d.Dispose(); $or.Save("$e/oeil.png"); $or.Dispose(); $bl.Dispose()
# cadrage de l'icone (x, y, largeur ; hauteur au meme rapport) : plus serre que la grande image
$K=@{ oeil=@(150,10,640); lance=@(130,20,760); rempart=@(130,30,700); zenith=@(70,0,800) }
foreach($c in 'oeil','lance','rempart','zenith'){ $s=Lire "$e/$c.png"
  foreach($q in @('',1),@('150',1.5),@('200',2)){ foreach($g in @('hud_icon',85,40),@('tooltip_picture',459,216)){ $w=[int][math]::Round($g[1]*$q[1]+.01); $h=[int][math]::Round($g[2]*$q[1]+.01); $b=New-Object Drawing.Bitmap $w,$h,([Drawing.Imaging.PixelFormat]::Format24bppRgb); $d=[Drawing.Graphics]::FromImage($b); $d.InterpolationMode='HighQualityBicubic'; $d.PixelOffsetMode='HighQuality'
    if($g[0] -eq 'hud_icon'){ $z=$K[$c]; $src=New-Object Drawing.Rectangle $z[0],$z[1],$z[2],([int]($z[2]*40/85)) } else { $src=New-Object Drawing.Rectangle 0,0,918,432 }
    $ia=New-Object Drawing.Imaging.ImageAttributes; $ia.SetWrapMode('TileFlipXY'); $d.DrawImage($s,(New-Object Drawing.Rectangle 0,0,$w,$h),$src.X,$src.Y,$src.Width,$src.Height,'Pixel',$ia); $b.Save("$o/${n}_${c}_$($g[0])$($q[0]).png",[Drawing.Imaging.ImageFormat]::Png); $d.Dispose(); $b.Dispose() } }; $s.Dispose() }
"$((Get-ChildItem $o -Filter "${n}_*_hud_icon*.png").Count + (Get-ChildItem $o -Filter "${n}_*_tooltip_picture*.png").Count) images"
