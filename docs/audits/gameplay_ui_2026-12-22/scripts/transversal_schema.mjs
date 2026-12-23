// Contrôle transversal : vocabulaire (clés et valeurs d'énumération) des fichiers L1/L2 atteignables,
// comparé à l'usage du jeu de base (L4), au framework (L3) et aux chaînes de l'exécutable.
import * as b from './base.mjs';
const {fs,path}=b;
const exts=['unit','weapon','ability','buff','action_data_source','unit_item','research_subject','unit_skin','player','npc_reward','start_mode','loadout'];
const readAll=(l,ext)=>{const d=path.join(b.layers[l],'entities');return fs.existsSync(d)?fs.readdirSync(d).filter(f=>f.endsWith('.'+ext)).map(f=>({id:f.slice(0,-ext.length-1),raw:b.strip(fs.readFileSync(path.join(d,f),'utf8'))})):[]};
const exe=fs.readFileSync(path.join(b.layers[3],'sins2.exe'),'latin1');
const inExe=s=>exe.includes(s);
// identifiant de contexte : extension + clé parente (sans index)
const ctx=p=>p.split('.').filter(s=>s&&!/^\d+$/.test(s));
const enumKeys=/(_type|_behavior|^type|^operator|^binding|_kind|rendering|^event_type|^ownership|^math_type|suffix|_source|_basis)$/;
const known=new Map(),vals=new Map();
for(const ext of exts){const K=new Set(),V=new Map();
  for(const l of [3,2])for(const {raw} of readAll(l,ext)){let o;try{o=b.parse(raw)}catch{continue}
    b.walk(o,(v,k,p)=>{const c=ctx(p);const key=c.at(-1);K.add((c.at(-2)||'')+'>'+key);K.add('*>'+key);if(typeof v==='string'&&enumKeys.test(key)){if(!V.has(key))V.set(key,new Set());V.get(key).add(v)}})}
  known.set(ext,K);vals.set(ext,V)}
const rows=[],dup=[],bad=[];
for(const l of [0,1])for(const ext of exts)for(const {id,raw} of readAll(l,ext)){
  if(b.layer(id,ext)!==l+1)continue; // surchargé
  for(const d of b.duplicates(raw))dup.push({Couche:'L'+(l+1),Fichier:id+'.'+ext,Clé:d.key,Ligne:d.line});
  let o;try{o=JSON.parse(raw)}catch(e){bad.push({Couche:'L'+(l+1),Fichier:id+'.'+ext,Erreur:e.message});try{o=b.parse(raw)}catch{continue}}
  b.walk(o,(v,k,p)=>{const c=ctx(p),key=c.at(-1),par=c.at(-2)||'';if(/^\d+$/.test(k))return;
    if(!known.get(ext).has('*>'+key))rows.push({Couche:'L'+(l+1),Fichier:id+'.'+ext,Genre:'clé inconnue du jeu de base',Chemin:par+'>'+key,Valeur:typeof v==='object'?'':String(v),DansExe:inExe(key)});
    else if(!known.get(ext).has(par+'>'+key)&&ext!=='player'&&ext!=='unit_skin')rows.push({Couche:'L'+(l+1),Fichier:id+'.'+ext,Genre:'clé à une place inhabituelle',Chemin:par+'>'+key,Valeur:typeof v==='object'?'':String(v),DansExe:true});
    if(typeof v==='string'&&enumKeys.test(key)&&vals.get(ext).get(key)&&!vals.get(ext).get(key).has(v)&&!/unit_type$|exotic_type|race|formation|build_kind|attack_target_type$|pip_type/.test(key))rows.push({Couche:'L'+(l+1),Fichier:id+'.'+ext,Genre:'valeur jamais employée par le jeu de base',Chemin:par+'>'+key,Valeur:v,DansExe:inExe(v)});
  })}
b.csv('schema_suspects',rows);b.csv('cles_dupliquees',dup);b.csv('json_invalides',bad);
const g=Object.entries(Object.groupBy(rows,r=>[r.Couche,r.Genre,r.Fichier.split('.').at(-1),r.Chemin,/valeur/.test(r.Genre)?r.Valeur:'',r.DansExe].join(' | '))).map(([k,v])=>[v.length,k,v[0].Fichier]).sort((a,b)=>b[0]-a[0]);
console.log('dupliquées',dup.length,'json stricts invalides',bad.length);dup.slice(0,60).forEach(d=>console.log(' ',d.Couche,d.Fichier,d.Clé,d.Ligne));bad.slice(0,10).forEach(d=>console.log(' ',d.Couche,d.Fichier,d.Erreur));
for(const x of g)console.log(x.join(' | '));
