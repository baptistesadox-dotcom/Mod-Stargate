// Ce que les schemas ne voient pas : identifiants cites par une capacite ou un effet mais absents de sa source de donnees, entites, textes et images manquants.
'use strict';
const c=require('./build.cjs'),{fs,path,layers,phrases,known}=c;
const J=(id,x)=>{try{return c.entity(id,x)}catch{return null}};
const walk=(o,f,k='',p=null)=>{f(k,o,p);if(Array.isArray(o))o.forEach(x=>walk(x,f,k,o));else if(o&&typeof o==='object')for(const [a,b] of Object.entries(o))walk(b,f,a,o);};
const unif=new Set();for(const l of layers){const d=path.join(l,'uniforms');if(!fs.existsSync(d))continue;for(const f of fs.readdirSync(d))if(/action|special|uniform/.test(f)){try{walk(c.parse(fs.readFileSync(path.join(d,f),'utf8')),(k,v)=>{if(typeof v==='string'&&/_id$/.test(k))unif.add(v)})}catch{}}}
const tex=new Set();for(const l of layers){for(const d of ['textures','brushes']){const q=path.join(l,d);if(fs.existsSync(q))for(const f of fs.readdirSync(q))tex.add(f.toLowerCase().replace(/\.\w+$/,''))}}
const refExt={buff:'buff',unit:'unit',weapon:'weapon',ability:'ability',action_data_source:'action_data_source',persistant_buff:'buff'};
const out=new Set(),say=(a,b)=>out.add(a+' : '+b);
const texts=(id,o)=>walk(o,(k,v)=>{if(typeof v!=='string')return;
  if(/^(name|description|name_uppercase|localized_name)$/.test(k)&&/^sgr94/.test(v))phrases.forEach((p,i)=>{if(!p[v])say(id,'texte '+['fr','en'][i]+' '+v)});
  if(/^(hud_icon|tooltip_picture|tooltip_icon)$/.test(k)&&![...['','100','150','200']].some(s=>tex.has((v+s).toLowerCase())))say(id,'image '+v);
});
// sources atteignables : capacite -> ads ; effets lances par elle
function trace(ads,o,label,seen=new Set()){
  const D=J(ads,'action_data_source');if(!D)return say(label,'source '+ads);
  const vals=new Set((D.action_values||[]).map(v=>v.action_value_id)),tf=new Set((D.target_filters||[]).map(v=>v.target_filter_id)),
    mods=k=>new Set((D[k]||[]).map(v=>Object.values(v)[0]));
  const go=(o,label)=>walk(o,(k,v,p)=>{
    if(typeof v!=='string')return;
    if(/_value$|^value_id$|^(cooldown_time|range|active_duration|stacking_limit)$/.test(k)&&!vals.has(v)&&!unif.has(v))say(label,k+' inconnu '+v+' (source '+ads+')');
    if(/target_filter(_id)?$|^target_filters$/.test(k)&&!tf.has(v)&&!unif.has(v))say(label,'filtre '+v+' (source '+ads+')');
    if(k==='buff'&&!['current_buff','all_child_buffs'].includes(v)||k==='persistant_buff'){const b=J(v,'buff');if(!b)return say(label,'effet absent '+v);
      if((p.operator_type==='apply_buff'||k==='persistant_buff')&&!seen.has(v)){seen.add(v);go(b,v+'.buff');texts(v,b);}}
    if(k==='unit'&&(p.count||p.weight)){if(!J(v,'unit'))say(label,'unite '+v);else if(!J(v,'unit').hyperspace)say(label,v+' arrive par hyperespace sans moteur');}
    if(k==='unit_to_create'&&!J(v,'unit'))say(label,'unite '+v);
    if(k==='buff_on_created_unit'||k==='buff_on_agent'){const b=J(v,'buff');if(!b)say(label,'effet absent '+v);else if(!seen.has(v)){seen.add(v);go(b,v+'.buff');texts(v,b);}}
    if(k==='ability'&&!J(v,'ability'))say(label,'capacite '+v);
  });go(o,label);
}
let n=0;
for(const [k] of c.pending){const m=k.match(/^entities\/(.+)\.(\w+)$/);if(!m||/manifest/.test(m[2]))continue;const [,id,x]=m,o=J(id,x);n++;texts(id+'.'+x,o);
  if(x==='ability')trace(o.action_data_source,o,id+'.ability');
  if(x==='research_subject')for(const b of o.buff_providers||[])trace(b.action_data_source,{persistant_buff:b.buff},id);
  if(x==='unit'){for(const g of o.abilities||[])for(const a of g.abilities)if(!J(a,'ability'))say(id,'capacite '+a);for(const w of o.weapons?.weapons||[])if(!J(w.weapon,'weapon'))say(id,'arme '+w.weapon);
    for(const g of o.skin_groups)for(const s of g.skins)if(!J(s,'unit_skin'))say(id,'apparence '+s);for(const r of (o.build?.prerequisites||[]).flat())if(!J(r,'research_subject'))say(id,'recherche '+r);}
  if(x==='unit_item'){if(o.ability&&!J(o.ability,'ability'))say(id,'capacite '+o.ability);for(const r of [...(o.build_prerequisites||[]),...(o.planet_type_groups||[]).flatMap(g=>g.build_prerequisites||[])].flat())if(!J(r,'research_subject'))say(id,'recherche '+r);}
  if(x==='player')for(const [a,e] of [['buildable_units','unit'],['buildable_strikecraft','unit'],['ability_created_units','unit'],['ship_components','unit_item'],['planet_components','unit_item'],['structures','unit']])for(const i of o[a]||[])if(!J(i,e))say(id,a+' '+i);
}
console.log(n,'fichiers,',out.size,'defaut(s)');for(const s of out)console.log('  ',s);
