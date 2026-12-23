// Axe 1 : tableau complet des unités et montages d'armes des 8 factions.
import * as b from './base.mjs';
const {ent,list,flat,sum,round,uniq}=b;
const supEHP=(pts,arm)=>pts; // points bruts ; la réduction est appliquée séparément
export function weaponsOf(id){
  const u=ent(id);if(!u)return[];
  return list(u.weapons?.weapons).map((m,i)=>{const w=ent(m.weapon,'weapon')||{};const bomb=w.weapon_type==='planet_bombing';
    const cond=[m.required_unit_item,...flat(m.required_research_prerequisites)].filter(Boolean);
    const cd=w.cooldown_duration||1,dmg=bomb?w.bombing_damage:w.damage;
    return {i,id:m.weapon,w,bomb,cond,pd:list(w.tags).includes('point_defense'),dps:(dmg||0)/cd,range:w.range||0,pen:w.penetration||0,filter:w.uniforms_target_filter_id||'',types:list(w.attack_target_type_groups),bypass:w.bypass_shields_chance||0,affect:w.damage_affect_type}})}
export function row(f,id){
  const u=ent(id);if(!u)return null;const g=b.gui(id),bd=u.build||{},h=u.health?.levels||[],h0=h[0]||{},hn=h.at(-1)||{},ws=weaponsOf(id);
  const free=ws.filter(w=>!w.cond.length&&!w.bomb),dur=u.health?.durability||0;
  const main=free.filter(w=>!w.pd);const p=b.player(f);
  const mi=u.weapons?.max_range_weapon_index;
  const red=(a)=>1/(1-Math.min(.95,a/(a+100)));
  const raw=(h0.max_hull_points||0)+(h0.max_armor_points||0)+(h0.max_shield_points||0);
  const ehp=((h0.max_hull_points||0)+(h0.max_armor_points||0)+(h0.max_shield_points||0));
  const sup=bd.supply_cost||0,val=b.worth(bd.price);
  const dps=sum(free.map(w=>w.dps)),dpsAll=sum(ws.filter(w=>!w.bomb).map(w=>w.dps));
  return {Faction:b.label[f],ID:id,Nom:b.t(g.name),Couche:b.layer(id),Type:u.target_filter_unit_type,Kind:bd.build_kind||u.strikecraft?.kind||'',Groupe:bd.build_group_id||'',Tags:list(u.tags),
    Constructible:[...list(p.buildable_units),...list(p.faction_buildable_units)].includes(id)?'vaisseau':[...list(p.structures),...list(p.faction_structures)].includes(id)?'structure':list(p.buildable_strikecraft).includes(id)?'escadrille':'capacité',
    Rav:sup,Prix:b.price(bd.price),Valeur:val,Exo:b.exo(bd.exotic_price),Temps:bd.build_time||0,Prereq:flat(bd.prerequisites),PrereqPaliers:uniq(flat(bd.prerequisites).map(r=>ent(r,'research_subject')?.tier)),
    Coque:h0.max_hull_points||0,Blindage:h0.max_armor_points||0,Armure:h0.armor_strength||0,Bouclier:h0.max_shield_points||0,Durabilité:dur,PV:raw,PVmax:(hn.max_hull_points||0)+(hn.max_armor_points||0)+(hn.max_shield_points||0),Niveaux:h.length,
    DPS:round(dps,1),DPSprincipal:round(sum(main.map(w=>w.dps)),1),DPSoption:round(dpsAll,1),Bombardement:round(sum(ws.filter(w=>w.bomb).map(w=>w.dps)),1),Pen:dps?Math.round(sum(free.map(w=>w.dps*w.pen))/dps):0,
    PortéeMax:Math.max(0,...free.map(w=>w.range)),PortéeMin:main.length?Math.min(...main.map(w=>w.range)):0,IndexPortée:mi??'',PortéeIndex:mi!=null?ws[mi]?.range??'HORS':'',ArmeIndex:mi!=null?ws[mi]?.id??'':'',
    Escadrilles:u.carrier?.base_max_squadron_capacity||0,Vitesse:u.physics?.max_linear_speed||0,Hyper:u.hyperspace?.speed||0,Charge:u.hyperspace?.charge_time||0,
    PVparRav:sup?round(raw/sup,1):'',DPSparRav:sup?round(dps/sup,2):'',ValeurParRav:sup?round(val/sup,1):'',
    Emplacements:u.items?.levels?.[0]?.max_ship_component_count||0,EmplacementsMax:u.items?.levels?.at(-1)?.max_ship_component_count||0,Capacités:uniq(list(u.abilities).flatMap(a=>list(a.abilities))),Armes:Object.entries(Object.groupBy(ws,w=>w.id+(w.cond.length?'*':''))).map(([k,v])=>k+'×'+v.length),
    AntimatièreN1:u.levels?.levels?.[0]?.unit_modifiers?.additive_values?.max_antimatter??u.antimatter?.max_antimatter??0,Rôles:list(u.ship_roles),IA:u.player_ai,Cible:u.ai_attack_target?.attack_target_type,Source:b.src(id,'unit')}}
export const all=b.factions.flatMap(f=>b.units(f).map(id=>row(f,id)).filter(Boolean));
if(process.argv[1]?.endsWith('axe1_unites.mjs')){
  b.csv('unites',all);b.save('unites',all);
  const mounts=b.factions.flatMap(f=>b.units(f).flatMap(id=>weaponsOf(id).map(w=>({Faction:b.label[f],Unité:id,Montage:w.i,Arme:w.id,NomArme:b.t(w.w.name),Couche:b.layer(w.id,'weapon'),Type:w.w.weapon_type,Tir:w.w.firing?.firing_type,DPS:round(w.dps,1),Portée:w.range,Pen:w.pen,Filtre:w.filter,Cibles:w.types,Contournement:w.bypass,Tags:list(w.w.tags),Condition:w.cond}))));
  b.csv('montages',mounts);b.save('montages',mounts);console.log(all.length,'unités',mounts.length,'montages')}
