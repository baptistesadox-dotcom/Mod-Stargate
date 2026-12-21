import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {LAYERS, PLAYABLE_FACTIONS, FACTION_LABELS} from '../../../../scripts/simulator/data_loader.mjs';
export const out=path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const root=path.resolve(out,'../../..');
export const sim=path.resolve(root,'scripts/simulator');
export const src=path.resolve(root,'mod/SGR2_Lore_Overhaul');
export const layers=LAYERS.map(s=>path.resolve(s));
export const ids=PLAYABLE_FACTIONS;
export const frIds=ids.map(i=>i==='sgr_goauld'?'Anubis':FACTION_LABELS[i]);
export const label=id=>frIds[ids.indexOf(id)]||id;
export const read=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'');
export const json=file=>JSON.parse(read(file));
export const fromOut=file=>json(path.join(out,file));
export const name=file=>path.relative(out,file).replace(/\\/g,'/');
export function save(file,s){
 const target=path.resolve(out,file);
 if(!target.startsWith(out+path.sep))throw Error(file);
 fs.mkdirSync(path.dirname(target),{recursive:true});
 fs.writeFileSync(target,s,'utf8');
}
export const saveJson=(file,o)=>save(file,JSON.stringify(o,null,2)+'\n');
export const round=(v,n=2)=>Number.isFinite(v)?+v.toFixed(n):null;
export const sum=arr=>arr.reduce((a,b)=>a+b,0);
export const avg=arr=>arr.length?sum(arr)/arr.length:null;
export const med=arr=>{const b=[...arr].sort((a,b)=>a-b);return b.length?(b[(b.length-1)>>1]+b[b.length>>1])/2:null};
export const uniq=arr=>[...new Set(arr)];
export const group=(a,f)=>Object.groupBy(a,f);
export const count=a=>Object.fromEntries(Object.entries(group(a,t=>t)).map(([k,v])=>[k,v.length]));
export const fmt=(v,n=1)=>v==null?'—':Number(v).toLocaleString('fr-FR',{minimumFractionDigits:n,maximumFractionDigits:n});
export const price=p=>[p?.credits||0,p?.metal||0,p?.crystal||0].join('/');
export const list=x=>Array.isArray(x)?x:x==null?[]:[x];
export const csv=(file,arr,keys=null)=>{
 if(!keys)keys=uniq(arr.flatMap(r=>Object.keys(r)));
 if(!keys.length)keys=['Faction','ID','Contrôle','Constat','Source'];
 const cell=v=>{
  let s=v==null?'':Array.isArray(v)?v.join(' | '):typeof v==='object'?JSON.stringify(v):typeof v==='number'?String(v).replace('.',','):String(v);
  if(typeof v!=='number' && /^[=+@\-\t\r]/.test(s))s="'"+s;
  return '"'+s.replaceAll('"','""').replace(/[\n\r]+/g,' ')+'"';
 };
 save('donnees/'+file+'.csv','\uFEFF'+[keys.map(cell).join(';'),...arr.map(r=>keys.map(k=>cell(r[k])).join(';'))].join('\r\n')+'\r\n');
};
export function rows(file){
 const raw=read(file).trimEnd().split(/\r?\n/).map(s=>[...s.matchAll(/"((?:[^"]|"")*)"/g)].map(m=>m[1].replace(/""/g,'"')));
 const keys=raw.shift();
 if(raw.some(a=>a.length!==keys.length))throw Error('Colonnes '+file);
 return raw.map(a=>Object.fromEntries(keys.map((k,i)=>[k,a[i]])));
}
const cache=new Map();
export function lookup(rel){
 if(!cache.has(rel)){
  const layer=layers.findIndex(l=>fs.existsSync(path.join(l,rel)));
  const file=layer>=0?path.join(layers[layer],rel):null;
  const raw=file?read(file):null;
  let obj=raw&&JSON.parse(raw);
  cache.set(rel,{obj,layer:layer+1,source:layer<0?'introuvable':'L'+(layer+1)+'/'+rel,raw});
 }
 return cache.get(rel);
}
export const entry=(id,ext='unit')=>lookup('entities/'+id+'.'+ext);
export const ent=(id,ext='unit')=>entry(id,ext).obj;
export const player=id=>ent(id,'player');
export const loc=lang=>Object.assign({},...layers.toReversed().map(d=>path.join(d,'localized_text/'+lang+'.localized_text')).filter(f=>fs.existsSync(f)).map(json));
export const at=(d,key,after=0)=>{let n=d.raw?.split('\n').findIndex((l,i)=>i>=after&&l.includes(key));return d.source+(n>=0?':'+(n+1):'')};
export const starter=(f,mode='normal')=>ent(mode+'_start_mode','start_mode').faction_configurations.find(c=>c.player_definition_id===f);
export const formation=c=>[...c.home_planet.starting_units_in_formations||[],c.home_planet.starting_units_in_hyperspace,c.home_planet.starting_units_in_gravity_well].flatMap(t=>(t?.required_units||[]).flatMap(v=>Array(typeof v.count==='number'?v.count:v.count?.[0]??1).fill(v.unit??v)));
export const isGoa=f=>f==='sgr_goauld'||f==='sgr_goauld_baal';
