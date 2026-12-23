// Socle commun : résolution des 4 couches (L1 overhaul > L2 SGR2 > L3 M.E.M > L4 jeu de base), lecture seule.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export {fs,path};
const ici=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
// AUDIT_OUT : refaire un contrôle ailleurs sans écraser les données de l'audit.
export const out=process.env.AUDIT_OUT?path.resolve(process.env.AUDIT_OUT):ici;
export const root=path.resolve(ici,'../../..');
const mods=path.join(process.env.LOCALAPPDATA,'sins2/mods');
export const installed=path.join(mods,'SGR2_Lore_Overhaul');
export const layers=[process.env.SGR2_MOD_DIR||path.join(root,'mod/SGR2_Lore_Overhaul'),
  path.join(mods,'modio/5762/mods/4286987'),path.join(mods,'modio/5762/mods/4527333'),
  process.env.SINS2_DIR||'C:/Program Files (x86)/Steam/steamapps/common/Sins2'];
export const factions=['sgr_ancients','sgr_asgard','sgr_goauld','sgr_goauld_baal','sgr_wraith','sgr_tauri','sgr_asurans','sgr_ori'];
export const label={sgr_ancients:'Anciens',sgr_asgard:'Asgard',sgr_goauld:'Anubis',sgr_goauld_baal:'Baal',sgr_wraith:'Wraith',sgr_tauri:"Tau'ri",sgr_asurans:'Asurans',sgr_ori:'Ori'};
export const strip=s=>s.replace(/^\uFEFF/,'');
// Le jeu accepte des virgules finales et des commentaires dans certains fichiers L4.
export function parse(s){s=strip(s);try{return JSON.parse(s)}catch{return lenient(s)}}
// Analyseur tolérant : virgules manquantes ou finales, commentaires. Les fichiers concernés sont listés par transversal_schema.
export function lenient(s){let i=0;
  const ws=()=>{for(;;){while(i<s.length&&/[\s,]/.test(s[i]))i++;if(s[i]==='/'&&s[i+1]==='/'){while(i<s.length&&s[i]!=='\n')i++}else if(s[i]==='/'&&s[i+1]==='*'){i=s.indexOf('*/',i)+2}else break}};
  const str=()=>{let j=i+1;while(s[j]!=='"'){if(s[j]==='\\')j++;j++}const v=JSON.parse(s.slice(i,j+1).replace(/[\n\r\t]/g,' '));i=j+1;return v};
  const val=()=>{ws();const c=s[i];if(c==='{'){i++;const o={};for(;;){ws();if(s[i]==='}'){i++;return o}if(i>=s.length)throw Error('fin inattendue');const k=str();ws();if(s[i]!==':')throw Error('deux-points attendus à '+i);i++;o[k]=val()}}
    if(c==='['){i++;const a=[];for(;;){ws();if(s[i]===']'){i++;return a}if(i>=s.length)throw Error('fin inattendue');a.push(val())}}
    if(c==='"')return str();const m=/^(true|false|null|-?[\d.]+(?:[eE][+-]?\d+)?)/.exec(s.slice(i,i+40));if(!m)throw Error('valeur illisible à '+i+' '+s.slice(i,i+30));i+=m[0].length;return JSON.parse(m[0].replace(/^(-?)\./,'$10.').replace(/\.$/,'.0'))};
  return val()}
// Clés dupliquées : JSON.parse garde silencieusement la dernière.
export function duplicates(text){
  const found=[],stack=[];let i=0;const n=text.length;
  while(i<n){const c=text[i];
    if(c==='{'){stack.push({keys:new Set(),obj:true,want:true});i++}
    else if(c==='['){stack.push({obj:false});i++}
    else if(c==='}'||c===']'){stack.pop();i++}
    else if(c===','){const t=stack.at(-1);if(t?.obj)t.want=true;i++}
    else if(c==='"'){let j=i+1;while(text[j]!=='"'){if(text[j]==='\\')j++;j++}
      const t=stack.at(-1);if(t?.obj&&t.want){const k=text.slice(i+1,j);if(t.keys.has(k))found.push({key:k,line:text.slice(0,i).split('\n').length});t.keys.add(k);t.want=false}
      i=j+1}
    else i++}
  return found}
// Index : nom de fichier -> couche la plus prioritaire
const indexes=new Map();
export function index(dir){
  if(!indexes.has(dir)){const m=new Map();
    layers.forEach((l,n)=>{const d=path.join(l,dir);if(fs.existsSync(d))for(const f of fs.readdirSync(d)){const k=f.toLowerCase();if(!m.has(k))m.set(k,{file:path.join(d,f),name:f,layer:n+1,all:[n+1]});else m.get(k).all.push(n+1)}});
    indexes.set(dir,m)}
  return indexes.get(dir)}
const cache=new Map();
export function entry(id,ext,dir='entities'){
  const k=dir+'/'+id+'.'+ext;
  if(!cache.has(k)){const hit=index(dir).get((id+'.'+ext).toLowerCase());let r={obj:null,layer:0,file:null,raw:null,id,ext};
    if(hit){const raw=strip(fs.readFileSync(hit.file,'utf8'));let o=null,error=null;try{o=parse(raw)}catch(e){error=e.message}r={obj:o,error,layer:hit.layer,file:hit.file,raw,id,ext,all:hit.all}}
    cache.set(k,r)}
  return cache.get(k)}
export const ent=(id,ext='unit')=>id?entry(id,ext).obj:null;
export const layer=(id,ext='unit')=>entry(id,ext).layer;
export const idsOf=ext=>[...index('entities').values()].filter(v=>v.name.endsWith('.'+ext)).map(v=>v.name.slice(0,-ext.length-1));
export const src=(id,ext)=>{const e=entry(id,ext);return e.layer?`L${e.layer}/entities/${id}.${ext}`:'introuvable'};
export function line(id,ext,needle){const r=entry(id,ext).raw;if(!r)return null;const n=r.split('\n').findIndex(l=>l.includes(needle));return n<0?null:n+1}
export const manifest=ext=>new Set(layers.flatMap(l=>{const f=path.join(l,'entities',ext+'.entity_manifest');return fs.existsSync(f)?parse(fs.readFileSync(f,'utf8')).ids||[]:[]}));
export const loc=lang=>Object.assign({},...layers.toReversed().map(d=>path.join(d,'localized_text',lang+'.localized_text')).filter(f=>fs.existsSync(f)).map(f=>parse(fs.readFileSync(f,'utf8'))));
export const fr=loc('fr'),en=loc('en');
export const t=k=>k==null?'':fr[k]??'['+k+']';
export const plain=s=>String(s??'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
// Uniforms : fusion par clé ; les tableaux s'ajoutent sauf « overwrite_<clé> ».
// player_ai.uniforms est une copie complète dans L1 et L3 : la couche la plus prioritaire remplace les autres.
export function uniform(name){
  if(name==='player_ai')for(const l of layers){const f=path.join(l,'uniforms',name+'.uniforms');if(fs.existsSync(f))return parse(fs.readFileSync(f,'utf8'))}
  let r={};
  for(const l of layers.toReversed()){const f=path.join(l,'uniforms',name+'.uniforms');if(!fs.existsSync(f))continue;const o=parse(fs.readFileSync(f,'utf8'));r=merge(r,o)}
  return r}
function merge(a,b){const r={...a};for(const[k,v]of Object.entries(b)){if(k.startsWith('overwrite_'))continue;
  if(Array.isArray(v)&&Array.isArray(a[k])&&!b['overwrite_'+k])r[k]=[...a[k],...v];
  else if(v&&typeof v==='object'&&!Array.isArray(v)&&a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k]))r[k]=merge(a[k],v);
  else r[k]=v}return r}
export const list=x=>x==null?[]:Array.isArray(x)?x:[x];
export const uniq=a=>[...new Set(a)];
export const sum=a=>a.reduce((x,y)=>x+y,0);
export const round=(v,n=2)=>Number.isFinite(v)?+v.toFixed(n):v;
export const flat=x=>list(x).flat(Infinity).filter(s=>typeof s==='string');
export function walk(o,f,p=''){if(o&&typeof o==='object'){for(const[k,v]of Object.entries(o)){f(v,k,p+'.'+k,o);walk(v,f,p+'.'+k)}}}
export function strings(o){const a=[];walk(o,(v,k,p)=>{if(typeof v==='string')a.push([v,p,k])});return a}
export const price=p=>[p?.credits||0,p?.metal||0,p?.crystal||0].join('/');
export const worth=p=>(p?.credits||0)+2.0*(p?.metal||0)+2.0*(p?.crystal||0);
export const exo=a=>list(a).map(x=>x.exotic_type+'×'+x.count).join(' ');
export const exoN=a=>sum(list(a).map(x=>x.count||0));
export function csv(file,rows,keys){
  keys??=uniq(rows.flatMap(r=>Object.keys(r)));
  const cell=v=>{let s=v==null?'':Array.isArray(v)?v.map(x=>typeof x==='object'?JSON.stringify(x):x).join(' | '):typeof v==='object'?JSON.stringify(v):typeof v==='number'?String(v).replace('.',','):String(v);if(typeof v!=='number'&&/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""').replace(/[\r\n]+/g,' ')+'"'};
  fs.mkdirSync(path.join(out,'donnees'),{recursive:true});
  fs.writeFileSync(path.join(out,'donnees',file+'.csv'),'\uFEFF'+[keys.map(cell).join(';'),...rows.map(r=>keys.map(k=>cell(r[k])).join(';'))].join('\r\n')+'\r\n')}
export const save=(file,o)=>{const f=path.join(out,'donnees',file+'.json');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(o,null,1)+'\n')};
export const load=file=>JSON.parse(fs.readFileSync(path.join(out,'donnees',file+'.json'),'utf8'));
// Contenu d'une faction
export const player=f=>ent(f,'player');
export function units(f){const p=player(f);return uniq([...p.buildable_units||[],...p.faction_buildable_units||[],...p.structures||[],...p.faction_structures||[],...p.buildable_strikecraft||[],...(p.structure_builder?.ship?[p.structure_builder.ship]:[]),...p.ability_created_units||[]])}
export const items=f=>uniq([...player(f).ship_components||[],...player(f).planet_components||[],...player(f).faction_ship_components||[],...player(f).faction_planet_components||[]]);
export const subjects=f=>uniq([...player(f).research?.research_subjects||[],...player(f).research?.faction_research_subjects||[]]);
export const skinOf=id=>{const u=ent(id);return u?.skin_groups?.[0]?.skins?.[0]||id};
export const gui=id=>ent(skinOf(id),'unit_skin')?.skin_stages?.[0]?.gui||{};
export const nameOf=id=>t(gui(id).name);
