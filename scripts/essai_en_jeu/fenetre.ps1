# Souris, clavier et alertes de la fenetre d'essai, par messages Windows : la vraie souris et la fenetre active ne bougent pas.
# fenetre.ps1 -id <processus> -suite "c 640 360;p 300;k w"      suite d'actions (voir plus bas)
# fenetre.ps1 -id <processus> -alertes 1500                     ferme les alertes de la version developpeur pendant n secondes
param([int]$id, [string]$suite = '', [int]$alertes = 0)
Add-Type -TypeDefinition @'
using System; using System.Text; using System.Runtime.InteropServices;
public class Fen { public delegate bool P(IntPtr h, IntPtr l); public struct T { public int x, y; }
[DllImport("user32.dll")] public static extern bool EnumWindows(P p, IntPtr l);
[DllImport("user32.dll")] public static extern bool EnumChildWindows(IntPtr h, P p, IntPtr l);
[DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
[DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetClassName(IntPtr h, StringBuilder s, int n);
[DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
[DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
[DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
[DllImport("user32.dll")] public static extern uint MapVirtualKey(uint c, uint t);
[DllImport("user32.dll")] public static extern bool ClientToScreen(IntPtr h, ref T p);
static string Classe(IntPtr h) { var c = new StringBuilder(100); GetClassName(h, c, 100); return c.ToString(); }
static string Texte(IntPtr h) { var c = new StringBuilder(400); GetWindowText(h, c, 400); return c.ToString(); }
public static IntPtr Jeu(uint pid) { IntPtr r = IntPtr.Zero; EnumWindows((h, l) => { uint p; GetWindowThreadProcessId(h, out p); if (p == pid && Classe(h) == "sins2_cls") { r = h; return false; } return true; }, IntPtr.Zero); return r; }
public static int Fermer(uint pid, string[] noms) { int n = 0; EnumWindows((h, l) => { uint p; GetWindowThreadProcessId(h, out p); if (p == pid && IsWindowVisible(h) && Classe(h) == "#32770") { bool fait = false; EnumChildWindows(h, (k, m) => { if (!fait && Classe(k) == "Button" && Array.IndexOf(noms, Texte(k).Replace("&", "")) >= 0) { PostMessage(k, 0x00F5, IntPtr.Zero, IntPtr.Zero); fait = true; n++; } return true; }, IntPtr.Zero); } return true; }, IntPtr.Zero); return n; } }
'@
if ($alertes) { $fin = (Get-Date).AddSeconds($alertes); while ((Get-Date) -lt $fin -and (Get-Process -Id $id -ErrorAction SilentlyContinue)) { [void][Fen]::Fermer($id, @('SKIP ALL', 'SKIP', 'OK', 'Ignorer', 'Ignore', 'Ignore All', 'Continue', 'Continuer', 'Oui', 'Yes')); Start-Sleep -Milliseconds 250 }; exit }
$fenetre = [Fen]::Jeu($id)
function Place($x, $y) { [IntPtr](($y -shl 16) -bor ($x -band 0xffff)) }
function Poste($m, $w, $l) { [void][Fen]::PostMessage($fenetre, $m, $w, $l) }
function Touche($v) { $s = [Fen]::MapVirtualKey($v, 0); Poste 0x0100 ([IntPtr][int]$v) ([IntPtr](1 -bor ($s -shl 16))); Start-Sleep -Milliseconds 45; Poste 0x0101 ([IntPtr][int]$v) ([IntPtr](1 -bor ($s -shl 16) -bor 0xC0000000L)); Start-Sleep -Milliseconds 45 }
foreach ($ligne in $suite.Split(';')) {
  if (-not $ligne.Trim()) { continue }; $a = $ligne.Substring(0, 1); $r = $ligne.Substring([Math]::Min(2, $ligne.Length))
  switch ($a) {
    'p' { Start-Sleep -Milliseconds ([int]$r) }                                                             # p 300 : attendre
    't' { foreach ($c in $r.ToCharArray()) { Poste 0x0102 ([IntPtr][int][char]$c) ([IntPtr]1); Start-Sleep -Milliseconds 25 } }   # t texte : ecrire
    'k' { foreach ($c in $r.ToCharArray()) { Touche ([uint32][byte][char]([string]$c).ToUpper()) } }         # k wxc : touches, l'une apres l'autre
    'v' { Touche ([uint32]$r) }                                                                              # v 122 : touche par son code (122 = F11)
    'e' { for ($i = 0; $i -lt [int]$r; $i++) { Touche 8 } }                                                  # e 12 : effacer 12 caracteres
    'm' { $n = $r.Split(' '); Poste 0x0200 ([IntPtr]0) (Place ([int]$n[1]) ([int]$n[2])); $q = New-Object Fen+T; $q.x = [int]$n[1]; $q.y = [int]$n[2]; [void][Fen]::ClientToScreen($fenetre, [ref]$q); $sens = [Math]::Sign([int]$n[0]); for ($i = 0; $i -lt [Math]::Abs([int]$n[0]); $i++) { Poste 0x020A ([IntPtr]([int64](120 * $sens) -shl 16)) (Place $q.x $q.y); Start-Sleep -Milliseconds 40 } }   # m 2 640 360 : molette, + approche
    default { $n = $r.Split(' '); $l = Place ([int]$n[0]) ([int]$n[1]); Poste 0x0200 ([IntPtr]0) $l; Start-Sleep -Milliseconds 140                                    # s x y : survoler ; c : clic ; d : clic droit
      if ($a -eq 'c') { Poste 0x0201 ([IntPtr]1) $l; Start-Sleep -Milliseconds 80; Poste 0x0202 ([IntPtr]0) $l } elseif ($a -eq 'd') { Poste 0x0204 ([IntPtr]2) $l; Start-Sleep -Milliseconds 80; Poste 0x0205 ([IntPtr]0) $l }; Start-Sleep -Milliseconds 160 }
  }
}
