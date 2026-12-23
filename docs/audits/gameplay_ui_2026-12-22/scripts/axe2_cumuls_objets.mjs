// Axe 2 : cumul maximal recherche + objets (un par type, dans la limite des emplacements) + artefact + capacité propre.
import * as b from './base.mjs';
import {cumul} from './axe2_cumuls.mjs';
const {ent,list,flat,uniq,round,sum}=b;
const flatMods=o=>Object.entries(o||{}).filter(([k])=>/_modifiers$/.test(k)).flatMap(([k,v])=>Array.isArray(v)?v.map(m=>({scope:k.replace(/_modifiers$/,''),...m})):v&&typeof v==='object'?flatMods(v):[]);
const last=m=>m.value??m.values?.at(-1);
const arts=b.idsOf('unit_item').filter(i=>ent(i,'unit_item')?.is_artifact&&ent(i,'unit_item').item_type==='ship_component'&&b.uniform('galaxy_generator').fillings.artifacts.includes(i));
const watch=[['unit','ability_cooldown_duration'],['unit','strikecraft_build_time'],['unit','hyperspace_charge_time'],['weapon','cooldown_duration'],['weapon','damage'],['unit','max_shield_points'],['unit','max_armor_points'],['unit','max_hull_points'],['weapon','range'],['unit','max_antimatter']];
const rows=[];
for(const f of b.factions){const R=cumul(f);for(const id of b.units(f)){const u=ent(id);if(!u.build?.supply_cost&&u.build?.build_kind!=='starbase')continue;const slots=u.items?.levels?.at(-1)?.max_ship_component_count||0;if(!slots)continue;const T=list(u.tags),W=uniq(list(u.weapons?.weapons).map(x=>x.weapon)).map(x=>ent(x,'weapon')).filter(w=>w&&w.weapon_type!=='planet_bombing');
  const hit=(m,w)=>{if(m.ownership)return false;const t=list(m.tags);if(m.scope==='weapon')return (!m.weapon_type||m.weapon_type===w?.weapon_type)&&(!t.length||t.some(x=>list(w?.tags).includes(x)));const K=list(m.unit_kinds||m.build_kinds);return (!t.length||t.some(x=>T.includes(x)))&&(!K.length||K.includes(u.build?.build_kind))};
  const I=[...b.items(f),...arts].map(i=>[i,ent(i,'unit_item')]).filter(([,o])=>o&&o.item_type==='ship_component'&&list(o.required_unit_tags).some(t=>T.includes(t))&&!/factional/.test(JSON.stringify(o.is_factional_victory_item||'')));
  for(const [sc,mt] of watch){let best=null;for(const w of sc==='weapon'?W:[null]){const res=sum(R.filter(({m})=>m.scope===sc&&m.modifier_type===mt&&m.value_behavior==='scalar'&&hit(m,w)).map(({m})=>last(m)));
      const it=I.map(([i,o])=>[i,sum(flatMods(o).filter(m=>m.scope===sc&&m.modifier_type===mt&&m.value_behavior==='scalar'&&hit(m,w)).map(last))*(o.max_count_on_unit||1)]).filter(x=>x[1]).sort((a,c)=>Math.abs(c[1])-Math.abs(a[1]));const sel=it.slice(0,slots);const tot=res+sum(sel.map(x=>x[1]));const noArt=res+sum(it.filter(x=>!arts.includes(x[0])).slice(0,slots).map(x=>x[1]));if(!best||Math.abs(tot)>Math.abs(best.tot))best={tot,res,noArt,sel,w:w?.name}}
    if(best)rows.push({Faction:b.label[f],Unité:id,Modificateur:sc+'.'+mt,Recherche:round(best.res,3),SansArtefact:round(best.noArt,3),Maximum:round(best.tot,3),Objets:best.sel.map(x=>x[0]+' '+round(x[1],2))})}}}
b.csv('cumuls_objets',rows);
for(const [sc,mt] of watch){const k=sc+'.'+mt;console.log('##',k);for(const f of b.factions){const r=rows.filter(x=>x.Faction===b.label[f]&&x.Modificateur===k).sort((a,c)=>Math.abs(c.Maximum)-Math.abs(a.Maximum))[0];if(r)console.log('  ',b.label[f],r.Unité,'rech',r.Recherche,'| +objets',r.SansArtefact,'| +artefact',r.Maximum,'|',r.Objets.slice(0,5).join(', '))}}
