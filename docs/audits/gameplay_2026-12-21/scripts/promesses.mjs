// Détection prudente, suivie d'un rapprochement avec les buffs et les attributs nommés.
import path from 'node:path';
import {out,ids,frIds,rows,entry,ent,at,round,sum,uniq,count,group,csv,saveJson,lookup} from './base.mjs';
const tab=n=>rows(path.join(out,'donnees/'+n+'.csv')).filter(t=>t.Faction!=='Annexe');
const units=tab('unites'),weapons=tab('armes'),rs=tab('recherches'),cs=tab('composants'),abs=tab('capacites');
const split=v=>v?v.split(' | '):[];
const num=s=>Number(s.replace(',','.'));
const simplify=s=>s.replace(/[‐‑‒–—−]/g,'-').replace(/(?<=\d)[\u00a0\u202f ](?=\d{3}\b)/g,'').replace(/(?<=\d),(?=\d{3}\b)/g,'').replaceAll(',','.');
const perc=s=>[...simplify(s).matchAll(/([+-]?\s*\d+(?:\.\d+)?)\s*%/g)].map(m=>Number(m[1].replace(/\s/g,'')));
const mods=t=>Object.entries(t).filter(([k,a])=>k.endsWith('_modifiers')&&Array.isArray(a)).flatMap(([k,a])=>a.map(m=>({...m,source:k}))).filter(m=>typeof m.value==='number');
const clean=n=>round(Math.abs(n),4);
const writeMod=m=>[m.modifier_type,m.value_behavior,m.value,m.tags?.join('/'),m.weapon_type].filter(v=>v!=null).join(' ');
const traces=[],checks=[],anomalies=[],annonces=[],roles=[];
function proof(t,ext){
 const row=entry(t.ID,ext);
 return {Faction:t.Faction,ID:t.ID,Nom:t.Nom_FR,Description_FR:t.Description_FR,Description_EN:t.Description_EN,Clé:t.Clé_description,Source:row.source,Source_FR:at(lookup('localized_text/fr.localized_text'),'"'+t.Clé_description+'"'),Source_EN:at(lookup('localized_text/en.localized_text'),'"'+t.Clé_description+'"')};
}
// Contrôles de sens du 21 décembre. Une ancienne traduction pouvait permuter deux chiffres pourtant présents.
const relectures={
 goauld_research_anubis_shields:[/\+10\s*%\s*de boucliers/i,/\+25\s*%\s*régénération/i,/15\s*%\s*de résistance/i],
 tauri_research_shields_3:[/\+9\s*%\s*boucliers/i,/\+25\s*%\s*régén/i],
 tauri_research_flak_wall_0:[/[-−]5\s*%\s*recharge PD/i,/\+12\s*%\s*portée PD/i]
};
const note={
 goauld_research_sarcophagus_cult:'Les 25 % d’expérience passent par le buff. Les deux autres bonus sont directs.',
 goauld_research_anubis_shields:'Le maximum de bouclier reçoit 10 %, la restauration 25 %. La réduction ciblée de 15 % existe.',
 goauld_research_anubis_weapons:'La batterie plasma reçoit +8 % de dégâts et −5 % de délai. Le +25 % concerne le bombardement. Le bonus de 15 % passe par le buff.',
 wraith_research_zpm_bio_evolution:'La coque gagne 10 % et la force du blindage 15. La résistance ciblée de 10 % passe par un buff.',
 tauri_research_shields_3:'Le maximum de bouclier reçoit 9 %, la restauration 25 %.',
 tauri_research_flak_wall_0:'La portée gagne 12 % et le délai des armes rapprochées diminue de 5 %.',
 tauri_research_f302_wings_2:'Dégâts +4 %, portée de la défense rapprochée +12 %, production −22 %.',
};
for(const [type,ext,set] of [['Recherche','research_subject',rs],['Composant','unit_item',cs]]){
 for(const t of set){
  const o=ent(t.ID,ext), m=mods(o), ms=m.map(writeMod), buf=o.buff_providers||[];
  const pfr=perc(t.Description_FR),pen=perc(t.Description_EN);
  if(!pfr.length&&!pen.length)continue;
  const indirect=buf.flatMap(b=>(ent(b.action_data_source,'action_data_source')?.action_values||[]).map(v=>({id:b.action_data_source,key:v.action_value_id,values:v.action_value.values||[]})));
  const vals=uniq([...m.map(x=>x.value),...indirect.flatMap(k=>k.values)].flatMap(x=>[clean(x*100),clean(x)]));
  const missing=pfr.filter(v=>!vals.includes(clean(v))),outside=pen.filter(v=>!vals.includes(clean(v)));
  const manual=!!relectures[t.ID]?.some(rx=>!rx.test(t.Description_FR));
  const state=!m.length?'indirect ou non comparé':missing.length||manual?'incohérence FR':outside.length?'vérifier EN':'aucune alerte numérique directe';
  const base={Type:type,...proof(t,ext),Statut:state,Pourcentages_FR:pfr,Pourcentages_EN:pen,Absents_FR:missing,Absents_EN:outside,Concordance_apparente_trompeuse:manual,Modificateurs:ms,Effets_indirects:indirect.map(z=>z.id+' '+z.key+' '+z.values.join('/')),Lecture:note[t.ID]||'',Repères:uniq(m.map(x=>at(entry(t.ID,ext),'"'+x.modifier_type+'"')))};
  traces.push(base);
  if(state==='incohérence FR'||state==='vérifier EN')anomalies.push({...base,Test:'Ouvrir la fiche avant recherche puis comparer la même unité sans objet, sans montée de niveau et sans autre recherche. Vérifier la statistique nommée dans les deux langues.'});
 }
}
for(const t of abs){
 const text=perc(t.Description_FR);
 if(!text.length)continue;
 const obj=ent(t.ID,'ability'),ads=ent(obj.action_data_source,'action_data_source');
 const direct=(ads?.action_values||[]).flatMap(k=>k.action_value?.values||[]).filter(n=>Number.isFinite(n));
 const missing=text.filter(v=>!direct.some(w=>clean(w)===clean(v)||clean(w*100)===clean(v)));
 traces.push({Type:'Capacité',...proof(t,'ability'),Statut:missing.length?'vérifier valeurs et effets indirects':'aucune alerte numérique directe',Pourcentages_FR:text,Pourcentages_EN:perc(t.Description_EN),Absents_FR:missing,Modificateurs:t.Valeurs,Effets_indirects:t.Effets_liés});
}
const find=u=>weapons.filter(w=>w.ID===u.ID&&w.Faction===u.Faction);
function match(t,u,spec,ext,subject){
 const s=simplify(t.Description_FR);
 for(const [regex,attr,values,type,arg] of spec){
  const hit=s.match(regex);if(!hit)continue;
  const n=Number(hit[1]??hit[2]),a=uniq(values.filter(Number.isFinite));
  const equal=a.some(v=>Math.abs(n-v)<.0001);
  const issue=equal?'valeur retrouvée':type;
  checks.push({Type:subject,...proof(t,ext),Unité:u.ID,Attribut:attr,Annonce:n,Mesures:a,Statut:issue,Origine_mesure:arg,Preuve_entité:u.Source,Support_texte:u.Source_texte});
 }
}
for(const t of units){
 const d=ent(t.ID), mounts=find(t),open=mounts.filter(w=>!w.Condition&&w.Type!=='planète'),all=mounts.filter(w=>w.Type!=='planète');
 const pd=ar=>ar.filter(w=>w.Type==='rapprochée').length;
 const base=num(t.Escadrilles),levels=d.levels?.levels||[],lev=levels.map(l=>base+(l.unit_modifiers?.additive_values?.max_squadron_capacity||0));
 const specs=[
  [/(?:bouclier de )?(\d+) (?:points (?:de |d[eu] )?|de )?bouclier|(?<=bouclier de )(\d+) points/i,'Bouclier',[+t.Bouclier],'chiffre divergent','health.levels[0].max_shield_points'],
  [/(\d+) PV de coque/i,'Coque',[+t.Coque],'chiffre divergent','health.levels[0].max_hull_points'],
  [/(\d+) de blindage/i,'Blindage',[+t.Blindage],'chiffre divergent','health.levels[0].max_armor_points'],
  [/(\d+) de vitesse/i,'Vitesse',[+t.Vitesse],'chiffre divergent','physics.max_linear_speed'],
  [/(\d+) m\b/i,'Portée',open.map(m=>+m.Portée),'aucune arme fixe à cette portée','weapon.range hors bombardement et options'],
  [/(\d+) (?:tourelles|canons) défensi/i,'Défense rapprochée',[pd(open),pd(all)],'comptage à vérifier','point_defense sans et avec options'],
  [/(\d+) escadr/i,'Escadrilles',[base,lev[0],lev.at(-1)],'capacité à vérifier','base, niveau initial et maximal si présents'],
  [/(\d+) DPS/i,'DPS',[num(t.DPS_direct),num(t.DPS_ouvert),num(t.DPS_tout_équipé)],'convention de calcul à préciser','dégâts divisés par délai, avec puis sans restrictions, hors escadrilles'],
 ];
 // Le texte de la version localisée passe par le skin.
 if(/\d/.test(t.Description_FR))match(t,t,specs,'unit','Unité');
 if(/sans défense rapprochée|sans tourelles défensives|dépourvu[e]? de défense rapprochée|totalement désarmé|sans hangar/i.test(t.Description_FR)){
  const ar=/désarmé/i.test(t.Description_FR)?open.length:/sans hangar/i.test(t.Description_FR)?Math.max(base,...lev):pd(open);
  roles.push({...proof(t,'unit'),Nombre_ouvert:ar,Statut:ar?'examiner le rôle annoncé':'compatible'});
 }
 const pre=split(t.Conditions);
 for(const q of rs.filter(z=>z.Faction===t.Faction&&pre.includes(z.ID))){
  if(q.ID==='asurans_research_unlock_replicator_battlecruiser'&&t.ID!=='asurans_replicator_battlecruiser')continue;
  const tr=[[/(\d+) sup\b/i,'Ravitaillement',[+t.Ravitaillement],'chiffre divergent','build.supply_cost'],[/(\d+) boucliers/i,'Bouclier',[+t.Bouclier],'chiffre divergent','health.levels[0].max_shield_points']];
  if(t.Origine==='construction')match(q,t,tr,'research_subject','Déblocage');
 }
}
for(const x of checks.filter(t=>t.Type==='Unité')){
 if(x.Attribut==='Bouclier'&&x.ID==='ancients_titan_atlantis')x.Statut='dôme ou bouclier propre à distinguer';
}
for(const t of rs.filter(t=>t.Description_FR&&/débloqu|permet de construi|rend accessible|autorise la construction/i.test(t.Description_FR))){
 const d=split(t.Déblocages);
 const got=units.filter(u=>u.Faction===t.Faction&&d.includes(u.ID));
 annonces.push({...proof(t,'research_subject'),Déblocages:d,Unités:got.map(u=>u.Nom_FR),Autres_sujets:t.Suivantes,Effets:t.Effets,Objets:cs.filter(u=>u.Faction===t.Faction&&d.includes(u.ID)).map(u=>u.Nom_FR),Capacités:abs.filter(u=>u.Faction===t.Faction&&d.includes(u.ID)).map(u=>u.Nom_FR)});
}
for(const [k,t] of Object.entries({pourcentages:traces,textes_a_corriger:anomalies,chiffres_unites:checks,roles_annonces:roles,deblocages_annonces:annonces}))csv(k,t);
const summary={écarts_textes:count(anomalies.map(t=>t.Faction)),langues:count(anomalies.map(t=>t.Statut)),distincts:uniq(anomalies.map(t=>t.ID)).length,types:count(anomalies.map(t=>t.Type)),chiffres:count(checks.map(t=>t.Statut)),rôles:count(roles.map(t=>t.Statut)),capacités:traces.filter(t=>t.Type==='Capacité'&&t.Absents_FR.length).map(t=>t.ID),annonces:annonces.length};
saveJson('donnees/bilan_textes.json',summary);console.log(summary);
