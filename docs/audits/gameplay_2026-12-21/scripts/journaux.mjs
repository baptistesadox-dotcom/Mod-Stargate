import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {rows,root,ids,frIds,src,csv,saveJson,group,uniq,round,count,sum,avg,med} from './base.mjs';
const folder=path.join(root,'docs/audits/chatgpt/donnees');
const h=n=>rows(path.join(folder,'log_'+n+'.csv'));
const tr=h('trajectoires'),tel=h('telemetrie'),alert=h('alertes'),game=h('simulations'),meta=h('inventaire').filter(t=>t.selected==='true');
const historic=h('factions'),obsolete=h('replis'),orig=h('datation_L1').filter(t=>t.layer==='1');
const match=[],sheet=[],obs=[],marks=[],slots=[],diff=[];
// L'export utilisait LF. L'extraction du dépôt Windows utilise CRLF.
const stamp=f=>createHash('sha256').update(fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n')).digest('hex');
for(const t of orig){
 const file=path.resolve(src,t.f);
 if(!file.startsWith(src+path.sep))throw Error(file);
 const digest=fs.existsSync(file)?stamp(file):'';
 if(digest!==t.sha256)diff.push({Chemin:t.f,Date_archive:t.UTC,Empreinte_archive:t.sha256,Empreinte_actuelle:digest});
}
csv('versions_historiques',diff,['Chemin','Date_archive','Empreinte_archive','Empreinte_actuelle']);
const time=t=>+t.game_time_seconds;
const index=t=>t.part+'/'+t.player_index;
const firstHalf=tel.filter(t=>t.is_ai==='true'&&t.part&&time(t)<=1800&&time(t)>=60);
const batches=group(firstHalf,index);
assert.equal(Object.keys(batches).length,tr.length);
for(const [n,id] of ids.entries()){
 const Faction=frIds[n], ts=tr.filter(t=>t.id===id), ar=alert.filter(t=>t.faction===id),f=historic.find(t=>t.id===id);
 assert.equal(ts.length,+f.IA);assert.equal(ar.length,+f.alertes);
 const opening=[];
 for(const t of ts){
  const q=batches[t.key].sort((a,b)=>time(a)-time(b));
  assert.ok(q.every(r=>r.faction_definition_id===id));
  assert.equal(q.length,uniq(q.map(time)).length);
  const rec={Faction,Identifiant:t.key,Difficulté:t.difficulte,Dernière_min:round(+t.fin/60),Jusqu_à_min:round(time(q.at(-1))/60),Relevés:q.length};
  for(const [k,attr,base] of [['Capital','capital_ships',0],['Colonisateur','colony_ship_count',0],['Planète_2','planets',1],['Capital_2','capital_ships',1],['Ravitaillement_100','used_fleet_supply',99],['Militaire_2','military_research_tier',1]]){
    const row=q.find(u=>+u[attr]>base);
    rec[k+'_min']=row?time(row)/60:null;
    rec[k+'_source']=row?'sins2_log_'+row.pid+'.txt:'+row.line:'';
  }
  for(const m of [1,5,10,20,30]){
   const at=q.find(t=>time(t)===m*60);
   if(at){
    obs.push({Faction,Identifiant:t.key,Difficulté:t.difficulte,Minute:m,Planètes:+at.planets,Capitaux:+at.capital_ships,Colonisateurs:+at.colony_ship_count,Utilisé:+at.used_fleet_supply,Capacité:+at.max_fleet_supply,Crédits:round(+at.credits),Métal:round(+at.metal),Cristal:round(+at.crystal),Revenu_métal:round(+at.metal_income),Revenu_cristal:round(+at.crystal_income),Palier_civil:+at.civilian_research_tier,Palier_militaire:+at.military_research_tier,Source:'sins2_log_'+at.pid+'.txt:'+at.line});
   }
  }
  opening.push(rec);match.push(rec);
 }
 for(const m of [1,5,10,20,30]){
  const ar=obs.filter(t=>t.Faction===Faction&&t.Minute===m);
  if(!ar.length)continue;
  const col=k=>ar.map(t=>t[k]);
  marks.push({Faction,Minute:m,N:ar.length,Planètes:med(col('Planètes')),Capitaux:med(col('Capitaux')),Colonisateurs:med(col('Colonisateurs')),Sans_capital:col('Capitaux').filter(t=>!t).length,Une_planète_ou_moins:col('Planètes').filter(t=>t<=1).length,Ravitaillement:med(col('Utilisé')),Plafond:med(col('Capacité')),Crédits:round(med(col('Crédits'))),Métal:round(med(col('Métal'))),Cristal:round(med(col('Cristal'))),Revenu_métal:round(med(col('Revenu_métal'))),Revenu_cristal:round(med(col('Revenu_cristal'))),Palier_civil:med(col('Palier_civil')),Palier_militaire:med(col('Palier_militaire'))});
 }
 const blockers=ar.flatMap(t=>JSON.parse(t.blocages).map(v=>({category:v[0],objet:v[1],cause:v[2],id:t.part+'/'+t.idx,log:'sins2_log_'+t.pid+'.txt:'+t.line})));
 for(const [cause,ar0] of Object.entries(group(blockers,t=>t.cause))){
  const assets=Object.entries(group(ar0,t=>t.objet)).sort((a,b)=>b[1].length-a[1].length);
  slots.push({Faction,Cause:cause,Citations:ar0.length,Segments_IA:uniq(ar0.map(t=>t.id)).length,Objet_le_plus_cité:assets[0][0],N_objet:assets[0][1].length,Exemple:assets[0][1][0].log,Autres_objets:assets.slice(1).map(([k,arr])=>k+' ×'+arr.length)});
 }
 const md=k=>med(opening.map(t=>t[k]).filter(t=>t!=null));
 const any=k=>opening.filter(t=>t[k]!=null).length;
 sheet.push({Faction,Parcours:ts.length,Au_moins_30_min:ts.filter(t=>+t.fin>=1800).length,Relevés_IA:+f.n,Minutes_ouverture:sum(opening.map(t=>t.Relevés)),Alertes:ar.length,Alertes_vaisseau:ar.filter(t=>t.kind==='ship').length,Alertes_capital:ar.filter(t=>t.kind==='capital').length,Alertes_attente:ar.filter(t=>t.kind==='fleet_idle').length,Alertes_planète:ar.filter(t=>t.kind==='planet').length,Usine_absente:+f.sansRaff,Exotiques_insuffisantes:+f.exotiques,Recherche:+f.labo,Ravitaillement:+f.supply,Bases:+f.base,Titans:+f.titan,Replis_de_mode:obsolete.filter(t=>t.id===id).length,Capital_vu_30:any('Capital_min'),Médiane_capital_min:md('Capital_min'),Deux_mondes_vus_30:any('Planète_2_min'),Médiane_deux_mondes_min:md('Planète_2_min'),Colonisateur_vu_30:any('Colonisateur_min'),Médiane_colonisateur_min:md('Colonisateur_min')});
}
for(const [k,items] of Object.entries({ia_observations:obs,ia_ouvertures:match,ia_mediane:marks,ia_historique:sheet,ia_blocages:slots}))csv(k,items);
const report={dossier:'../chatgpt/donnees',dates:uniq(meta.map(t=>t.fin.slice(0,10))).toSorted(),versions:uniq(meta.map(t=>t.ver)),fichiers_retenus:meta.length,parties_dont_incomplètes:game.length,parties_avec_relevés:game.filter(t=>+t.n).length,relevés_bruts:tel.length,IA_dédupliqués:sum(tr.map(t=>+t.n)),IA_ouvertures:firstHalf.length,parcours:tr.length,à_30:tr.filter(t=>+t.fin>=1800).length,difficultés:count(tr.map(t=>t.difficulte)),alertes:alert.length,types:count(alert.map(t=>t.kind)),replis:count(obsolete.map(t=>t.id)),empreintes:orig.length,distinctes:diff.length,changements_par_extension:count(diff.map(t=>path.extname(t.Chemin)))};
saveJson('donnees/bilan_journaux.json',report);
console.log(report);
