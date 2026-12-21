import fs from 'node:fs';
import {layers,ids,ent,player,label,entry,loc,at,read,csv,saveJson,round,price,list,sum,uniq,count,group,starter,formation,lookup} from './base.mjs';
import {loadAllGameData} from '../../../../scripts/simulator/data_loader.mjs';
import assert from 'node:assert/strict';
const gd=loadAllGameData(),fr=loc('fr'),en=loc('en');
const issues=[],us=[],rs=[],ws=[],as=[],its=[],pla=[],deps=[],other=[],schedule=[],manifests=[],lang=[],gates=[],limits=[],twins=[],pathways=[];
const tech=t=>ent(t,'research_subject');
const mset=ext=>uniq(layers.flatMap((l,i)=>{
 const f=l+'/entities/'+ext+'.entity_manifest';return fs.existsSync(f)?JSON.parse(read(f)).ids||[]:[];
}));
const registered=Object.fromEntries(['unit','weapon','unit_item','ability','research_subject','buff','player','npc_reward','action_data_source','unit_skin'].map(k=>[k,new Set(mset(k))]));
const mark=(Type,Faction,ID,Problème,Preuve,Nature='à vérifier')=>issues.push({Type,Faction,ID,Nature,Problème,Preuve});
const join=a=>list(a).flat(Infinity).filter(x=>typeof x==='string');
const exo=r=>(r?.exotic_price||[]).map(x=>x.exotic_type+' ×'+x.count).join(' + ');
const explain=(r={})=>Object.entries(r).filter(([k])=>/modifiers$/.test(k)).flatMap(([k,arr])=>Array.isArray(arr)?arr.map(m=>[k.split('_')[0],m.modifier_type,m.value_behavior,m.value??m.values?.join('/')??'',m.tags?.join('/')||''].join(' ').trim()):JSON.stringify(arr));
const lines=(r,id='')=>{let a=[];function go(v,p){if(!v||typeof v!=='object')return;for(let [k,u] of Object.entries(v))if(typeof u==='string')a.push([u,p+'.'+k]);else go(u,p+'.'+k)}go(r,id);return a};
const numeric=s=>[...String(s||'').replace(/(?<=\d)[\u00a0\u202f ](?=\d{3}\b)/g,'').replace(/(?<=\d),(?=\d{3}\b)/g,'').replaceAll(',','.').matchAll(/\d+(?:\.\d+)?/g)].map(t=>+t[0]).sort((a,b)=>a-b);
function txt(kind,id,Faction,obj,source){
 const n=obj?.name,d=obj?.description,desc=fr[d]??'',descEn=en[d]??'';
 const ans={Nom_FR:fr[n]||'',Description_FR:desc,Nom_EN:en[n]||'',Description_EN:descEn,Clé_nom:n||'',Clé_description:d||''};
 const msg=[];
 if(n&&(!fr[n]||!en[n]))msg.push('nom absent dans une langue');
 if(d&&(!fr[d]||!en[d]))msg.push('description absente dans une langue');
 if(desc&&descEn&&JSON.stringify(numeric(desc))!==JSON.stringify(numeric(descEn)))msg.push('nombres FR/EN différents');
 if(msg.length)lang.push({Type:kind,Faction,ID:id,Signal:msg.join(' + '),...ans,Source:source});
 return ans;
}
function verify(k,id,Faction,ref){
 const d=entry(id,k);
 if(!d.obj)mark(k,Faction,id,'fichier non résolu',ref,'lien');
 if(registered[k]?.size&&!registered[k].has(id))mark(k,Faction,id,'absent des manifestes '+k,ref,'lien');
 return d;
}
for(const [k,s] of Object.entries(registered)){
 const m=lookup('entities/'+k+'.entity_manifest').obj?.ids||[];
 for(const id of m)manifests.push({Type:k,ID:id,Source:entry(id,k).source,Nb:m.filter(t=>t===id).length});
}
const baseUnits=p=>uniq([...p.buildable_units||[],...p.faction_buildable_units||[],...p.structures||[],...p.faction_structures||[],...p.buildable_strikecraft||[]]);
const extraUnits=p=>uniq([p.structure_builder?.ship,...p.ability_created_units||[]].filter(Boolean));
const npc=fs.readdirSync(layers[0]+'/entities').filter(i=>i.endsWith('.player')&&!ids.includes(i.slice(0,-7))).map(i=>i.slice(0,-7));
const local=ext=>fs.readdirSync(layers[0]+'/entities').filter(i=>i.endsWith('.'+ext)).map(i=>i.slice(0,-ext.length-1));
const knownU=uniq(ids.flatMap(i=>[...baseUnits(player(i)),...extraUnits(player(i))]));
const allU=uniq([...knownU,...npc.flatMap(i=>[...baseUnits(player(i)),...extraUnits(player(i))]),...local('unit')]);
const knownI=uniq(ids.flatMap(f=>[...player(f).ship_components,...player(f).planet_components]));
const knownAB=new Set(),knownWeapons=new Set();
function stats(uid){
 const u=ent(uid),w=u.weapons?.weapons||[];
 const a=w.map((mount,i)=>{
   const w=ent(mount.weapon,'weapon')||{},b=w.weapon_type==='planet_bombing',pd=w.tags?.includes('point_defense')??false;
   const rate=(b?w.bombing_damage:w.damage)/(w.cooldown_duration||1);
   return {i,w,id:mount.weapon,mount,b,pd,condition:mount.required_unit_item||join(mount.required_research_prerequisites).join('+'),rate:rate||0,range:w.range||0};
 });
 const add=lst=>sum(lst.map(x=>x.rate));
 const d=a.filter(x=>!x.condition&&!x.b),off=d.filter(x=>!x.pd);
 return {a,base:add(d),plain:add(off),pd:add(d.filter(x=>x.pd)),full:add(a.filter(x=>!x.b)),bomb:add(a.filter(x=>x.b&&!x.condition)),range:Math.max(0,...d.map(x=>x.range)),max:Math.max(0,...a.filter(x=>!x.b).map(x=>x.range)),min:off.length?Math.min(...off.map(x=>x.range)):0};
}
function abi(id,Faction,hosts,fac){
 const src=verify('ability',id,Faction,hosts.join(' ')), ab=src.obj;if(!ab)return;
 const ds=verify('action_data_source',ab.action_data_source,Faction,src.source),act=ab.active_actions??{};
 const av=Object.fromEntries((ds.obj?.action_values||[]).map(e=>[e.action_value_id,e.action_value?.values??e.action_value?.value??null]));
 const resolve=t=>t==null?'':av[t]??t;
 const prereqs=join(ab.level_prerequisites);
 const names=txt('capacité',id,Faction,ab.gui,src.source);
 const b=uniq(lines(ab).filter(([,k])=>/\.buff$|\.persistant_buff$/.test(k)).map(([i])=>i));
 for(const buff of b)verify('buff',buff,Faction,src.source);
 const filters=(ds.obj?.target_filters||[]).filter(f=>(act.target_filters||[]).includes(f.target_filter_id));
 const missing=prereqs.filter(x=>fac&&!fac.research.research_subjects.includes(x));
 if(missing.length)mark('capacité',Faction,id,'prérequis hors arbre '+missing.join(' '),src.source);
 const simulation=uniq(hosts.map(u=>gd.factions[fac?.fid]?.units[u]?.abilities.find(a=>a.id===id)).filter(Boolean).map(a=>a.kind));
 as.push({Faction,ID:id,...names,Supports:hosts,Type:ab.active_actions?'active':ab.passive_actions?'passive':'autre',Niveaux_unité:ab.min_required_unit_levels,Niveau:ab.level_source,Ultime:!!ab.is_ultimate_ability,Recherches:prereqs,Recharge_s:resolve(act.cooldown_time),Antimatière:resolve(act.antimatter_cost),Portée:resolve(act.range),Cible:act.targeting_type,Filtres:act.target_filters,Cibles_locales:filters.map(x=>JSON.stringify(x.target_filter)),Auto:act.auto_cast?.enabled_by_default_behavior,Effets_liés:b,Simulation:simulation.join('/')||'non classée sur porteur direct',Valeurs:Object.entries(av).map(([k,v])=>k+'='+list(v).join('/')),Données:ds.source,Source:src.source});
}
for(const f of [...ids,'annexe']){
 const Faction=f==='annexe'?'Annexe':label(f),p=f==='annexe'?null:{...player(f),fid:f};
 const all=p?uniq([...baseUnits(p),...extraUnits(p)]):allU.filter(u=>!knownU.includes(u));
 const comps=p?uniq([...p.ship_components,...p.planet_components]):local('unit_item').filter(i=>!knownI.includes(i));
 const abilities=new Map(),g=gd.factions[f];
 const addAb=(t,h)=>{if(!abilities.has(t))abilities.set(t,new Set());abilities.get(t).add(h);knownAB.add(t)};
 const ts=p?.research.research_subjects||[];
 const influences=new Map(ts.map(t=>[t,[]])),refs=new Set();
 const track=(o,k)=>{
   for(const [t,pos] of lines(o)){
    if(influences.has(t)){influences.get(t).push(k+pos);refs.add(t)}
   }
 };
 const testParents=(k,id,pres,source)=>{
  if(!p)return;
  for(let t of join(pres)){
   deps.push({Faction,Type:k,Objet:id,Requis:t,Inscrit:ts.includes(t),Source:source});
   if(!ts.includes(t))mark(k,Faction,id,'condition hors arbre '+t,source,'lien');
  }
 };
 const branch=(start)=>{
  const seen=new Set(),stack=new Set();
  function visit(r){
   if(stack.has(r)){mark('recherche',Faction,r,'cycle dans les prérequis',f);return}
   if(seen.has(r)||!ts.includes(r))return;
   stack.add(r);join(tech(r)?.prerequisites).forEach(visit);stack.delete(r);seen.add(r);
  }join(start).forEach(visit);return [...seen];
 };
 const available=all.filter(u=>ent(u));
 const facs=available.filter(id=>ent(id).unit_factory);
 if(p){
  const pl=entry(f,'player');
  const rest={...p};delete rest.research;delete rest.ai;delete rest.gui;delete rest.sounds;delete rest.unit_names;track(rest,'peuple');
  for(const thing of ts)track(tech(thing),thing);
  // Les drones portés par un projectile sont des unités sans entrée de construction.
  if(f==='sgr_ancients')for(const dr of ['ancients_drone','ancients_drone_siege'])track(ent(dr),dr);
  for(const t of p.ai.research_priorities||[])if(!ts.includes(t))mark('IA',Faction,t,'priorité absente de l’arbre',pl.source);
  for(const z of p.ai.priority_scheduler_overrides.entries)schedule.push({Faction,But:z.id,Priorité:z.priority,Disponibilité:z.availability??'par défaut',Règle:z.doctrine,Source:at(pl,'"'+z.id+'"')});
  for(const lim of p.unit_limits.global){
   const affected=available.filter(u=>ent(u)?.tags?.includes(lim.tag));
   limits.push({Faction,Balise:lim.tag,Plafond_initial:lim.unit_limit,Unités:affected,Source:at(pl,'"'+lim.tag+'"')});
  }
 }
 for(const i of comps){
  const x=verify('unit_item',i,Faction,f); if(!x.obj)continue;
  const it=x.obj;
  testParents('objet',i,[it.build_prerequisites,it.item_level_prerequisites],x.source);
  const planetGroups=it.planet_type_groups||[];
  for(const g of planetGroups)testParents('objet planétaire',i,g.build_prerequisites,x.source);
  track(it,i);
  if(it.ability)addAb(it.ability,i);
  const names=txt('objet',i,Faction,it,x.source);
  const tags=it.required_unit_tags||[];
  const eligible=available.filter(u=>tags.some(t=>ent(u)?.tags?.includes(t)));
  its.push({Faction,ID:i,...names,Type:it.item_type,Prix:price(it.price),Exotiques:exo(it),Temps_s:it.build_time,Limite:it.max_count_on_unit,Prérequis:join(it.build_prerequisites),Niveaux:join(it.item_level_prerequisites),Tags:tags,Compatible_au_moins_une_balise:eligible,Capacité:it.ability,Effets:[...explain(it),...explain(it.player_modifiers)],Source:x.source});
  its.at(-1).Mondes=uniq(planetGroups.flatMap(g=>g.planet_types||[]));
  its.at(-1).Prérequis_par_monde=planetGroups.filter(g=>g.build_prerequisites).map(g=>g.planet_types.join('/')+' → '+join(g.build_prerequisites).join(' + '));
  its.at(-1).Mutations=it.unit_mutations;
 }
 for(const uid of all){
  const src=verify('unit',uid,Faction,f), u=src.obj;if(!u)continue;
  const b=u.build??{},s=stats(uid),wx=s.a,kind=b.build_kind||u.strikecraft?.kind||'spécial';
  const skin=u.skin_groups?.[0]?.skins?.[0]||uid, ui=entry(skin,'unit_skin');
  const names=txt('unité',uid,Faction,ui.obj?.skin_stages?.[0]?.gui,ui.source);
  const hp=u.health?.levels?.[0]||{},H=hp.max_hull_points||0,A=hp.max_armor_points||0,S=hp.max_shield_points||0,rv=b.supply_cost||0;
  const pre=join(b.prerequisites),abs=uniq((u.abilities||[]).flatMap(t=>t.abilities||[]));
  const ind=u.weapons?.max_range_weapon_index;
  const factories=facs.filter(k=>ent(k)?.unit_factory?.build_kinds?.includes(kind));
  const v=gd.factions[f]?.units[uid];
  const alternatives=factories.length===1?ent(factories[0]).build?.prerequisites||[]:[];
  const gateFactory=alternatives.find(group=>group.every(x=>branch(pre).includes(x)))||join(alternatives);
  const route=branch([...pre,...gateFactory]);
  const maxTier=domain=>Math.max(-1,...route.map(r=>(tech(r)?.domain===domain)?tech(r).tier:-1));
  const effort=route.map(t=>tech(t));
  const unitLine={Faction,ID:uid,...names,Type:kind,Origine:p?(p.buildable_units.includes(uid)?'construction':p.structures.includes(uid)?'structure':p.buildable_strikecraft.includes(uid)?'escadrille':'création ou constructeur'):'hors liste principale',Balises:u.tags,Rôles:u.ship_roles,Coût:price(b.price),Exotiques:exo(b),Délai_s:b.build_time,Ravitaillement:rv,Emplacements:u.structure?.slots_required,Piste:u.structure?.slot_type,Coque:H,Blindage:A,Bouclier:S,PV_bruts:H+A+S,Force_blindage:hp.armor_strength,Durabilité:u.health?.durability,PV_par_place:rv?round((H+A+S)/rv):null,DPS_direct:round(s.plain),DPS_rapproché:round(s.pd),DPS_ouvert:round(s.base),DPS_tout_équipé:round(s.full),DPS_par_place:rv?round(s.plain/rv):null,DPS_planète:round(s.bomb),Portée_directe_min:s.min,Portée_ouverte_max:s.range,Portée_tout_équipé:s.max,Index_portée:ind,Portée_index:wx[ind]?.range,Montages:wx.length,Conditionnels:wx.filter(w=>w.condition).length,Escadrilles:u.carrier?.base_max_squadron_capacity||0,Vitesse:u.physics?.max_linear_speed,Saut:u.hyperspace?.speed,Charge_s:u.hyperspace?.charge_time,Capacités:abs,Conditions:pre,Chantiers:factories,Conditions_chantier_unique:gateFactory,Points_civils:maxTier('civilian')<0?0:g?.researchTiers.civilian[maxTier('civilian')],Points_militaires:maxTier('military')<0?0:g?.researchTiers.military[maxTier('military')],Total_recherches_s:sum(effort.map(t=>t.research_time)),Poids_IA:u.player_ai?.attack_ship_weight_scalar,Ratio_IA:u.player_ai?.max_count_to_fleet_supply_ratio,Skin:skin,Source_texte:ui.source,Source:src.source};
  us.push(unitLine); track(u,uid);testParents('unité',uid,b.prerequisites,src.source);
  if(p&&p.buildable_units.includes(uid)){
   const floor=[...effort,...(factories.length===1?[ent(factories[0]).build]:[]),b];
   pathways.push({Faction,ID:uid,Ouverture:formation(starter(f)).includes(uid),Déblocage:pre,Chantier:factories,Prérequis_indirects:gateFactory,Chaîne:route,N:route.length,Civil:maxTier('civilian'),Militaire:maxTier('military'),Cumul_s:unitLine.Total_recherches_s,Construction_s:b.build_time,Crédits:sum(floor.map(t=>t?.price?.credits||0)),Métal:sum(floor.map(t=>t?.price?.metal||0)),Cristal:sum(floor.map(t=>t?.price?.crystal||0)),Ultimes:sum(floor.flatMap(t=>t?.exotic_price||[]).filter(e=>e.exotic_type==='ultimate').map(e=>e.count)),Source:src.source});
   if(!factories.length)mark('unité',Faction,uid,'aucun chantier direct pour '+kind,src.source);
  }
  if(ind!=null&&wx[ind]&&wx[ind].range<s.range)mark('portée',Faction,uid,'index '+ind+' de '+wx[ind].range+' m inférieur au maximum sans option de '+s.range+' m',at(src,'max_range_weapon_index'),'approche à mesurer');
  abs.forEach(i=>addAb(i,uid));
  if(v){
   const cond=wx.filter(w=>w.condition);
   if(cond.length)gates.push({Faction,ID:uid,Montages:wx.length,Conditionnels:cond.length,Options:uniq(cond.map(w=>w.condition)),Brut_ouvert:round(s.base),Brut_complet:round(s.full),Direct_ouvert:round(s.plain),Direct_complet:round(sum(wx.filter(w=>!w.pd&&!w.b).map(w=>w.rate))),DPS_natif_pondéré_vaisseau:round(v.totalBaseDps),Source:src.source});
  }
  for(const w of wx){
   const o=w.w,wp=verify('weapon',w.id,Faction,src.source);knownWeapons.add(w.id);
   testParents('arme',uid,w.mount.required_research_prerequisites,src.source);
   if(w.mount.required_unit_item&&p&&!comps.includes(w.mount.required_unit_item))mark('arme',Faction,uid,'objet conditionnel absent '+w.mount.required_unit_item,src.source);
   ws.push({Faction,ID:uid,Index:w.i,Arme:w.id,Nom_FR:fr[o.name],Type:w.b?'planète':w.pd?'rapprochée':'directe',Condition:w.condition,Portée:w.range,Intervalle_s:o.cooldown_duration,Dégâts:w.b?o.bombing_damage:o.damage,Par_seconde:round(w.rate,3),Pénétration:o.penetration,Ciblage:o.uniforms_target_filter_id,Mode:o.firing?.firing_type,Salve:o.burst_pattern||o.effects?.burst_pattern,Passage:o.firing?.torpedo_firing_definition?.bypass_shields_chance,Balises:o.tags,Montage:w.mount.mesh_point,Source_unité:at(src,'"'+w.id+'"'),Source:wp.source});
  }
 }
 if(!p)for(const id of local('ability'))if(!knownAB.has(id))addAb(id,'capacité L1 non rattachée directement');
 for(const [id,support] of abilities){
  abi(id,Faction,[...support],p);
  const ab=ent(id,'ability');track(ab,id);if(ab?.action_data_source)track(ent(ab.action_data_source,'action_data_source'),ab.action_data_source);
 }
 if(!p)continue;
 const keys=new Map();
 for(const t of ts){
  const row=verify('research_subject',t,Faction,f);const r=row.obj;if(!r)continue;
  const xy=[r.domain,r.field,...r.field_coord].join('/');
  if(keys.has(xy))mark('recherche',Faction,t,'position partagée '+keys.get(xy),row.source);
  keys.set(xy,t);testParents('recherche',t,r.prerequisites,row.source);
  for(const k of join(r.prerequisites))if(tech(k)?.tier>r.tier)mark('recherche',Faction,t,'palier du parent supérieur '+k,row.source);
  const chain=branch([t]);
  const effects=explain(r);
  const special=Object.keys(r).filter(k=>['windfall','buff_providers','bonus_unit_limits','provides_dominant_culture_detection','npc_alliance'].includes(k));
  const children=influences.get(t)||[];
  const gate=children.filter(k=>!k.includes('.prerequisites')||!ts.includes(k.split('.')[0]));
  const names=txt('recherche',t,Faction,r,row.source);
  const signal=!effects.length&&!special.length&&!gate.length?(children.length?'étape intermédiaire uniquement':'aucun effet direct ou déblocage externe repéré'):'';
  rs.push({Faction,ID:t,...names,Branche:r.domain,Champ:r.field,Case:r.field_coord,Palier:r.tier,Points:g.researchTiers[r.domain]?.[r.tier],Prix:price(r.price),Exotiques:exo(r),Durée_s:r.research_time,Prérequis:join(r.prerequisites),Chaîne_s:sum(chain.map(t=>tech(t).research_time)),Effets:effects,Spécial:special,Buffs:r.buff_providers?.map(v=>v.buff),Conditions:r.required_product||r.simulation_option_is_active,Déblocages:uniq(gate.map(k=>k.split('.')[0])),Suivantes:uniq(children.filter(k=>ts.includes(k.split('.')[0])).map(k=>k.split('.')[0])),Liens:children.length,Rang_IA:(p.ai.research_priorities.indexOf(t)+1)||'',Signal:signal,Source:row.source});
 }
}
for(const [key,items] of Object.entries(group(us.filter(u=>u.Faction!=='Annexe'&&u.Skin),u=>u.Faction+' '+u.Skin))){
 if(items.length>1)twins.push({Faction:items[0].Faction,Skin:items[0].Skin,Nom:items[0].Nom_FR,Unités:items.map(x=>x.ID),Prérequis:items.map(x=>x.Conditions.join('+')),Prix:items.map(x=>x.Coût),Ravitaillement:items.map(x=>x.Ravitaillement)});
}
for(const [n,arr] of Object.entries({unites:us,recherches:rs,capacites:as,composants:its,armes:ws,conditions:deps,liaisons_a_verifier:issues,manifestes:manifests,comparaison_langues:lang,montages_conditionnels:gates,priorites_ia:schedule,limites:limits,habillages_partages:twins,parcours:pathways}))if(arr.length)csv(n,arr);
const brief={};
for(const [k,ar] of Object.entries({unites:us,recherches:rs,capacites:as,composants:its,armes:ws})){
 const focus=ar.filter(x=>x.Faction!=='Annexe'); const which=k==='armes'?'Arme':'ID';
 brief[k]={lignes:ar.length,principales:focus.length,distincts:uniq(focus.map(x=>x[which])).length,annexes_distinctes:uniq(ar.map(x=>x[which])).length-uniq(focus.map(x=>x[which])).length,par_faction:count(focus.map(x=>x.Faction))};
}
brief.diagnostics={notes:count(issues.map(x=>x.Type)),textes:count(lang.map(x=>x.Signal)),intermediaires:rs.filter(t=>t.Signal.includes('intermédiaire')).length,orphelines:rs.filter(t=>t.Signal.startsWith('aucun')).length,partages:twins.length,armes_conditionnelles:ws.filter(w=>w.Condition&&w.Faction!=='Annexe').length};
saveJson('donnees/perimetre.json',brief);
console.log(brief.diagnostics);
console.log(Object.entries(brief).map(([k,v])=>[k,v.distincts,v.principales,v.annexes_distinctes]));
