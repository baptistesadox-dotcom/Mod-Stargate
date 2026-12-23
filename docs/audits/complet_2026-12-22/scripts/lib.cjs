// Acces en lecture seule aux 4 couches. L1 = depot (ou copie du jeu avec AUDIT_JEU=1).
'use strict';
const fs=require('fs'),path=require('path');
const ROOT='C:/Users/baptiste/Mod-Stargate',MODS=process.env.LOCALAPPDATA.replace(/\\/g,'/')+'/sins2/mods';
const L=[process.env.AUDIT_JEU?MODS+'/SGR2_Lore_Overhaul':ROOT+'/mod/SGR2_Lore_Overhaul',MODS+'/modio/5762/mods/4286987',MODS+'/modio/5762/mods/4527333','C:/Program Files (x86)/Steam/steamapps/common/Sins2'];
const NOM=['L1 mod','L2 SGR2','L3 MEM','L4 jeu'];
const strip=s=>s.replace(/^\uFEFF/,'');
// Le moteur tolere commentaires et virgules en trop ? On parse strictement, puis de facon tolerante en le signalant.
function lenient(s){s=strip(s);let o='',i=0,q=false;while(i<s.length){const c=s[i];if(q){o+=c;if(c==='\\'){o+=s[i+1]??'';i+=2;continue}if(c==='"')q=false;i++;continue}if(c==='"'){q=true;o+=c;i++;continue}if(c==='/'&&s[i+1]==='/'){while(i<s.length&&s[i]!=='\n')i++;continue}if(c==='/'&&s[i+1]==='*'){i=s.indexOf('*/',i)+2;continue}o+=c;i++}
 o=o.replace(/,(\s*[}\]])/g,'$1').replace(/([}\]"0-9el])(\s*\n\s*)(["{\[])/g,'$1,$2$3');return JSON.parse(o)}
const cacheIdx={};
function index(d){if(cacheIdx[d])return cacheIdx[d];const m=new Map();for(let l=3;l>=0;l--){const p=path.join(L[l],d);if(!fs.existsSync(p))continue;for(const f of fs.readdirSync(p)){const k=f.toLowerCase();if(!m.has(k))m.set(k,[]);m.get(k).unshift({l,f,p:path.join(p,f)})}}return cacheIdx[d]=m}
const erreurs=[];const cache=new Map();
function read(p){if(cache.has(p))return cache.get(p);let v=null;const s=fs.readFileSync(p,'utf8');try{v=JSON.parse(strip(s))}catch(e){try{v=lenient(s);erreurs.push({p,e:e.message,tolere:true})}catch(e2){erreurs.push({p,e:e.message,tolere:false});v=null}}cache.set(p,v);return v}
const E=(id,ext)=>{if(typeof id!=='string')return null;const x=index('entities').get((id+'.'+ext).toLowerCase());return x?read(x[0].p):null};
const couche=(id,ext,d='entities')=>{const x=index(d).get((ext?id+'.'+ext:id).toLowerCase());return x?x[0].l:-1};
const has=(id,ext)=>index('entities').has((id+'.'+ext).toLowerCase());
const list=(ext,max=3)=>[...index('entities')].filter(([k,v])=>k.endsWith('.'+ext)&&v[0].l<=max).map(([k,v])=>v[0].f.slice(0,-ext.length-1));
const fichier=(d,n,exts)=>{if(!n)return null;for(const e of exts){const x=index(d).get((n+e).toLowerCase());if(x)return x[0]}return null};
const loc={};for(const g of ['fr','en']){loc[g]={};for(let l=3;l>=0;l--){const p=path.join(L[l],'localized_text',g+'.localized_text');if(fs.existsSync(p))Object.assign(loc[g],read(p))}}
const T=(k,g='fr')=>loc[g][k];
const PJ=['sgr_tauri','sgr_ancients','sgr_asgard','sgr_goauld','sgr_goauld_baal','sgr_wraith','sgr_asurans','sgr_ori'];
const COURT={sgr_tauri:"Tau'ri",sgr_ancients:'Anciens',sgr_asgard:'Asgard',sgr_goauld:'Anubis',sgr_goauld_baal:"Ba'al",sgr_wraith:'Wraith',sgr_asurans:'Asurans',sgr_ori:'Ori'};
const PNJ=list('player',2).filter(p=>/npc|pirate|militia|guardian/i.test(p));
const gui=u=>{const U=E(u,'unit');const s=U&&E(U.skin_groups?.[0]?.skins?.[0],'unit_skin');return s?.skin_stages?.[0]?.gui||null};
const nom=(u,g='fr')=>{const k=gui(u)?.name;return (k&&T(k,g))||k||u};
// parcours : chemin sans indices
function* walk(v,p=''){if(Array.isArray(v)){for(const x of v)yield* walk(x,p+'[]')}else if(v&&typeof v==='object'){for(const k in v){yield [p+'.'+k,v[k],k,v];yield* walk(v[k],p+'.'+k)}}}
const csv=(f,rows,head)=>{fs.mkdirSync(path.dirname(f),{recursive:true});const q=x=>{x=x===undefined||x===null?'':typeof x==='object'?JSON.stringify(x):String(x);return /[;"\n]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x};fs.writeFileSync(f,'\uFEFF'+[head,...rows.map(r=>Array.isArray(r)?r:head.map(h=>r[h]))].map(r=>r.map(q).join(';')).join('\n')+'\n')};
const DATA=process.env.AUDIT_DATA||path.join(require('os').tmpdir(),'audit_complet_mod');
fs.mkdirSync(DATA,{recursive:true});
module.exports={fs,path,ROOT,MODS,L,NOM,index,read,E,has,list,couche,fichier,loc,T,PJ,COURT,PNJ,gui,nom,walk,csv,DATA,erreurs,strip,lenient};
