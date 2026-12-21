// Contrôle d'identité du témoin avant d'interpréter les mesures ajoutées.
import {data,makeMatch,blocks,opts,compact,sizes,formats} from './grille.mjs';
import {simulateFullMatch} from '../../../../scripts/simulator/match_engine.mjs';
import {saveJson,ids,csv,fromOut,out,sum} from './base.mjs';
import {raw,fn} from './lecture.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const ref=data('actuel'),probe=await makeMatch(),monitor=[];
const part=new Map();
for(const b of blocks(20,40)){
 if(b.b!==b.z+2||!b.m&&(b.factions[0]!==b.z||b.factions[1]!==b.z+2))continue;
 for(const k of [0,b.factions.length-1]){
  const [roster,opt]=opts(b,k,'actuel');
  const a=simulateFullMatch(ref,roster,opt),r=probe.simulateFullMatch(ref,roster,opt);
  const x={...r,players:r.players.map(({obs,...p})=>p)};
  assert.deepEqual(a,x);
  part.set(b.key+'_'+k,[b.key,k,ids.indexOf(r.winnerFaction),+(r.winReason==='elimination'),r.durationSec,r.players.map(p=>compact(p))]);
  monitor.push({Format:formats[b.m],Taille:sizes[b.z],Graine:b.seed,Rotation:k,Blocs:b.key,Observations_identiques:true,Même_resultat_brut:null});
 }
}
assert.equal(monitor.length,24);
if(fs.existsSync(fn('actuel'))){
 const obj=fromOut('essais/actuel.json');
 assert.equal(createHash('sha256').update(fs.readFileSync(fn('actuel'))).digest('hex'),obj.sha256);
 let found=0;
 for(const {key,rot,w,e,t,p} of raw('actuel')){
  const result=part.get(key+'_'+rot);if(!result)continue;
  assert.deepEqual(result,[key,rot,w,e,t,p]);found++;
  monitor.find(u=>u.Blocs===key&&u.Rotation===rot).Même_resultat_brut=true;
 }
 assert.equal(found,monitor.length);
}
csv('controle_temoin',monitor);
console.log('Identité',monitor.length,'dont',monitor.filter(t=>t.Même_resultat_brut).length,'confirmés dans les archives brutes');
