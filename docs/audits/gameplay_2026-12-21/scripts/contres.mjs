// Plafond nominal par type de cible. Ce plafond ne simule ni les arcs ni les priorités d'acquisition.
import {frIds,ids,ent,lookup,entry,at,rows,out,csv,saveJson,round,avg,med,sum,uniq,count,group,fromOut} from './base.mjs';
import {open,model as core} from './tactique.mjs';
import {createRng} from '../../../../scripts/simulator/match_engine.mjs';
import path from 'node:path';
import assert from 'node:assert/strict';
import os from 'node:os';
try{os.setPriority(0,os.constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
const tab=n=>rows(path.join(out,'donnees/'+n+'.csv'));
const units=tab('unites').filter(t=>frIds.includes(t.Faction)), weapons=tab('armes'), attack=tab('filtres');
const filters=lookup('uniforms/target_filter.uniforms');
const types=['corvette','frigate','cruiser','capital_ship','titan','starbase','structure','strikecraft','torpedo','planet'];
const defs=filters.obj.common_target_filters;
const dec=v=>Number((v||'0').replace(',','.'));
const bounds=[],mismatches=[],firings=[],pressure=[],matches=[];
for(const u of units){
 const fixed=weapons.filter(t=>t.Faction===u.Faction&&t.ID===u.ID&&!t.Condition);
 const base=entry(u.ID);
 const kind=base.obj.target_filter_unit_type;assert.ok(kind);
 const helper=k=>defs.find(x=>x.target_filter_id===k)?.target_filter.unit_types;
 const values=Object.fromEntries(types.map(k=>[k,round(sum(fixed.filter(w=>helper(w.Ciblage)?.includes(k)).map(w=>dec(w.Par_seconde))))]));
 const hasNo=values.corvette===0&&values.frigate>0;
 const nameKind=[['corvette',/\bcorvette\b/i],['frigate',/\bfrégate\b/i],['cruiser',/\bcroiseur\b/i]].find(([k,r])=>r.test(u.Nom_FR))?.[0];
 const typeSource=at(base,'"target_filter_unit_type"');
 const info={Faction:u.Faction,ID:u.ID,Nom:u.Nom_FR,Type_jeu:kind,Balise_de_classe:u.Type,Source:typeSource};
 if((nameKind&&kind!==nameKind||u.Type!==kind)&&u.Origine==='construction')mismatches.push({...info,Type_évoqué:nameKind,Attention:nameKind==='corvette'?'Peut être visée par une arme excluant les corvettes si son autre classe est admissible.':'La balise d’amélioration et le type de ciblage peuvent être différents. Vérifier la classe affichée avant de choisir la cible.',Source_texte:u.Source_texte});
 for(const k of uniq(fixed.map(t=>t.Ciblage))){
  const sub=fixed.filter(t=>t.Ciblage===k);
  assert.ok(helper(k));
  firings.push({...info,Filtre:k,Montages:sub.length,Armes:uniq(sub.map(t=>t.Arme)),Types_admis:helper(k),Plafond_brut:round(sum(sub.map(t=>dec(t.Par_seconde)))),Source_filtre:at(filters,'"'+k+'"')});
 }
 bounds.push({...info,Catégorie:u.Origine,Montages_fixes:fixed.length,Montages_excluant_corvettes:fixed.filter(w=>w.Ciblage==='common_weapon_no_corvette_weapon').length,Filtre_sans_corvettes:hasNo,
  ...values,Défense_rapprochée:u.DPS_rapproché,Escadrilles:u.Escadrilles,Capacités:u.Capacités,Conclusion:hasNo?'Aucun tir fixe contre corvettes au profil de base. Contrôler aussi les capacités, escadrilles et options.':values.frigate>0&&values.corvette<values.frigate?'Tirs réduits sur les corvettes.':'Lire les types admis et les capacités séparément.'});
}
for(const f of frIds){
 const ar=bounds.filter(t=>t.Faction===f&&t.Catégorie==='construction');
 pressure.push({Faction:f,Unités:ar.length,Montages:sum(ar.map(t=>t.Montages_fixes)),Exclusions:sum(ar.map(t=>t.Montages_excluant_corvettes)),Couverture_réduite:ar.filter(t=>t.frigate>t.corvette).length,Aucun_tir_anticorvette:ar.filter(t=>t.Filtre_sans_corvettes).map(t=>t.ID)});
}
const probes=[
 [4,'wraith_corvette_anticorvette',25],[6,'asurans_replicator_corvette',12],[6,'asurans_replicator_swarm',18],
 [2,'goauld_corvette_alkesh',18],[5,'tauri_frigate_morpheus',16],[7,'ori_corvette_interceptor',15],[1,'asgard_frigate_light',16]
];
const n=+(process.argv[2]||24);
const model={};
for(const variant of ['sans_filtres','actuel'])model[variant]={g:open,engine:core};
for(const [fixed,i] of [['goauld_cruiser_jantak',3],['goauld_cruiser_kull_assault',2],['wraith_frigate_light',4],['asgard_cruiser_vanir',1]]){
 for(const [j,id,nb] of probes){
  for(const [variant,{g,engine}] of Object.entries(model)){
   const a=g.factions[ids[i]],b=g.factions[ids[j]],m=engine.computeFactionModifiers(a,new Set()),q=engine.computeFactionModifiers(b,new Set());
   const fleet=(f,k,mod,c,s)=>Array.from({length:c},()=>engine.buildCombatUnitInstance({...f.units[k],abilities:[],weapons:variant==='actuel'?f.units[k].weapons:f.units[k].weapons.map(w=>({...w,validTargets:null}))},f,mod,1,null,s));
   const ar=[];
   for(let z=0;z<n;z++)for(const r of [0,1]){
    const L=fleet(a,fixed,m,Math.floor(150/a.units[fixed].supply),r),R=fleet(b,id,q,nb,1-r);
    const t=engine.resolveTacticalBattle(...(r?[R,L]:[L,R]),{rng:createRng(590144+z),maxSeconds:300,allowRetreatA:false,allowRetreatB:false});
    ar.push({pt:t.winner===-1?.5:+(t.winner===r),d:t.stats.gunDmg[r],loss:t.stats.supplyLost[r],destroy:t.stats.supplyLost[1-r]});
   }
   const canHit=a.units[fixed].weapons.some(t=>!t.isBombing&&t.validTargets?.includes(ent(id).target_filter_unit_type));
   if(variant==='actuel'&&!canHit)assert.ok(ar.every(t=>t.d===0),fixed+' / '+id);
   matches.push({Faction:frIds[i],ID:fixed,Effectif:Math.floor(150/a.units[fixed].supply),Ravitaillement_engagé:Math.floor(150/a.units[fixed].supply)*a.units[fixed].supply,Cible:id,Type:ent(id).target_filter_unit_type,Nombre:nb,Coût_en_ravitaillement:b.units[id].supply*nb,Filtre:variant,Combats:ar.length,Gains:ar.filter(t=>t.pt===1).length,Nuls:ar.filter(t=>t.pt===.5).length,Points_pct:round(100*avg(ar.map(t=>t.pt))),Dégâts_moyens:round(avg(ar.map(t=>t.d))),Pertes:round(avg(ar.map(t=>t.loss))),Détruits:round(avg(ar.map(t=>t.destroy)))});
  }
 }
}
for(const [k,v] of Object.entries({cibles:bounds,filtres_armes:firings,categories:mismatches,exposition:pressure,contres:matches}))csv(k,v);
const meta={blocs_par_paire:n,combats:sum(matches.map(t=>t.Combats)),filtres:firings.length,classes:mismatches.length,restrictions:pressure.map(t=>[t.Faction,t.Couverture_réduite,t.Aucun_tir_anticorvette.length])};
saveJson('essais/contres.json',meta);console.log(meta);
