// Structures : coherence des champs d'interface avec les fonctions, contre le jeu de base
const {E,list,couche,nom}=require('./lib.cjs');
const fam=U=>U.trade_port?'commerce':U.unit_factory||U.unit_factories?'usine':U.phase_resonance_capacitor||U.asteroid_mining?'extraction':U.research_provider?'labo':U.culture_provider?'culture':U.carrier?'hangar':(U.weapons?.weapons?.length?'arme':'autre');
const t={};for(const u of list('unit',3)){const U=E(u,'unit');if(!U||U.target_filter_unit_type!=='structure')continue;const f=fam(U);const o=(t[f]??={});const c=couche(u,'unit');const v=String(U.user_interface?.can_be_controlled_by_selected_planet??'-');(o[v]??=[]).push('L'+(c+1)+':'+u)}
for(const f in t){console.log('\n'+f);for(const v in t[f])console.log('   can_be_controlled_by_selected_planet =',v,t[f][v].length,t[f][v].slice(0,14).join(', '))}
