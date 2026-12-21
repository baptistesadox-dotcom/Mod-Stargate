// Rapprochements sémantiques entre plusieurs tables. Les incohérences de chiffres ne sont pas déduites
// du seul fait que les deux traductions comportent des nombres différents.
import path from 'node:path';
import assert from 'node:assert/strict';
import {out,ids,frIds,rows,entry,ent,at,round,sum,avg,med,uniq,count,group,csv,saveJson,lookup} from './base.mjs';
const tab=n=>rows(path.join(out,'donnees/'+n+'.csv')),units=tab('unites'),weapons=tab('armes'),rs=tab('recherches'),cs=tab('composants'),abs=tab('capacites');
const active=ar=>ar.filter(t=>t.Faction!=='Annexe');
const src=(id,ext,key)=>at(entry(id,ext),key), number=n=>Number(n.replace(',','.'));
const claims=[],inventory=[],caps=[],langs=[],fire=[];
const textLine=(lang,key)=>{
 for(const [j,l] of lookup('localized_text/'+lang+'.localized_text').raw.split('\n').entries())if(l.includes('"'+key+'"'))return 'L1/localized_text/'+lang+'.localized_text:'+(j+1);
 return 'clé '+key+' héritée';
};
function record(t,statut,texte,mesure,proof,conseil,test){
 assert.ok(t);
 claims.push({Faction:t.Faction,ID:t.ID,Nom:t.Nom_FR,Statut:statut,Annonce:texte,Constat:mesure,Preuve:proof,Proposition:conseil,Essai:test,FR:t.Description_FR,EN:t.Description_EN,Source_FR:textLine('fr',t.Clé_description),Source_EN:textLine('en',t.Clé_description)});
}
const research=k=>rs.find(t=>t.ID===k),ship=k=>units.find(t=>t.ID===k),ability=k=>abs.find(t=>t.ID===k);
const k='ori_research_unlock_adria_titan',adr=research(k),beam=ent('ori_beam_adria','weapon'),ad=ship('ori_adria_titan');
assert.ok([adr.Description_FR,adr.Description_EN].every(t=>t.includes('1500'))&&beam.penetration===665&&weapons.filter(t=>t.ID===ad.ID&&t.Arme==='ori_beam_adria').length===2);
record(adr,'erreur de valeur','1 500 de pénétration par faisceau en FR et EN','2 faisceaux de pénétration 665 chacun. La pénétration se lit par arme. Le ravitaillement de 252 est exact.',src('ori_beam_adria','weapon','"penetration"')+' + '+src(ad.ID,'unit','ori_beam_adria'),'Annoncer 665 de base par faisceau, ou supprimer le nombre.','Examiner le titan de niveau 1 sans amélioration et son infobulle de recherche dans les deux langues.');
const apk='tauri_bc304_apollo',ap=ship(apk),fl=research('tauri_research_v7_capital_fleet'),ell=research('tauri_research_hero_apollo');
function ancestors(id,seen=new Set()){
 if(!id||seen.has(id))return seen;
 seen.add(id);for(const q of (ent(id,'research_subject')?.prerequisites||[]).flat())ancestors(q,seen);return seen;
}
assert.ok(ap.Conditions===ell.ID&&fl.Description_FR.includes('Apollo')&&!fl.Déblocages.includes(apk)&&!ancestors(ell.ID).has(fl.ID));
record(fl,'erreur de déblocage','Flotte Capitale Tau’ri Élargie inclut l’Apollo','Quatre vaisseaux débloqués. L’Apollo dépend du Groupe d’intervention d’Ellis, via le programme BC-304 et le bombardement Horizon.',src(apk,'unit',ell.ID)+' + '+ell.Source,'Retirer l’Apollo des deux listes et signaler sa branche de héros.','Débloquer la flotte élargie avant Ellis. Refaire en déverrouillant Ellis en premier. Vérifier la file de construction et les quatre autres capitaux.');
const dj='asgard_capital_danieljackson',hero=research('asgard_research_hero_jackson');
assert.ok(ship(dj).Nom_FR.includes('Kvasir')&&hero.Description_FR.includes('Daniel Jackson')&&ship(dj).Conditions===hero.ID);
record(hero,'identité incohérente','La recherche de Thor promet le Daniel Jackson','Le seul vaisseau débloqué par ce sujet se présente comme Croiseur de bataille Kvasir dans les deux langues. Le sujet Kvasir antérieur sert de prérequis.',src(dj,'unit',hero.ID)+' + '+ship(dj).Source_texte,'Employer « Daniel Jackson, classe Kvasir » sur la coque et dans la recherche si les deux noms sont intentionnels.','Comparer recherche, chantier et nom en sélection, puis vérifier la limite de construction.');
const tri=ability('ancients_frigate_light_triage');
assert.ok(tri.Description_FR.includes('90')&&tri.Description_EN.includes('75'));
record(tri,'erreur de traduction','Triage se déclenche à 90 % de coque en français et à 75 % en anglais','La condition de lancement automatique demande 10 % de perte et une cible active. Le français concorde.',tab('interactions').find(q=>q.ID===tri.ID).Preuve,'Passer le seuil anglais à 90 % et conserver la condition de combat.','Placer le vaisseau à 91 %, 89 % et 74 % de coque, avec et sans cible. Laisser le lancement automatique activé.');
const e='asurans_titan_epheus',drones=weapons.filter(t=>t.ID===e&&t.Arme==='asurans_drone');
assert.ok(drones.length===8&&drones.every(t=>t.Portée==='6600'));
record(research('asurans_research_unlock_titan_epheus'),'quantité incohérente','Epheus dispose de 10 drones','8 montages de drones. Le motif de salve a deux temps. Les quatre faisceaux sont bien présents. Les 8 escadrilles sont une statistique distincte.',src(e,'unit','asurans_drone')+' + '+src('asurans_drone','weapon','burst_pattern'),'Décrire huit lanceurs et quatre faisceaux, sans promettre un nombre de projectiles.','Créer un Epheus et compter séparément montages, départs par salve et escadrilles.');
record(ship(e),'portée ambiguë','Rayons et drones à 8 800 m','Les faisceaux atteignent 8 800 m et les drones 6 600 m.',src('asurans_drone','weapon','"range"')+' + '+src('asurans_titan_epheus_beam','weapon','"range"'),'Indiquer les deux distances.','Maintenir la cible de flanc à 8 000 puis 6 400 m sans bonus et relever les types de tir.');
const hang=ship('ancients_orbital_hangar_defense'),pkg='ancients_research_unlock_orbital_hangar_defense_pd';
assert.equal(weapons.filter(w=>w.ID===hang.ID&&w.Condition===pkg).length,9);
record(hang,'condition omise','Le hangar intercepte les missiles grâce à ses neuf tourelles','Les neuf montages exigent la recherche Tourelles à impulsions de hangar. La référence IA vise une ancienne arme TEC dont le groupe de cibles est plus étroit.',src(hang.ID,'unit',pkg)+' + '+src(hang.ID,'unit','trader_hangar_defense_structure_point_defense_autocannon'),'Indiquer « après amélioration » et vérifier la référence de ciblage du hangar.','Envoyer des torpilles avant et après amélioration, sans escadrilles. Examiner les tirs et le choix automatique des cibles.');
const aux=ship('sgr87_aux_goauld_cruiser_hatak');
assert.equal(aux.Escadrilles,'2');
record(aux,'écart sur auxiliaire','Le texte partagé du Ha’tak indique une escadrille','La variante auxiliaire a deux emplacements de base. Le Ha’tak de série conserve le sien.',src(aux.ID,'unit','base_max_squadron_capacity')+' + '+aux.Source_texte,'Distinguer le texte de la variante auxiliaire si le joueur la voit.','Obtenir un exemplaire auxiliaire et un Ha’tak standard. Comparer les emplacements et les escadrilles disponibles.');
for(const row of tab('chiffres_unites').filter(t=>JSON.stringify(t).includes('convention de calcul'))){
 const u=ship(row.ID),ws=weapons.filter(t=>t.ID===row.ID&&t.Faction===row.Faction&&t.Type!=='planète');
 const base=ws.filter(w=>!w.Condition),outer=base.filter(w=>w.Portée===u.Portée_ouverte_max),sumD=ar=>round(sum(ar.map(w=>number(w.Par_seconde))));
 const announced=+u.Description_FR.match(/([\d \u00a0\u202f]+)\s*DPS/i)?.[1]?.replace(/\s/g,'');
 const atDistance=/DPS.*?\bà\s+\d+\s?\d{3}\s*m/.test(u.Description_FR);
 const ar={Faction:u.Faction,ID:u.ID,Texte:u.Description_FR,DPS_affichés:announced,Brut_base_direct:u.DPS_direct,Brut_base_avec_PD:u.DPS_ouvert,Brut_toutes_options:u.DPS_tout_équipé,Portée_max:u.Portée_ouverte_max,DPS_à_portée_max_base:sumD(outer),DPS_à_portée_max_options:sumD(ws.filter(w=>w.Portée===u.Portée_ouverte_max)),Montages_en_bordure:outer.length,Montages_ouverts:base.length,Portée_liée_au_DPS:atDistance,Source:u.Source,Armes:uniq(ws.map(s=>s.Source)),Convention:'Somme dégâts / intervalle, sans angle, équipement, recherche ou mitigation. Une salve n’est pas multipliée par son nombre de temps.'};
 fire.push(ar);
 record(u,atDistance?'DPS et portée à distinguer':'convention de DPS non précisée',announced+' DPS','Au niveau de base, somme brute des montages ouverts de '+u.DPS_ouvert+' DPS, dont '+sumD(outer)+' à la portée maximale de '+u.Portée_ouverte_max+' m. Les montages conditionnels et les angles modifient le total.',[u.Source,...ar.Armes].join(' + '),'Préciser le niveau, la distance et les batteries comptées ou retirer ce total statique.','Mesurer séparément tirs directs, défense et escadrilles sur une cible immobile à courte et longue portée, avant et après amélioration.');
}
for(const t of active(rs).filter(x=>/_research_max_supply_\d$/.test(x.ID)&&/\d/.test(x.Description_FR))){
 const num=t.Description_FR.match(/\d[\d \u00a0\u202f]*/)?.[0].replace(/\s/g,'');
 const cap=tab('capacites_flotte').find(x=>x.Faction===t.Faction&&x.Recherche===t.ID);
 const value=cap?cap.Maximum_déclaré:t.Effets.match(/max_supply additive (\d+)/)?.[1];
 caps.push({Faction:t.Faction,ID:t.ID,Texte:t.Description_FR,Annonce:num,Type:cap?'plafond':'addition',Valeur:value,Concorde:num===value,Preuve:cap?.Source||t.Source});
}
for(const name of ['unites','capacites','composants','recherches','armes']){
 const all=tab(name),b=active(all);
 for(const Faction of [...frIds,'Annexe','Jouables','Ensemble']){
  const t=Faction==='Ensemble'?all:Faction==='Jouables'?b:all.filter(s=>s.Faction===Faction);
  inventory.push({Table:name,Faction,Entrées:t.length,Identifiants_distincts:uniq(t.map(t=>name==='armes'?t.Arme:t.ID)).length,Descriptions_FR_absentes:name==='armes'?null:t.filter(v=>!v.Description_FR).length,Clé_description_fournie_sans_texte:name==='armes'?null:t.filter(v=>v.Clé_description&&!v.Description_FR).length});
 }
}
for(const x of tab('comparaison_langues')){
 const base=x.Nom_FR+' '+x.Description_FR+' '+x.Nom_EN+' '+x.Description_EN;
 const reason=claims.find(t=>t.ID===x.ID);
 langs.push({...x,Diagnostic:reason?.Statut||(/E2PZ|ZPM/i.test(base)?'notation du générateur ou précision de contexte':'chiffre de contexte ou différence de formulation'),Décision:reason?.Proposition||'Aucune correction automatique sur le seul comptage des nombres.'});
}
for(const [f,ar] of Object.entries({coherence:claims,comparaison_dps:fire,annonces_ravitaillement:caps,inventaire:inventory,lecture_bilingue:langs}))csv(f,ar);
console.log('Relectures',claims.length,'réserves',caps.length,caps.filter(t=>!t.Concorde).map(t=>t.ID),'DPS',fire.map(t=>[t.ID,t.DPS_affichés,t.DPS_à_portée_max_base]));
