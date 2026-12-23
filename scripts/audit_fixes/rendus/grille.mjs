// Assemble des images quelconques : node grille.mjs <sortie.png> <colonnes> <fichiers...>
import {decode,encode,blit,canvas,resize} from '../../../docs/audits/gameplay_ui_2026-12-22/scripts/png.mjs';import fs from 'node:fs';
const [,,s,C,...F]=process.argv;const M=F.map(f=>decode(f)),W=Math.max(...M.map(m=>m.w))+6,H=Math.max(...M.map(m=>m.h))+6;const c=canvas(W*C,Math.ceil(M.length/C)*H,[30,36,48]);M.forEach((m,i)=>blit(c,m,i%C*W+3,Math.floor(i/C)*H+3));fs.writeFileSync(s,encode(c));
