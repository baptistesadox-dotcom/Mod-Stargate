// Texture du bouclier d'Heru'ur. Regeneration facultative : node scripts/heruur/voile.cjs --write
// Le canal alpha laisse voir la coque, les filaments bleus suivent le pourtour du vaisseau.
'use strict';
const { fs, path, write, base } = require('../research_effects/overlay.cjs');
const { execFileSync } = require('node:child_process');
const W = 1024, H = 256, tga = Buffer.alloc(18 + W * H * 4);
tga[2] = 2; tga.writeUInt16LE(W, 12); tga.writeUInt16LE(H, 14); tga[16] = 32; tga[17] = 0x28;
const { sin, exp, PI } = Math, gauss = t => exp(-t * t);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  // UV de l'enveloppe convexe. Toutes les frequences angulaires sont entieres pour fermer la couture.
  const u = (x + .5) * 2 * PI / W, v = (y + .5) / H, z = v - .55;
  const ride = sin(6 * u + 2 * sin(3 * u + 13 * z)) + .38 * sin(17 * u - 31 * z) + .11 * sin(41 * u + 26 * z);
  const vague = z + .016 * ride, bord = gauss(vague / .072), fil = gauss(vague / .009);
  const reflets = gauss(sin(72 * z + 2 * ride + sin(11 * u + 19 * z)) * 4) * gauss(z / .19);
  const nacre = .5 + .25 * sin(3 * u + 7 * z) + .25 * sin(8 * u - 12 * z);
  const eclat = fil * (.45 + .55 * nacre) + .45 * reflets;
  const bgra = [255, 114 + 45 * bord + 57 * eclat, 18 + 53 * eclat, 2 + 5 * gauss(z / .26) + 10 * bord + 36 * eclat];
  bgra.forEach((v, k) => { tga[18 + 4 * (y * W + x) + k] = Math.round(v); });
}
const tc = process.env.TEXCONV || path.join(process.env.APPDATA, 'Blender Foundation/Blender/5.2/scripts/addons/sins2-blender-extension-master/src/lib/tools/texconv/texconv.exe');
const tmp = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'sgr-voile-'));
const src = path.join(tmp, 'voile.tga'), dst = path.join(tmp, 'voile.dds'), key = 'textures/sgr99_heruur_dome_clr.dds';
try {
  fs.writeFileSync(src, tga);
  execFileSync(tc, ['-nologo', '-nogpu', '-m', '0', '-f', 'BC7_UNORM', '-o', tmp, src], { windowsHide: true });
  const dds = fs.readFileSync(dst), file = path.join(base, key);
  if (fs.existsSync(file) && fs.readFileSync(file).equals(dds)) console.log('Texture a jour.');
  else if (process.argv.includes('--write')) console.log('Sauvegarde', write(new Map([[key, dds]]), 'voile'));
  else console.log('Texture a generer :', key);
} finally {
  for (const f of [src, dst]) if (fs.existsSync(f)) fs.unlinkSync(f);
  fs.rmdirSync(tmp);
}
