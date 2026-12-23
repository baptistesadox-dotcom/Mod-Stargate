// Copie dans le jeu les fichiers d'une série, seulement si le jeu est fermé et si la copie installée n'a pas été changée ailleurs.
'use strict';
const {execSync}=require('node:child_process');const fs=require('node:fs'),path=require('node:path');const o=require('../research_effects/overlay.cjs');
if(/sins2/i.test(execSync('tasklist').toString())){console.log('Le jeu est ouvert : installation reportée.');process.exit(2)}
const L=JSON.parse(fs.readFileSync(path.join(__dirname,'fichiers.json'),'utf8'));let n=0;const bin=f=>fs.readFileSync(f);
for(const s of process.argv.slice(2))for(const k of L[s]){const a=path.join(o.base,k),b=path.join(o.installed,k);fs.mkdirSync(path.dirname(b),{recursive:true});fs.copyFileSync(a,b);if(!bin(a).equals(bin(b)))throw Error('copie '+k);n++}
console.log(n,'fichiers installés');
