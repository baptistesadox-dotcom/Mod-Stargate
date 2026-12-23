// Portée des modificateurs : un modifier_type valide dans « planet_modifiers » peut être ignoré dans « unit_modifiers ».
import * as b from './base.mjs';
const {fs,path}=b;
const scope=k=>{const m=/(unit_factory|unit|weapon|planet|empire|exotic|npc|strikecraft|player|culture)_modifiers?$/.exec(k);return m?m[1]:null};
const exts=['unit','ability','buff','action_data_source','unit_item','research_subject','player','npc_reward'];
const seen=new Map();const use=[];
for(const l of [3,2,1,0])for(const ext of exts){const d=path.join(b.layers[l],'entities');if(!fs.existsSync(d))continue;
  for(const f of fs.readdirSync(d).filter(f=>f.endsWith('.'+ext))){const id=f.slice(0,-ext.length-1);let o;try{o=b.parse(fs.readFileSync(path.join(d,f),'utf8'))}catch{continue}
    const go=(v,sc,p,parent)=>{if(!v||typeof v!=='object')return;
      if(typeof v.modifier_type==='string'){const s=sc||'?';if(l>=2){if(!seen.has(v.modifier_type))seen.set(v.modifier_type,new Map());const m=seen.get(v.modifier_type);m.set(s,(m.get(s)||0)+1)}
        else if(b.layer(id,ext)===l+1)use.push({id,ext,l:l+1,type:v.modifier_type,s,p,v})}
      for(const[k,w]of Object.entries(v))go(w,scope(k)||(k==='additive_values'||k==='scalar_values'||/^\d+$/.test(k)||k==='modifiers'?sc:sc),p+'.'+k)};
    go(o,null,'')}}
const rows=[];
for(const u of use){const m=seen.get(u.type);const ok=m?.has(u.s);if(!ok)rows.push({Couche:'L'+u.l,Fichier:u.id+'.'+u.ext,Modificateur:u.type,Portée:u.s,PortéesConnues:m?[...m].map(([k,v])=>k+'×'+v).join(', '):'jamais employé en L3/L4',Chemin:u.p,Valeur:u.v.value??u.v.values??u.v.value_id??''})}
b.csv('modificateurs_portee',rows);
for(const [k,v] of Object.entries(Object.groupBy(rows,r=>[r.Couche,r.Fichier.split('.').at(-1),r.Modificateur,r.Portée,r.PortéesConnues].join(' | '))).sort((a,b)=>b[1].length-a[1].length))console.log(v.length,k,'::',v.slice(0,5).map(x=>x.Fichier.split('.')[0]).join(', '));
