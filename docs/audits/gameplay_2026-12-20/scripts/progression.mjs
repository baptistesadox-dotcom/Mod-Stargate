import path from 'node:path';
import {ids,frIds,rows,entry,out,ent,at,loc,round,list,group,count,uniq,sum,csv,saveJson,player} from './base.mjs';
const tab=n=>rows(path.join(out,'donnees/'+n+'.csv'));
const units=tab('unites').filter(t=>t.Faction!=='Annexe'), rs=tab('recherches'),ab=tab('capacites').filter(t=>t.Faction!=='Annexe'),w=tab('armes').filter(t=>t.Faction!=='Annexe'),items=tab('composants').filter(t=>t.Faction!=='Annexe');
const split=v=>v?v.split(' | '):[];
const parse=s=>Number(s.replace(',','.'));
const progress=[],declines=[],target=[],energy=[],filter=[],modifs=[],missions=[],unique=[],limits=tab('limites');
const last=(row,k,from=0)=>row.raw.split('\n').findLastIndex((l,i)=>i>=from&&l.includes('"'+k+'"'))+1;
function source(row,k,n){let i=row.raw.split('\n').flatMap((l,i)=>l.includes('"'+k+'"')?[i+1]:[]);return row.source+(i[n]?':'+i[n]:'')}
const groupsBy=ar=>group(ar,t=>t.Faction);
for(const [f,Faction] of frIds.entries()){
 const ts=rs.filter(t=>t.Faction===Faction), us=units.filter(t=>t.Faction===Faction);
 const ws=w.filter(t=>t.Faction===Faction),amap=ab.filter(t=>t.Faction===Faction);
 const lim=limits.filter(r=>r.Faction===Faction);
 const comp=items.filter(t=>t.Faction===Faction);
 for(const u of us){
  {
   const ID=u.ID, src=entry(ID), d=src.obj, levels=d.levels?.levels||[],health=d.health?.levels||[];
   const limit=lim.filter(t=>split(t.Unités).includes(ID));
   const sourceBase={Faction,ID,Nom:u.Nom_FR};
   let myWeapons=ws.filter(t=>t.ID===ID), hints=d.ai?.attack_target_type_groups_matching_weapon;
   if(hints){
    const mounted=uniq(myWeapons.map(t=>t.Arme)), exact=mounted.includes(hints);
    const similar=mounted.filter(k=>k.split('__')[0]===hints);
    const old=ent(hints,'weapon');
    const gr=o=>o?.attack_target_type_groups?.join('+')||'';
    const common=mounted.filter(k=>old&&gr(old)&&gr(old)===gr(ent(k,'weapon')));
    const note=exact?'référence exacte':similar.length?'variante montée avec suffixe':common.length?'autre nom, mêmes groupes':old?'aucun groupe identique':'référence non résolue';
    target.push({...sourceBase,Classe:note,Référence:hints,Montées:mounted,Même_famille:similar,Groupes_identiques:common,Groupes_modèle:gr(old),Source:at(src,'"attack_target_type_groups_matching_weapon"')});
   }
   const eq=(d.carrier?.base_max_squadron_capacity||0),am=(d.antimatter?.max_antimatter||0);
   const maxAm=rank=>am+(levels[rank]?.unit_modifiers?.additive_values?.max_antimatter||0);
   if(levels.length>1){
    for(let i=0;i<levels.length;i++){
     const lv=levels[i], h=health[i], m=lv.unit_modifiers?.additive_values||{},me=lv.weapon_modifiers?.scalar_values||{};
     const sq=eq+(m.max_squadron_capacity||0), ammo=maxAm(i);
     progress.push({...sourceBase,Niveau:i+1,Coque:h?.max_hull_points,Blindage:h?.max_armor_points,Force:h?.armor_strength,Bouclier:h?.max_shield_points,Durabilité:d.health?.durability,Capacité_AM:ammo,Récupération_AM:round((d.antimatter?.antimatter_restore_rate||0)+(m.antimatter_restore_rate||0),4),Escadrilles_fixes:eq,Bonus_niveau:m.max_squadron_capacity||0,Capacité_escadrilles:sq,Dégâts_pct:round(100*(me.damage||0),4),Délai_pct:round(100*(me.cooldown_duration||0),4),Facteur_DPS_sans_borne:round((1+(me.damage||0))/(1+(me.cooldown_duration||0)),3),Facteur_DPS_modèle:round((1+(me.damage||0))/Math.max(.45,1+(me.cooldown_duration||0)),3),XP_vers_suivant:lv.experience_to_next_level,XP_à_la_mort:h?.experience_given_on_death,Limites:limit.map(t=>t.Balise+' ×'+t.Plafond_initial),Source:source(src,'max_hull_points',i)});
     if(!i||!h)continue;
     const prev=health[i-1];
     for(const [k,v] of Object.entries(h))if(typeof v==='number'&&v<prev[k]){
      declines.push({...sourceBase,Niveau:i+1,Variable:k,Avant:prev[k],Après:v,Delta:round(v-prev[k]),Écart_pct:round((v/prev[k]-1)*100),Classe:k==='experience_given_on_death'?'récompense adverse':'statistique en baisse',Source:source(src,k,i)});
     }
     let cd=me.cooldown_duration||0,old=levels[i-1]?.weapon_modifiers?.scalar_values?.cooldown_duration||0;
     if(Math.abs(cd-old)>.25)declines.push({...sourceBase,Niveau:i+1,Variable:'cooldown_duration',Avant:old,Après:cd,Delta:round(cd-old),Classe:'saut de cadence à vérifier',Source:src.source+':'+last(src,'cooldown_duration')});
    }
   }
   for(const a of amap.filter(t=>split(t.Supports).includes(ID))){
    const al=split(a.Niveaux_unité).map(parse), costs=split(a.Antimatière).map(parse);
    const available=Array.from({length:Math.max(1,levels.length)},(_,i)=>maxAm(i));
    const amount=Math.max(1,costs.length,al.length);
    for(let i=0;i<amount;i++){
     const n=(al[i]??al.at(-1)??0)+1, cap=available[n-1],charge=costs[i]??costs.at(-1)??0;
     const note=!Number.isFinite(charge)?'coût indirect':al.length&&cap==null?'rang hors niveaux déclarés':charge>Math.max(...available)?'dépasse le réservoir naturel':cap<charge?'attendre un niveau ou un bonus':'compatible sur chiffres de base';
     energy.push({...sourceBase,Capacité:a.ID,Type:a.Type,Rang:i+1,Niveau_minimum:n,Coût_AM:charge,AM_au_niveau:cap,AM_max:Math.max(...available),Recharge_s:split(a.Recharge_s)[i]||split(a.Recharge_s).at(-1),Portée:split(a.Portée)[i]||split(a.Portée).at(-1),Activation_auto:a.Auto,Source_capacité:a.Source,Source_unité:u.Source,Vérification:note});
    }
   }
   if(limit.length||ts.some(t=>/héros|unique/i.test(t.Description_FR)&&split(t.Déblocages).includes(ID))){
    const rev=ts.filter(t=>split(t.Déblocages).includes(ID));
    const mentions=rev.filter(t=>/héros|unique/i.test(t.Description_FR)&&u.Origine==='construction');
    unique.push({...sourceBase,Promesse:mentions.map(t=>t.ID),Plafonds:limit.map(t=>t.Balise+' ×'+t.Plafond_initial),Plafond_unitaire:limit.some(t=>t.Plafond_initial==='1'),Partagé:limit.filter(t=>split(t.Unités).length>1).map(t=>t.Unités),Preuve:limit.map(t=>t.Source),Description:mentions.map(t=>t.Description_FR),Source:u.Source});
   }
  }
 }
 for(const a of amap){
  const obj=ent(a.ID,'ability'), ds=ent(obj.action_data_source,'action_data_source');
  if(!obj.active_actions)continue;
  const act=obj.active_actions;
  for(const k of list(act.target_filters)){
   const f=ds?.target_filters?.find(ff=>ff.target_filter_id===k);
   filter.push({Faction,ID:a.ID,Type:act.targeting_type,Filtre:k,Local:!!f,Définition:f?.target_filter,Source:a.Données});
  }
 }
 for(const t of ts){
  const o=ent(t.ID,'research_subject');
  for(const k of ['unit','weapon']){
   for(const m of o[k+'_modifiers']||[]){
    let ar=k==='unit'?us:ws;
    const match=ar.filter(x=>!m.tags?.length||m.tags.some(k=>split(x.Balises).includes(k)));
    const full=ar.filter(x=>!m.tags?.length||m.tags.every(k=>split(x.Balises).includes(k)));
    modifs.push({Faction,ID:t.ID,Nom:t.Nom_FR,Type:k,Paramètre:m.modifier_type,Action:m.value_behavior,Valeur:m.value,Balises:m.tags,Au_moins_une:uniq(match.map(u=>u.ID)).length,Toutes:uniq(full.map(u=>u.ID)).length,Unités_possibles:uniq(match.map(u=>u.ID)),Armes_possibles:k==='weapon'?uniq(match.map(u=>u.Arme)):[],Source:t.Source});
   }
  }
 }
}
for(const [id,ar] of Object.entries({niveaux:progress,ruptures:declines,armes_ia:target,energie:energy,filtres:filter,portee_recherches:modifs,heros:unique}))csv(id,ar);
const details={niveaux:progress.length,coques:uniq(progress.map(t=>t.ID)).length,declins:count(declines.map(t=>t.Variable)),armes:count(target.map(t=>t.Classe)),energie:count(energy.map(t=>t.Vérification)),nonLocaux:count(filter.filter(t=>!t.Local).map(t=>t.Filtre)),modificateurs:modifs.length,sansBalises:modifs.filter(t=>!t.Au_moins_une).length,heros:unique.filter(t=>t.Promesse.length&&!t.Plafond_unitaire).map(t=>t.ID)};
saveJson('donnees/bilan_progression.json',details);
console.log(details);
