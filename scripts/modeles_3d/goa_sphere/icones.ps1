# icones.ps1 <dossier des rendus> <dossier des 18 images> <nom> : retouches propres au vaisseau d'Heru'ur, apres vignettes.ps1. Grande image sans fond (comme les autres Goa'uld), et la sphere dessinee dans la silhouette de la carte.
param($r,$o,$n)
Add-Type -AssemblyName System.Drawing
function Cadre($b){ $x0=$b.Width;$y0=$b.Height;$x1=-1;$y1=-1; for($y=0;$y -lt $b.Height;$y++){ for($x=0;$x -lt $b.Width;$x++){ if($b.GetPixel($x,$y).A -gt 60){ if($x -lt $x0){$x0=$x}; if($x -gt $x1){$x1=$x}; if($y -lt $y0){$y0=$y}; if($y -gt $y1){$y1=$y} } } }; New-Object Drawing.Rectangle $x0,$y0,($x1-$x0+1),($y1-$y0+1) }
function Lire($f){ $i=[Drawing.Image]::FromFile($f); $b=New-Object Drawing.Bitmap $i.Width,$i.Height,([Drawing.Imaging.PixelFormat]::Format32bppArgb); $g=[Drawing.Graphics]::FromImage($b); $g.DrawImage($i,0,0,$i.Width,$i.Height); $g.Dispose(); $i.Dispose(); $b }
foreach($k in '','150','200'){
  $h=Lire "$o/${n}_hud_picture$k.png"; $a=Lire "$o/${n}_tooltip_picture$k.png"; $w=$a.Width;$hh=$a.Height; $a.Dispose(); $p=Lire "$r/portrait.png"; $c=New-Object Drawing.Rectangle 0,0,$p.Width,$p.Height
  $b=New-Object Drawing.Bitmap $w,$hh,([Drawing.Imaging.PixelFormat]::Format32bppArgb); $g=[Drawing.Graphics]::FromImage($b); $g.InterpolationMode='HighQualityBicubic'; $g.PixelOffsetMode='HighQuality'; $s=[math]::Min($w*.96/$p.Width,$hh*.94/$p.Height); $dw=$p.Width*$s;$dh=$p.Height*$s; $g.DrawImage($p,[single](($w-$dw)/2),[single](($hh-$dh)/2),[single]$dw,[single]$dh); $b.Save("$o/${n}_tooltip_picture$k.png"); $g.Dispose();$b.Dispose();$p.Dispose();$h.Dispose()
  foreach($e in '','_selected','_sub_selected'){ $f="$o/${n}_main_view_icon$e$k.png"; $b=Lire $f; $q=Cadre $b; $W0=$q.Width/.8925; $cx=$q.X+$q.Width*.448; $cy=$q.Y+$q.Height/2; $g=[Drawing.Graphics]::FromImage($b); $g.SmoothingMode='AntiAlias'; $g.CompositingMode='SourceCopy'
    $u=2; $t=New-Object Drawing.Bitmap ($b.Width),($b.Height),([Drawing.Imaging.PixelFormat]::Format32bppArgb); $m=[Drawing.Graphics]::FromImage($t); $m.SmoothingMode='AntiAlias'; $m.Clear([Drawing.Color]::Black); $pen=New-Object Drawing.Pen ([Drawing.Color]::White),([single]($W0*.034)); $rr=$W0*.158; $m.DrawEllipse($pen,[single]($cx-$rr),[single]($cy-$rr),[single](2*$rr),[single](2*$rr))
    foreach($an in 60,180,300){ $m.TranslateTransform([single]$cx,[single]$cy); $m.RotateTransform([single]$an); $m.FillEllipse([Drawing.Brushes]::White,[single]($W0*.262),[single](-$W0*.082),[single]($W0*.082),[single]($W0*.164)); $m.ResetTransform() }; $m.Dispose()
    for($y=0;$y -lt $b.Height;$y++){ for($x=0;$x -lt $b.Width;$x++){ $z=$t.GetPixel($x,$y).R; if($z -gt 0){ $v=$b.GetPixel($x,$y); $b.SetPixel($x,$y,[Drawing.Color]::FromArgb([int]($v.A*(1-.86*$z/255)),$v.R,$v.G,$v.B)) } } }
    $g.Dispose(); $t.Dispose(); $b.Save($f); $b.Dispose() }
}
"ok"
