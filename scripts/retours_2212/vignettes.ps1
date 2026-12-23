# Fabrique les vignettes de recherche aux trois echelles. vignettes.ps1 <dossier rendus> <dossier photos> <sortie>
param($r,$p,$o)
Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force $o | Out-Null
function Get-Rogne($f){ $b=New-Object Drawing.Bitmap $f; $x0=$b.Width;$y0=$b.Height;$x1=0;$y1=0
  for($y=0;$y -lt $b.Height;$y+=4){for($x=0;$x -lt $b.Width;$x+=4){ if($b.GetPixel($x,$y).A -gt 20){ if($x -lt $x0){$x0=$x}; if($x -gt $x1){$x1=$x}; if($y -lt $y0){$y0=$y}; if($y -gt $y1){$y1=$y} } } }
  $c=$b.Clone((New-Object Drawing.Rectangle $x0,$y0,([math]::Min($b.Width-$x0,$x1-$x0+4)),([math]::Min($b.Height-$y0,$y1-$y0+4))),$b.PixelFormat); $b.Dispose(); $c }
function New-Toile($w,$h){ $b=New-Object Drawing.Bitmap $w,$h,([Drawing.Imaging.PixelFormat]::Format32bppArgb); $g=[Drawing.Graphics]::FromImage($b); $g.InterpolationMode='HighQualityBicubic'; $g.PixelOffsetMode='HighQuality'; $g.SmoothingMode='HighQuality'; $b,$g }
function Set-Fond($g,$w,$h,$c,$e){ $g.Clear([Drawing.Color]::FromArgb(255,$e[0],$e[1],$e[2])); $q=New-Object Drawing.Drawing2D.GraphicsPath; $q.AddEllipse([single](-$w*.12),[single](-$h*.25),[single]($w*1.24),[single]($h*1.55)); $a=New-Object Drawing.Drawing2D.PathGradientBrush $q; $a.CenterColor=[Drawing.Color]::FromArgb(255,$c[0],$c[1],$c[2]); $a.SurroundColors=@([Drawing.Color]::FromArgb(255,$e[0],$e[1],$e[2])); $g.FillPath($a,$q) }
function Set-Pose($g,$im,$x,$y,$w,$h){ $s=[math]::Min($w/$im.Width,$h/$im.Height); $dw=$im.Width*$s;$dh=$im.Height*$s; $g.DrawImage($im,[single]($x+($w-$dw)/2),[single]($y+($h-$dh)/2),[single]$dw,[single]$dh) }
$tailleBulle=@{''=@(459,216);'150'=@(689,324);'200'=@(918,432)}; $tailleIcone=@{''=@(85,40);'150'=@(128,60);'200'=@(170,80)}; $tailleFiche=@{''=@(265,85);'150'=@(398,128);'200'=@(530,170)}
$ori=@(98,64,22),@(13,9,5); $asu=@(14,62,104),@(5,8,15)
$ad=Get-Rogne "$r/adriaN.png"; $ar=Get-Rogne "$r/arche.png"; $cu=Get-Rogne "$r/cuir.png"; $an=Get-Rogne "$r/ant.png"
# images : nom, fond, elements (image, x, y, largeur, hauteur en fraction)
$L=@( @('ori_adria_titan',$ori,@(,@($ad,.1,.05,.8,.9))), @('sgr93_ori_mandat',$ori,@(@($ad,.36,.02,.62,.72),@($ar,.02,.36,.6,.62))), @('sgr93_asu_cuirasses',$asu,@(@($an,.36,.02,.62,.6),@($cu,.02,.34,.68,.64))) )
foreach($d in $L){ foreach($k in '','150','200'){
  $w,$h=$tailleBulle[$k]; $b,$g=New-Toile $w $h; Set-Fond $g $w $h $d[1][0] $d[1][1]; foreach($e in $d[2]){ Set-Pose $g $e[0] ($w*$e[1]) ($h*$e[2]) ($w*$e[3]) ($h*$e[4]) }; $b.Save("$o/$($d[0])_tooltip_picture$k.png"); $g.Dispose(); $b.Dispose()
  $w,$h=$tailleIcone[$k]; $b,$g=New-Toile $w $h; foreach($e in $d[2]){ Set-Pose $g $e[0] ($w*$e[1]) ($h*$e[2]) ($w*$e[3]) ($h*$e[4]) }; $b.Save("$o/$($d[0])_hud_icon$k.png"); $g.Dispose(); $b.Dispose()
  if($d[0] -eq 'ori_adria_titan'){ $w,$h=$tailleFiche[$k]; $b,$g=New-Toile $w $h; Set-Pose $g $ad ($w*.03) ($h*.03) ($w*.94) ($h*.94); $b.Save("$o/$($d[0])_hud_picture$k.png"); $g.Dispose(); $b.Dispose() } } }
# photo de la serie, cadree
$ph=New-Object Drawing.Bitmap "$p/croiseur_asuran.jpg"
foreach($k in '','150','200'){ foreach($vue in @('tooltip_picture',$tailleBulle[$k]),@('hud_icon',$tailleIcone[$k])){ $w,$h=$vue[1]; $b,$g=New-Toile $w $h; $sw=$ph.Width*.94; $sh=$sw*$h/$w; $g.DrawImage($ph,(New-Object Drawing.RectangleF 0,0,$w,$h),(New-Object Drawing.RectangleF ([single]($ph.Width*.06)),([single]([math]::Min($ph.Height-$sh,$ph.Height*.1))),([single]$sw),([single]$sh)),'Pixel'); $b.Save("$o/sgr93_asu_bataille_$($vue[0])$k.png"); $g.Dispose(); $b.Dispose() } }
"$((Get-ChildItem $o).Count) images"
