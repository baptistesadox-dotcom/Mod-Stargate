// Extrait local du 20 décembre, sans noms de compte, identifiants réseau ni contenu de discussion.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {read,label,saveJson,csv,round,count,uniq,ids} from './base.mjs';
const file=process.argv[2]||path.join(process.env.LOCALAPPDATA,'sins2/logs/sins2_log_333_[2026-12-20][18-15-56]_17504.txt');
if(!fs.existsSync(file)){console.log('Extrait local indisponible. On conserve les tables agrégées.');process.exit(0)}
const lines=read(file).split(/\r?\n/);
const states=[],events=[],warnings=[],factions=new Map();
for(const [i,s] of lines.entries()){
 if(s.includes('Player status:')){
  const p=JSON.parse(s.slice(s.indexOf('{')));
  factions.set(p.player_index,p.faction_definition_id);
  if(!p.is_ai)continue;
  const Faction=label(p.faction_definition_id);
  states.push({Faction,Minute:p.game_time_seconds/60,Planètes:p.planets,Ravitaillement:p.used_fleet_supply,Plafond:p.max_fleet_supply,Vaisseaux_colonie:p.colony_ship_count,Capitaux:p.capital_ships,Crédits:round(p.credits),Métal:round(p.metal),Cristal:round(p.crystal),Recherches_civiles:p.civilian_techs,Recherches_militaires:p.military_techs,Palier_civil:p.civilian_research_tier,Palier_militaire:p.military_research_tier,Ligne:i+1});
 }
 if(s.includes('AI STALL ')){
  const p=JSON.parse(s.slice(s.indexOf('{'))),q=p.why,x=q.exotic_factory_placement,ref=q.fleets.map(t=>t.last_refusal);
  events.push({Faction:label(factions.get(p.player_index)),Minute:p.game_time_seconds/60,Sujet:s.match(/ kind=(\S+)/)?.[1],Durée_s:round(+s.match(/ duration=(\S+)/)?.[1]),Levée:s.includes('AI STALL CLEARED'),Raffinerie:x.item,Action_actuelle:x.current,Placement:x.result.reason,Tick_placement:x.result.tick,Expansion:q.expansion?.result?.reason,Flottes:ref.map(k=>k?.reason),Tick_refus:ref.map(k=>k?.tick),Ligne:i+1});
 }
 if(/WARNING.+(portrait|gravity_well_sockets|corrupt mod meta_data)/.test(s))warnings.push({Ligne:i+1,Cause:s.includes('portrait')?'repli de portrait':s.includes('sockets')?'position de satellite':'métadonnées d’un autre mod',Portrait:s.match(/portrait id '([^']+)'/)?.[1],Race:s.match(/race '([^']+)'/)?.[1],Mod_externe:s.match(/mods[\\/](\d{6,})/)?.[1]});
}
const info={fichier:path.basename(file),version:'8.9.39',carte:lines.find(t=>t.match(/^lobby\.scenario\s+=/))?.split('=').pop().trim(),difficultés:lines.filter(t=>/^lobby.player_slot.\d+\s+= AI:/.test(t)).map(v=>v.match(/difficulty=(\w+)/)?.[1]),minutes:Math.max(...states.map(t=>t.Minute)),relevés_IA:states.length,alertes_et_levées:events.length,placements_distincts:uniq(events.map(t=>t.Faction+' '+t.Tick_placement+' '+t.Placement)),avertissements:count(warnings.map(w=>w.Cause))};
assert.equal(states.length,24);assert.equal(events.length,7);
for(const [name,ar] of Object.entries({journal_20_ia:states,journal_20_alertes:events,journal_20_avertissements:warnings}))csv(name,ar);
saveJson('donnees/journal_20.json',info);console.log(info);
