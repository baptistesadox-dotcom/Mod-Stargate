// Sort du mod les images que plus rien ne cite, avec une copie dans docs/audits/gameplay_ui_2026-12-22/images_retirees.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{execSync}=require('node:child_process');const o=require('../research_effects/overlay.cjs');
if(/sins2/i.test(execSync('tasklist').toString())){console.log('Le jeu est ouvert : retrait reporté.');process.exit(2)}
const liste=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),garde=path.join(o.root,'docs/audits/gameplay_ui_2026-12-22/images_retirees');fs.mkdirSync(garde,{recursive:true});let n=0,m=0;
for(const f of liste){const a=path.join(o.base,'textures',f),b=path.join(o.installed,'textures',f),c=path.join(garde,f);if(fs.existsSync(a)){fs.copyFileSync(a,c);if(!fs.readFileSync(a).equals(fs.readFileSync(c)))throw Error('copie '+f);fs.rmSync(a);n++}if(fs.existsSync(b)&&fs.existsSync(c)&&fs.readFileSync(b).equals(fs.readFileSync(c))){fs.rmSync(b);m++}}
console.log(n,'retirées du dépôt,',m,'de la copie installée');
