// Axe 1 : plafonds d'unités, héros, coques aux statistiques identiques, doublons de capacités entre coques.
import * as b from './base.mjs';
import {weaponsOf} from './axe1_unites.mjs';
const {ent,list,flat,uniq,round,sum}=b;const U=b.load('unites'),rows=[];
for(const f of b.factions){const p=b.player(f),B=uniq([...list(p.buildable_units),...list(p.faction_buildable_units),...list(p.structures)]);
  for(const [sc,L] of Object.entries(p.unit_limits))for(const l of L){const hit=B.filter(u=>list(ent(u).tags).includes(l.tag));rows.push({Faction:b.label[f],Portée:sc,Balise:l.tag,Plafond:l.unit_limit,Unités:hit})}
  const hero=B.filter(u=>/hero|legend|unique/i.test(JSON.stringify(ent(u).tags))||flat(ent(u).build?.prerequisites).some(r=>/hero/.test(r)));for(const h of hero){const lim=rows.filter(r=>r.Faction===b.label[f]&&r.Portée==='global'&&list(ent(h).tags).includes(r.Balise));console.log('héros',b.label[f],h,b.nameOf(h),'→',lim.map(x=>x.Balise+'≤'+x.Plafond).join(' ')||'AUCUN PLAFOND')}}
b.csv('limites',rows);console.log('plafonds sans unité :',rows.filter(r=>!r.Unités.length).map(r=>r.Faction+' '+r.Portée+' '+r.Balise+'≤'+r.Plafond).join(' ; '));
console.log('## coques aux statistiques de combat identiques');const sig=r=>[r.Coque,r.Blindage,r.Armure,r.Bouclier,r.Durabilité,r.DPSoption,r.Pen,r.PortéeMax,r.Vitesse].join('/');
for(const g of Object.values(Object.groupBy(U.filter(r=>r.Rav),r=>r.Faction+' '+sig(r))))if(g.length>1)console.log('  ',g[0].Faction,g.map(x=>`${x.ID} (${x.Rav} rav, ${x.Prix}, ${x.Temps}s, T${x.PrereqPaliers})`).join(' = '));
console.log('## armement identique, coque différente');for(const g of Object.values(Object.groupBy(U.filter(r=>r.Rav&&r.DPS),r=>r.Faction+' '+r.Armes.join())))if(g.length>1)console.log('  ',g[0].Faction,uniq(g.map(x=>x.ID+' '+x.Rav+'rav')).join(' = '));
// écarts à la médiane du même type toutes factions confondues
const K=['corvette','frigate','cruiser','capital_ship','titan','starbase'];const med=a=>{const s=a.toSorted((x,y)=>x-y);return s[s.length>>1]};const S=uniq(U.filter(r=>r.Rav>3||r.Kind==='starbase').map(r=>r.ID)).map(i=>U.find(r=>r.ID===i));const out=[];
for(const k of K){const G=S.filter(r=>r.Type===k);for(const m of ['PVparRav','DPSparRav','ValeurParRav','Vitesse']){const M=med(G.map(r=>+r[m]).filter(Boolean));for(const r of G){const v=+r[m];if(v&&(v>M*1.9||v<M*.5))out.push({Type:k,Unité:r.ID,Nom:r.Nom,Mesure:m,Valeur:v,Médiane:M,Rapport:round(v/M,2)})}}}b.csv('ecarts_mediane',out);
console.log('## écarts forts à la médiane');for(const[k,v]of Object.entries(Object.groupBy(out,x=>x.Type+' '+x.Mesure)))console.log('  ',k,'méd',v[0].Médiane,v.map(x=>x.Unité+' '+x.Valeur).join(', '));
for(const f of ['pranast_united_npc','eivonns_frigates_npc','viturak_cabal_npc','jiskun_force_npc']){const n=b.parse(b.fs.readFileSync(b.layers[3]+'/entities/'+f+'.player','utf8')).npc;console.log('L4',f,'allié',n.start_allied_to_playable_players,JSON.stringify(n.reputation.rewards.map(r=>r.reward)))}
const d=ent('tauri_research_hero_daedalus','research_subject');console.log(d&&[b.t(d.name),b.price(d.price),b.exo(d.exotic_price),'T'+d.tier,b.plain(b.t(d.description)).slice(0,400)].join(' | '));
