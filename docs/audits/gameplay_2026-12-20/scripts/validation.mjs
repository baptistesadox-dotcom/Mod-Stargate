// Exécuter le validateur du dépôt en mémoire, avec les chemins du poste courant.
import path from 'node:path';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {out,src,sim,root,layers,read,save,saveJson,fromOut,entry,ent,lookup,at,ids,frIds,rows,player,sum,count,round,uniq,csv} from './base.mjs';
let code=read(path.join(root,'scripts/gemini_scripts/validate_counter_audit_fixes.mjs'));
for(const [i,p] of [src,...layers.slice(1)].entries()){
 const pattern=new RegExp('^const L'+(i+1)+' = [^;]*;','m');
 assert.ok(pattern.test(code));code=code.replace(pattern,()=> 'const L'+(i+1)+' = '+JSON.stringify(p)+';');
}
assert.ok(!/fs\.(write|mkdir|rename|unlink|copy|rmdir|rm|create)|child_process/.test(code));
const r=spawnSync(process.execPath,['--input-type=module','-'],{input:code,encoding:'utf8',windowsHide:true,maxBuffer:16000000});
save('donnees/validation_existante.txt',(r.stdout||'')+(r.stderr||''));
if(r.status!==0)throw Error('Validateur du dépôt '+r.status);
const a=fromOut('essais/temoin_6224.json'),b=JSON.parse(read(path.join(sim,'simulation_results.json')));
const tiny=[];
function compare(a,b,p=''){
 if(typeof a==='number'&&typeof b==='number'){
  if(a!==b)tiny.push([p,Math.abs(a-b)]);
  assert.ok(Math.abs(a-b)<.000001,'Différence '+p);return;
 }
 if(a&&typeof a==='object'){
  assert.deepEqual(Object.keys(a).sort(),Object.keys(b).sort());
  for(const [k,v] of Object.entries(a))compare(v,b[k],p+'/'+k);
 }else assert.equal(a,b);
}
for(const k of Object.keys(a))if(k!=='meta')compare(a[k],b[k],k);
for(const k of ['totalSimulations','seed','marketsEnabled','raidsEnabled','matches1v1','matchesFfa','arenaDuels','elimRate1v1Pct'])assert.equal(a.meta[k],b.meta[k]);
const skins=entry('ancients_cruiser_mirus','unit_skin'),buff=entry('ancients_cruiser_mirus_bolster_shields','buff');
const aliases=skins.obj.skin_stages[0].effects.effect_alias_bindings;
const proof=[];
for(const i of ['small','medium','large']){
 const alias='advent_colony_capital_ship_shield_regeneration_buff_on_target_'+i;
 assert.equal(buff.raw.split(alias).length,2);
 const binds=aliases.filter(t=>t.alias_name===alias);assert.equal(binds.length,1);
 const FX=binds[0].alias_binding.particle_effect;
 const layer=layers.findIndex(dir=>fs.existsSync(path.join(dir,'effects',FX+'.particle_effect')));
 proof.push({Taille:i,Alias:alias,Source:at(buff,alias),Liaison:at(skins,alias),Effet:FX,Couche:layer+1});
}
csv('mirus',proof);
const initial=lookup('uniforms/player.uniforms').obj.pickable_players;
assert.deepEqual([...initial].sort(),[...ids].sort());
const npc=lookup('uniforms/galaxy_generator.uniforms').obj.fillings.npc_fillings.map(t=>t.filling);
const tokra=player('sgr_npc_tokra');
assert.ok(tokra.npc.start_allied_to_playable_players);
assert.ok(npc.some(t=>t.npc_filling_type==='friendly_faction'&&t.player_definition==='sgr_npc_tokra'));
const sums=fromOut('donnees/perimetre.json');
assert.equal(sums.diagnostics.orphelines,0);
const checks=rows(path.join(out,'donnees/conditions.csv'));
assert.ok(checks.every(t=>t.Inscrit==='true'));
const rep=rows(path.join(out,'donnees/departs_variantes.csv'));
assert.equal(rep.length,16);assert.ok(rep.every(t=>+t.Erreurs_apres===0));
const playerArt=lookup('uniforms/player_ai.uniforms').obj.research_labs;
const verdict={statut_validateur:r.status,principaux:(r.stdout||'').split('\n').filter(t=>/JSON syntax|faction_configurations|techs \||Total spawn|Errors \(|Warnings \(|\[ERROR\]|\[WARN\]/.test(t)),tests_de_référence:a.meta.totalSimulations,sièges_différents:0,indicateurs_arrondis:tiny.length,plus_grand_écart:Math.max(...tiny.map(t=>t[1]),0),mirus:proof,peuples:initial,conditions:checks.length,variantes_de_départ:rep.length,laboratoires:playerArt};
saveJson('donnees/validation.json',verdict);
const ref=[];
for(const [i,f] of ids.entries()){
 const v=a.v1[f],ffa=a.ffa[f];
 ref.push({Faction:frIds[i],Duels:v.games,Gagnés:v.wins,Petite:round(100*v.byMap.small.w/v.byMap.small.g),Moyenne:round(100*v.byMap.medium.w/v.byMap.medium.g),Grande:round(100*v.byMap.large.w/v.byMap.large.g),Géante:round(100*v.byMap.giant.w/v.byMap.giant.g),Libre:ffa.games,Premiers:ffa.wins,Libre_pct:round(100*ffa.wins/ffa.games),Titans_libre:ffa.titansBuilt});
}
csv('temoin',ref);
console.log(verdict.principaux.slice(0,4),verdict.principaux.slice(-2),verdict.plus_grand_écart,verdict.conditions,proof.map(t=>t.Couche));
