// Axe 5 : factions mineures. Statut, marchés, enchères, réputation, raids, unités et prérequis.
import * as b from './base.mjs';
const {ent,list,flat,uniq,sum}=b;
const P=b.uniform('player'),fill=b.uniform('galaxy_generator').fillings.npc_fillings;const rows=[],rw=[],raids=[],issues=[];const mark=(p,t,d)=>issues.push({PNJ:p,Type:t,Détail:d});
const un=(x)=>list(x?.required_units).map(u=>`${Array.isArray(u.count)?u.count.join('-'):u.count??1}×${u.unit}`).concat(list(x?.random_units).map(u=>`~${u.unit}(${u.weight})`));
const ids=u=>[...list(u?.required_units),...list(u?.random_units)].map(x=>x.unit);
for(const id of P.npc_players_with_reputation){const p=b.player(id),n=p.npc||{},v=n.visuals?.[0]||{};const f=fill.find(x=>x.filling.player_definition===id);
  const base=Object.keys(n).filter(k=>!['visuals','sounds','raid_types','ai_params','raid_arrival_messages'].includes(k));
  const allied=n.start_allied_to_playable_players;
  rows.push({PNJ:id,Nom:b.t(v.name),Couche:b.layer(id,'player'),Race:p.race,Remplissage:f?.filling.npc_filling_type,Allié:allied,Marchés:['metal_market','crystal_market','exotic_market'].filter(k=>JSON.stringify(n).includes('"'+k+'"')),Enchères:JSON.stringify(n.auctions||'').length,Récompenses:0,Raids:list(n.raid_types).map(r=>r.raid_type),Revenu:JSON.stringify(p.home_planet?.levels?.[0]?.income_rates),Stock:b.price(p.default_starting_assets),Flotte:un(p.starting_units_in_formations?.[0]),RavFlotte:n.max_fleet_supply,Portrait:v.portrait,Icône:v.icon,Couleur:v.color_group,Panneau:v.reputation_panel,Clés:base});
  if(f?.filling.npc_filling_type==='friendly_faction'&&allied!==true)mark(id,'remplissage amical mais pas allié au départ',String(allied));
  if(f?.filling.npc_filling_type==='enemy_faction'&&allied===true)mark(id,'remplissage hostile mais allié au départ',String(allied));
  const market=['metal_market','crystal_market','exotic_market'].some(k=>JSON.stringify(n).includes('"'+k+'"'));
  if(allied&&!market)mark(id,'allié sans marché','');if(!allied&&market)mark(id,'hostile avec marché','');
  // récompenses
  const levels=list(n.reputation?.levels||n.reputation_levels);const R=[];b.walk(n,(val,k,pth)=>{if(typeof val==='string'&&ent(val,'npc_reward')&&/reward/.test(pth))R.push([val,pth])});
  rows.at(-1).Récompenses=R.length;
  for(const [r,pth] of R){const o=ent(r,'npc_reward');const U=[];b.walk(o,(val,k,q)=>{if(typeof val==='string'&&ent(val,'unit')&&/unit/.test(q))U.push(val)});
    rw.push({PNJ:id,Récompense:r,Chemin:pth.replace(/^\./,''),Couche:b.layer(r,'npc_reward'),Type:o.type,Nom:b.t(o.gui?.name),Description:b.plain(b.t(o.gui?.description)),Icône:o.gui?.hud_icon||'',Unités:uniq(U),Ravitaillement:o.spawn_units?.supply??'',UsageIA:o.spawn_units?.player_ai_usage||o.player_ai_usage||'',Détail:JSON.stringify({...o,gui:undefined,version:undefined}).slice(0,600)})}
  for(const r of list(n.raid_types)){for(const c of list(r.composition_brackets))raids.push({PNJ:id,Raid:r.raid_type,Délai:r.initial_delay_from_game_start,Rythme:r.standard_cooldown,Éveil:r.awakening_cooldown,Distance:r.max_jump_distance,Seuil:c.value_threshold,Plafond:c.supply_cap,Menace:c.threat_level,Composition:un(c.units)});
    const B=list(r.composition_brackets);for(let i=1;i<B.length;i++)if(B[i].value_threshold[0]!==B[i-1].value_threshold[1])mark(id,'seuils de raid non contigus',JSON.stringify([B[i-1].value_threshold,B[i].value_threshold]))}
  // unités et prérequis
  const builds=uniq([...list(p.buildable_units),...list(p.structures)]);const own=new Set(list(p.research?.research_subjects));
  for(const u of builds){const o=ent(u);if(!o){mark(id,'unité introuvable',u);continue}const pre=flat(o.build?.prerequisites).filter(r=>!own.has(r));if(pre.length)mark(id,'unité constructible verrouillée par une recherche',u+' ← '+pre.join('+'));
    for(const m of list(o.weapons?.weapons)){const q=flat(m.required_research_prerequisites).filter(r=>!own.has(r));if(q.length)mark(id,'arme verrouillée par une recherche',u+' / '+m.weapon+' ← '+q.join('+'))}
    for(const a of list(o.abilities).flatMap(x=>list(x.abilities))){const q=flat(ent(a,'ability')?.level_prerequisites).filter(r=>!own.has(r));if(q.length&&list(ent(a,'ability')?.level_prerequisites)[0]?.length&&list(ent(a,'ability')?.level_prerequisites)[0]?.flat?.(9).length)mark(id,'capacité verrouillée par une recherche',u+' / '+a+' ← '+uniq(q).join('+'))}
    for(const s of list(o.carrier?.strikecraft_kinds))if(!list(p.buildable_strikecraft).some(x=>ent(x)?.strikecraft?.kind===s))mark(id,'hangar sans escadrille constructible',u+' '+s)}
}
b.csv('pnj',rows);b.csv('pnj_recompenses',rw);b.csv('pnj_raids',raids);b.csv('pnj_problemes',issues);b.save('pnj',rows);b.save('pnj_recompenses',rw);
for(const r of rows)console.log([r.PNJ,r.Nom,r.Race,r.Remplissage,'allié '+r.Allié,r.Marchés.join('+')||'aucun marché','ench '+r.Enchères,'récomp '+r.Récompenses,r.Raids.join('+')||'sans raid',r.Revenu,r.Stock,JSON.stringify(r.RavFlotte),'P:'+r.Portrait,'I:'+r.Icône,'C:'+r.Couleur,'R:'+r.Panneau].join(' | '));
console.log(rows[0].Clés.join(','));
for(const[k,v]of Object.entries(Object.groupBy(issues,i=>i.Type))){console.log('##',k,v.length);v.slice(0,40).forEach(x=>console.log('  ',x.PNJ,'|',x.Détail))}
for(const r of raids)console.log([r.PNJ,r.Raid,JSON.stringify(r.Délai),JSON.stringify(r.Rythme),'sauts '+r.Distance,JSON.stringify(r.Seuil),r.Plafond,r.Menace,r.Composition.join(' ')].join(' | '));
