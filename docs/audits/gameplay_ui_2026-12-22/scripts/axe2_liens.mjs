// Axes 2-4 : graphe des références depuis les 8 joueurs et les PNJ actifs. Entités manquantes, hors manifeste,
// valeurs d'action / filtres / tags inconnus, prérequis hors arbre.
import * as b from './base.mjs';
const {ent,entry,list,flat,uniq}=b;
const npcs=uniq([...b.uniform('player').npc_players_with_reputation]);
const man=Object.fromEntries(['unit','weapon','unit_item','ability','research_subject','buff','npc_reward','action_data_source','unit_skin','player','loadout'].map(k=>[k,b.manifest(k)]));
export const owners=new Map(); // "ext:id" -> Set(joueurs)
const issues=[];const mark=(gravité,type,où,détail,qui)=>issues.push({Gravité:gravité,Type:type,Entité:où,Détail:détail,Joueurs:qui});
const EXTS=['unit','weapon','unit_item','ability','research_subject','buff','npc_reward','action_data_source','unit_skin','loadout'];
const byId=new Map();for(const e of EXTS)for(const id of b.idsOf(e)){if(!byId.has(id))byId.set(id,[]);byId.get(id).push(e)}
// clé JSON -> extension attendue
const keyExt=k=>({unit:'unit',weapon:'weapon',buff:'buff',persistant_buff:'buff',action_data_source:'action_data_source',ability:'ability'}[k]);
export function reach(root,who){const q=[root];while(q.length){const [ext,id]=q.pop();const k=ext+':'+id;if(!owners.has(k))owners.set(k,new Set());const s=owners.get(k);if(s.has(who))continue;s.add(who);
  const o=ent(id,ext);if(!o)continue;
  if(ext==='player')continue;
  for(const [v,p,key] of b.strings(o)){const es=byId.get(v);if(!es)continue;
    if(/(^|\.)(name|description|hud_icon|tooltip_icon|tooltip_picture|icon|mesh|texture)$/.test(p))continue;
    if(ext==='research_subject'&&/prerequisites/.test(p))continue;
    for(const e of es){const parent=p.split('.').filter(x=>!/^\d+$/.test(x)).at(-1);
      if(e==='action_data_source'&&!/action_data_source/.test(parent))continue;
      if(e==='research_subject')continue;
      if(e==='unit_skin'&&!/skin/.test(p))continue;
      if(e==='unit'&&!/unit|ship|torpedo|squadron|strikecraft|spawn/.test(p))continue;
      if(e==='weapon'&&!/weapon/.test(p))continue;
      if(e==='unit_item'&&!/item/.test(p))continue;
      if(e==='ability'&&!/abilit/.test(p))continue;
      if(e==='buff'&&!/buff/.test(p))continue;
      if(e==='npc_reward'&&!/reward/.test(p))continue;
      if(e==='loadout'&&!/loadout/.test(p))continue;
      q.push([e,v])}}
}}
for(const f of [...b.factions,...npcs]){const p=b.player(f);if(!p){mark('haute','joueur introuvable',f,'',f);continue}
  const w=b.label[f]||f;for(const [v,pth] of b.strings(p))for(const e of byId.get(v)||[]){if(['buff','action_data_source','unit','unit_item','research_subject','npc_reward','loadout','ability','weapon'].includes(e)&&!/\.(name|race|tag)$/.test(pth)&&!/^\.ai\./.test(pth)&&!/unit_names/.test(pth))reach([e,v],w)}}
for(const f of b.factions)for(const r of b.subjects(f))reach(['research_subject',r],b.label[f]);
if(process.argv[1]?.endsWith('axe2_liens.mjs')){
const tags=new Set([...b.uniform('unit_tag').unit_tags.map(t=>t.name||t.id||t)]);
const weaponTags=new Set((b.uniform('weapon').weapon_tags||[]).map(t=>t.name||t.id||t));
const tfu=new Set((b.uniform('target_filter').common_target_filters||b.uniform('target_filter').target_filters||[]).map(t=>t.target_filter_id||t.id));
for(const [k,set] of owners){const i=k.indexOf(':'),ext=k.slice(0,i),id=k.slice(i+1),who=[...set];const e=entry(id,ext);
  if(e.error){mark('haute','JSON illisible',id+'.'+ext,`L${e.layer} : ${e.error}`,who);continue}
  if(!e.obj){mark('haute','fichier introuvable',id+'.'+ext,'',who);continue}
  if(man[ext]&&!man[ext].has(id))mark('haute','absent du manifeste',id+'.'+ext,'L'+e.layer,who);
  const o=e.obj;
  b.walk(o,(v,key,p)=>{const last=p.split('.').filter(x=>!/^\d+$/.test(x)).at(-1);
    if(typeof v==='string'){
      const x=keyExt(last);if(x&&!/^(all_child_buffs|all_buffs_on_current_spawner|operand_buff|parent_buff|trigger_event_weapon|fixed_one)$/.test(v)&&!ent(v,x)&&!/^\$/.test(v))mark('haute','référence cassée '+x,id+'.'+ext,p+' → '+v,who);
      if(/(^|_)unit_tags?$|^tags?$/.test(last)&&(ext==='unit'||/required_unit_tags/.test(p))&&!tags.has(v))mark('moyenne','tag d’unité non déclaré',id+'.'+ext,p+' → '+v,who);
      if((last==='tags'&&/weapon/.test(p))||last==='weapon_tags'||last==='any_weapon_tags'||(ext==='weapon'&&last==='tags'))if(!weaponTags.has(v))mark('moyenne','tag d’arme non déclaré',id+'.'+ext,p+' → '+v,who)}});
  // Actions : identifiants de valeurs et filtres résolus dans l'ADS
  if(ext==='ability'||ext==='buff'){const ads=o.action_data_source?ent(o.action_data_source,'action_data_source'):null;
    if(o.action_data_source&&!ads)continue;
    if(ads){const vals=new Set([...list(ads.action_values).map(a=>a.action_value_id)]);const filters=new Set(list(ads.target_filters).map(a=>a.target_filter_id));
      const mods=new Set(['unit','weapon','planet','empire','exotic','npc','unit_factory','strikecraft','player'].flatMap(s=>list(ads[`buff_${s}_modifiers`]).map(m=>m.buff_modifier_id||m[`buff_${s}_modifier_id`])));
      const ctxAll=new Set(b.strings(ads).filter(([,p,k])=>/_id$/.test(k)).map(([v])=>v));
      b.walk(o,(v,key,p)=>{if(typeof v!=='string')return;const last=p.split('.').filter(x=>!/^\d+$/.test(x)).at(-1);
        if(/_value$|^value_id$|^range$|^radius$|^cooldown_time$|^antimatter_cost$/.test(last)&&!vals.has(v)&&!ctxAll.has(v)&&v!=='fixed_one')mark('haute','valeur d’action inconnue',id+'.'+ext,p+' → '+v+' (ADS '+o.action_data_source+')',who);
        if(/^target_filter(_id)?$|^target_filters$/.test(last)&&!filters.has(v)&&!tfu.has(v))mark('haute','filtre inconnu',id+'.'+ext,p+' → '+v+' (ADS '+o.action_data_source+')',who)})}}
}
// Prérequis hors arbre pour chaque faction
for(const f of b.factions){const S=new Set(b.subjects(f)),w=b.label[f];const chk=(where,pre)=>{for(const r of flat(pre))if(!S.has(r))mark('haute','prérequis hors arbre',where,r+(ent(r,'research_subject')?'':' (recherche inexistante)'),[w])};
  for(const u of b.units(f)){const o=ent(u);chk(u+'.unit',o.build?.prerequisites);for(const m of list(o.weapons?.weapons)){chk(u+'.unit/arme '+m.weapon,m.required_research_prerequisites);if(m.required_unit_item&&!b.items(f).includes(m.required_unit_item))mark('haute','arme liée à un objet hors catalogue',u,m.required_unit_item,[w])}
    for(const a of list(o.abilities).flatMap(x=>list(x.abilities)))chk(a+'.ability',ent(a,'ability')?.level_prerequisites)}
  for(const i of b.items(f)){const o=ent(i,'unit_item');if(!o){mark('haute','objet introuvable',i,'',[w]);continue}chk(i+'.unit_item',o.build_prerequisites);chk(i+'.unit_item',o.item_level_prerequisites);for(const g of list(o.planet_type_groups))chk(i+'.unit_item/planète',g.build_prerequisites)}
  for(const r of S){const o=ent(r,'research_subject');if(!o){mark('haute','recherche introuvable',r,'',[w]);continue}chk(r+'.research_subject',o.prerequisites)}
}
b.csv('liens_problemes',issues);b.save('proprietaires',Object.fromEntries([...owners].map(([k,v])=>[k,[...v]])));
const g=Object.groupBy(issues,i=>i.Gravité+' '+i.Type);for(const[k,v]of Object.entries(g)){console.log('##',k,v.length);v.slice(0,40).forEach(x=>console.log('  ',x.Entité,'|',x.Détail,'|',x.Joueurs.slice(0,3).join(',')))}
console.log('entités atteintes',owners.size, Object.entries(Object.groupBy([...owners.keys()],k=>k.split(':')[0])).map(([k,v])=>k+':'+v.length).join(' '))}
