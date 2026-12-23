// Axe 3 : composants de vaisseau, de base stellaire, de planète et artefacts.
import * as b from './base.mjs';
const {ent,list,flat,uniq,sum,round}=b;
const flatMods=o=>Object.entries(o||{}).filter(([k])=>/_modifiers$/.test(k)).flatMap(([k,v])=>Array.isArray(v)?v.map(m=>({scope:k.replace(/_modifiers$/,''),...m})):v&&typeof v==='object'?flatMods(v):[]);
export const fmt=m=>{const v=m.value??m.values;const vs=list(v).map(x=>m.value_behavior==='scalar'?round(x*100,1)+'%':(x>0?'+':'')+x).join('/');return [m.scope,m.modifier_type,vs,list(m.tags).join('/'),m.weapon_type,m.ownership].filter(Boolean).join(' ')};
const rows=[],issues=[];const mark=(f,t,id,d)=>issues.push({Faction:f,Type:t,Objet:id,Nom:b.t(ent(id,'unit_item')?.name),Détail:d});
export function describeAbility(aid){const a=ent(aid,'ability');if(!a)return[];const ads=ent(a.action_data_source,'action_data_source');const o=[];
  const avs=list(ads?.action_values).map(v=>v.action_value_id+'='+list(v.action_value?.values??v.action_value?.value).join('/')+(v.action_value?.transform_type?'·'+v.action_value.transform_type:''));
  const bm=['unit','weapon','planet','empire','exotic','npc','unit_factory'].flatMap(s=>list(ads?.[`buff_${s}_modifiers`]).map(m=>{const x=m[`buff_${s}_modifier`]||m;return s+' '+x.modifier_type+' '+x.value_behavior+' '+(x.value_id||'')}));
  return [...avs,...bm]}
for(const f of b.factions){const F=b.label[f],p=b.player(f),I=b.items(f),U=b.units(f).filter(u=>ent(u));const groups=new Set([...list(p.ship_component_build_groups),...list(p.planet_component_build_groups)].map(g=>g.id));
  const worlds=new Map(list(p.planet_types).map(t=>[t.planet_type,t]));
  for(const id of I){const o=ent(id,'unit_item');if(!o){mark(F,'introuvable',id,'');continue}
    const T=list(o.required_unit_tags),host=o.item_type==='planet_component'?[]:U.filter(u=>(ent(u).items?.levels||[]).length&&(!T.length||T.some(t=>list(ent(u).tags).includes(t))));
    const M=flatMods(o);const pw=uniq(list(o.planet_type_groups).flatMap(g=>list(g.planet_types)));
    if(o.item_type!=='planet_component'&&!host.length&&!o.is_artifact)mark(F,'aucun hôte compatible',id,T.join('/'));
    if(o.item_type!=='planet_component'&&host.length){const slots=Math.max(...host.map(u=>ent(u).items.levels.at(-1).max_ship_component_count||0));if(!slots)mark(F,'hôtes sans emplacement',id,host.join(','))}
    if(o.build_group_id&&!groups.has(o.build_group_id))mark(F,'groupe de construction absent',id,o.build_group_id);
    if(!o.build_group_id&&!o.is_artifact)mark(F,'sans groupe de construction',id,o.item_type);
    if(o.item_type==='planet_component'){for(const m of M)if(m.scope==='unit')mark(F,'modificateur de vaisseau sur une planète',id,fmt(m));for(const w of pw)if(!worlds.has(w))mark(F,'type de planète inconnu de la faction',id,w);const col=pw.filter(w=>worlds.get(w)?.can_ever_be_colonized!==false);if(pw.length&&!col.length)mark(F,'aucune planète colonisable compatible',id,pw.join('/'))}
    else for(const m of M)if(m.scope==='planet')mark(F,'modificateur planétaire sur un vaisseau',id,fmt(m));
    const free=!b.worth(o.price)&&!list(o.exotic_price).length;if(free&&!o.is_artifact)mark(F,'objet gratuit',id,'');
    if(!M.length&&!o.ability&&!list(o.unit_mutations).length&&!o.is_loot&&!o.trade_capacity_points&&!list(o.weapons).length&&!U.some(u=>JSON.stringify(ent(u)).includes('"'+id+'"')))mark(F,'aucun effet détecté',id,Object.keys(o).join(','));
    const pre=uniq([...flat(o.build_prerequisites),...list(o.planet_type_groups).flatMap(g=>flat(g.build_prerequisites))]);
    rows.push({Faction:F,ID:id,Nom:b.t(o.name),Couche:b.layer(id,'unit_item'),Type:o.item_type,Artefact:!!o.is_artifact,Groupe:o.build_group_id||'',Prix:b.price(o.price),Valeur:b.worth(o.price),Exo:b.exo(o.exotic_price),ExoN:b.exoN(o.exotic_price),Temps:o.build_time,Max:o.max_count_on_unit,Niveaux:list(o.item_level_prerequisites).length+1,Tags:T,Hôtes:host,NiveauPlanète:o.required_planet_level??'',Planètes:pw,PrérequisPalier:pre.length?Math.max(...pre.map(r=>ent(r,'research_subject')?.tier??9)):'',Prérequis:pre,Modificateurs:M.map(fmt),Capacité:o.ability||'',Actif:o.ability?!!ent(o.ability,'ability')?.active_actions:false,Effets:o.ability?describeAbility(o.ability):[],Clés:Object.keys(o).filter(k=>!['version','item_type','hud_icon','tooltip_icon','tooltip_picture','name','description','build_time','price','exotic_price','required_unit_tags','build_prerequisites','max_count_on_unit','build_group_id','ability','planet_type_groups'].includes(k)&&!/_modifiers$/.test(k)),Icône:o.hud_icon||'',Illustration:o.tooltip_picture||'',Description:b.plain(b.t(o.description))})}
  // Doublons d'effet : mêmes modificateurs et même capacité
  const R=rows.filter(r=>r.Faction===F&&!r.Artefact);for(const g of Object.values(Object.groupBy(R.filter(r=>r.Modificateurs.length||r.Capacité),r=>r.Modificateurs.join(';')+'#'+r.Capacité+'#'+r.Effets.join(';')+(r.Type))))if(g.length>1)mark(F,'effets identiques',g[0].ID,g.map(x=>x.ID+' ['+x.Tags.join('/')+x.Planètes.length+'p '+x.Prix+']').join(' = '));
}
b.csv('objets',rows);b.save('objets',rows);b.csv('objets_problemes',issues);
if(process.argv[1]?.endsWith('axe3_objets.mjs')){for(const[k,v]of Object.entries(Object.groupBy(issues,i=>i.Type))){console.log('##',k,v.length);v.slice(0,50).forEach(x=>console.log('  ',x.Faction,x.Objet,'|',x.Nom,'|',x.Détail))}
for(const f of b.factions){const R=rows.filter(r=>r.Faction===b.label[f]);console.log(b.label[f],R.length,Object.entries(Object.groupBy(R,r=>r.Artefact?'artefact':r.Type)).map(([k,v])=>k+':'+v.length).join(' '),'groupes',JSON.stringify(b.player(f).ship_component_build_groups?.map(g=>g.id)),JSON.stringify(b.player(f).planet_component_build_groups?.map(g=>g.id+':'+g.column_count)))}}
