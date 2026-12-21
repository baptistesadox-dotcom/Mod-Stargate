// Variantes locales pour isoler les montages conditionnels et la sélection de cibles.
import {read,sim,ent} from './base.mjs';
import {loadAllGameData} from '../../../../scripts/simulator/data_loader.mjs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
export * as model from '../../../../scripts/simulator/combat_engine.mjs';
export const open=loadAllGameData();
const file=path.join(sim,'data_loader.mjs');
const source=read(file).replaceAll('\r','');
const filter='if (wRef.required_unit_item || wRef.required_research_prerequisites) continue;';
assert.equal(source.split(filter).length,2);
const altered=source.replaceAll('import.meta.url',JSON.stringify(pathToFileURL(file).href)).replace(filter,'');
export const full=(await import('data:text/javascript;base64,'+Buffer.from(altered).toString('base64'))).loadAllGameData();
export function allowed(id,mounts,tech){
 const basic=ent(id).weapons?.weapons||[];
 const unlocked=m=>!(m.required_research_prerequisites||[]).length||m.required_research_prerequisites.some(g=>(Array.isArray(g)?g:[g]).every(t=>tech.has(t)));
 return mounts.map(w=>({...w,count:basic.filter(m=>m.weapon===w.id&&!m.required_unit_item&&unlocked(m)).length})).filter(w=>w.count>0);
}
