// Axe 3 : composants planétaires et emplacements réellement disponibles par type de planète.
import * as b from './base.mjs';
const {ent,list,uniq,sum}=b;const C=b.load('cumul_recherches'),O=b.load('objets'),rows=[];
for(const f of b.factions){const p=b.player(f),slots=new Map();for(const t of p.planet_types){if(t.can_ever_be_colonized===false)continue;const base=Math.max(0,...list(t.tracks.logistics).map(l=>l.max_planet_component_slots||0));const add=sum(C.filter(c=>c.f===f&&c.m.modifier_type==='max_planet_component_slots'&&(!list(c.m.planet_types||c.m.tags).length||list(c.m.planet_types||c.m.tags).includes(t.planet_type))).map(c=>c.m.value??c.m.values?.[0]??0));slots.set(t.planet_type,[base,add])}
  console.log(b.label[f],'emplacements base+recherche',[...slots].map(([k,[a,c]])=>k+':'+a+(c?'+'+c:'')).join(' '));
  for(const o of O.filter(o=>o.Faction===b.label[f]&&o.Type==='planet_component')){const P=o.Planètes.length?o.Planètes:[...slots.keys()];const ok=P.filter(x=>slots.get(x)&&sum(slots.get(x))>0),ko=P.filter(x=>slots.get(x)&&sum(slots.get(x))===0);if(ko.length)rows.push({Faction:b.label[f],Objet:o.ID,Nom:o.Nom,Posable:ok,Impossible:ko})}}
b.csv('composants_sans_emplacement',rows);for(const r of rows)console.log(r.Faction,r.Objet,'| posable',r.Posable.join(',')||'NULLE PART','| annoncé mais sans emplacement',r.Impossible.join(','));
