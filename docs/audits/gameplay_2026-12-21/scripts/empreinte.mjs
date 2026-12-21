import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {src,layers,root,sim,json,out,saveJson,read,fromOut} from './base.mjs';
function hash(s){return createHash('sha256').update(s).digest('hex')}
const dirFiles=(dir,keep)=>fs.readdirSync(dir,{withFileTypes:true,recursive:true}).filter(f=>f.isFile()).map(f=>path.relative(dir,path.join(f.parentPath,f.name)).replaceAll('\\','/')).filter(keep).sort();
const gameplay=f=>/^(entities|uniforms|localized_text|scenarios|player_ai_personalities)\//.test(f)||f==='.mod_meta_data';
const apply=(dir,names)=>hash(names.map(n=>n+' '+hash(fs.readFileSync(path.join(dir,n)))).join('\n'));
const installed=path.join(process.env.LOCALAPPDATA,'sins2/mods/SGR2_Lore_Overhaul');
let folders=[src,installed,...layers.slice(1)];
if(fs.realpathSync(src)===fs.realpathSync(installed))throw Error('Le dépôt et l’installation doivent être lus séparément');
const simFiles=dirFiles(sim,f=>f.endsWith('.mjs'));
const list=folders.map((dir,i)=>{
 const names=i<2?dirFiles(dir,()=>true):['entities','uniforms','localized_text','scenarios','player_ai_personalities'].flatMap(x=>fs.existsSync(path.join(dir,x))?dirFiles(path.join(dir,x),()=>true).map(s=>x+'/'+s):[]).sort();
 let game=names.filter(gameplay);
 const meta=path.join(dir,'.mod_meta_data');
 return {origine:['Dépôt','Installation','SGR2','M.E.M','Sins II'][i],version:fs.existsSync(meta)?json(meta).display_version:'exécutable à contrôler',fichiers_jeu:game.length,empreinte_jeu:apply(dir,game),fichiers_totaux:i<2?names.length:undefined,empreinte_complete:i<2?apply(dir,names):undefined};
});
const snap={liste:list,simulateur:apply(sim,simFiles),scripts:simFiles};
if(list[0].empreinte_complete!==list[1].empreinte_complete)console.error('Écart installation et dépôt',list.slice(0,2));
if(process.argv.includes('--verifier')){
 const before=fromOut('donnees/empreintes.json');
 if(JSON.stringify(before)!==JSON.stringify(snap))throw Error('Modification en cours d’audit');
 console.log('Empreintes inchangées');
}else saveJson('donnees/empreintes.json',snap);
console.log(snap);
