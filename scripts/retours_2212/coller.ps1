# Colle des images en grille avec legende : liste "chemin<TAB>legende"
param($list,$out,[int]$cols=2,[int]$w=1000,[int]$h=660)
Add-Type -AssemblyName System.Drawing
$rows=@(Get-Content -Encoding UTF8 $list); $n=[int][math]::Ceiling($rows.Count/$cols)
$b=New-Object Drawing.Bitmap ([int]($cols*$w)),([int]($n*($h+44))); $g=[Drawing.Graphics]::FromImage($b); $g.InterpolationMode='HighQualityBicubic'; $g.TextRenderingHint='AntiAlias'; $g.Clear([Drawing.Color]::FromArgb(14,22,36)); $f=New-Object Drawing.Font 'Segoe UI',17
for($i=0;$i -lt $rows.Count;$i++){ $p,$t=$rows[$i] -split "`t"; $im=[Drawing.Image]::FromFile($p); $x=($i%$cols)*$w; $y=[int][math]::Floor($i/$cols)*($h+44)
$s=[math]::Min(($w-8)/$im.Width,$h/$im.Height); $dw=$im.Width*$s; $dh=$im.Height*$s; $g.DrawImage($im,[single]($x+($w-$dw)/2),[single]($y+40+($h-$dh)/2),[single]$dw,[single]$dh); $g.DrawString($t,$f,[Drawing.Brushes]::White,[single]($x+8),[single]($y+4)); $im.Dispose() }
$b.Save($out); "$($rows.Count) -> $out"
