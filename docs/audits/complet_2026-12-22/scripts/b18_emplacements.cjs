// Vaisseaux : emplacements d'objets, chargement IA (item_builds), hangars, limites
const {E,PJ,COURT,T,couche,nom,list}=require('./lib.cjs');
for(const p of PJ){const j=E(p,'player');const it=new Set([...(j.ship_components||[]),...(j.faction_ship_components||[])]);const us=[...new Set([...(j.buildable_units||[]),...(j.faction_buildable_units||[]),...(j.structures||[])])];const sc=new Set([...(j.buildable_strikecraft||[])]);
 for(const u of us){const U=E(u,'unit');if(!U)continue;const tags=new Set(U.tags||[]);
  // builds IA : objets inconnus ou incompatibles
  for(const b of [].concat(U.item_builds||[]))for(const x of JSON.stringify(b).matchAll(/"([a-z0-9_]+)"/g)){const I=E(x[1],'unit_item');if(!I)continue;if(!it.has(x[1]))console.log(COURT[p],u,'choix IA hors liste :',x[1]);else if(I.required_unit_tags&&!I.required_unit_tags.some(t=>tags.has(t)))console.log(COURT[p],u,'choix IA incompatible :',x[1],JSON.stringify(I.required_unit_tags),JSON.stringify([...tags]))}
  // hangars : escadrilles inconnues du joueur
  for(const k of U.carrier?.strikecraft_kinds||U.carrier?.hangar_squadrons||[]){}
  const c=U.carrier;if(c){for(const x of JSON.stringify(c).matchAll(/"([a-z0-9_]+)"/g))if(E(x[1],'unit')&&!sc.has(x[1]))console.log(COURT[p],u,'escadrille hors liste :',x[1])}
  // niveaux d'emplacement
  if(U.items&&U.items.max_level_count===0)console.log(COURT[p],u,'0 emplacement')}}
const u=E('tauri_bc304','unit');console.log('items ex.',JSON.stringify(u.items).slice(0,300),'| carrier',JSON.stringify(u.carrier||'').slice(0,300),'| builds',JSON.stringify(u.item_builds||'').slice(0,300));
