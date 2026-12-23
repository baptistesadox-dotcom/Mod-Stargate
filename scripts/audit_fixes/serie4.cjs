// Série 4, validée le 22/12/2026 : ravitaillement empilable (G15), culture (G17), raids (G07), alliés (G08).
'use strict';
module.exports=({revise,entity,phrases,translate,assert})=>{
  const texte=(k,f)=>{const [a,b]=[0,1].map(i=>f(phrases[i][k],i));if(a!==phrases[0][k]||b!==phrases[1][k])translate(k,a,b)};
  for(const [i,v] of [['tauri_planet_icarus_core',25],['asurans_planet_zpm_factory',25],['ori_planet_celestis_cathedral',40]]){
    let avant;revise(i,'unit_item',o=>{const m=[];(function go(x){if(x&&typeof x==='object'){if(x.modifier_type==='max_supply')m.push(x);Object.values(x).forEach(go)}})(o);assert.equal(m.length,1,i);const k=m[0].value!=null?'value':'values';avant=[].concat(m[0][k])[0];m[0][k]=k==='value'?v:[v]});
    if(avant!==v)texte(entity(i,'unit_item').description,s=>{const n=s.replace('+'+avant,'+'+v);assert.notEqual(n,s,i);return n})}
  const culture={tauri_research_unlock_culture:[.25,.12],tauri_research_jaffa_alliance:[.3,.15],tauri_research_subspace_relays_1:[.45,.22],tauri_research_anti_prior_disruptor:[.5,.25],tauri_research_galactic_federation:[.65,.32],tauri_research_gdo_clearance:[.1,.05],
    asurans_research_unlock_culture:[.2,.1],asurans_research_culture_speed_0:[.25,.12],asurans_research_culture_economy:[.3,.15],asurans_research_culture_speed_1:[.35,.18],asurans_research_total_hive_immunity:[.6,.3]};
  for(const [r,[a,v]] of Object.entries(culture)){let fait=false;
    revise(r,'research_subject',o=>{const m=o.planet_modifiers.filter(x=>x.modifier_type==='culture_rate');assert.equal(m.length,1,r);const k=m[0].value!=null?'value':'values';const c=[].concat(m[0][k])[0];assert([a,v].includes(c),r+' '+c);fait=c===a&&a!==v;m[0][k]=k==='value'?v:[v]});
    if(fait)texte(entity(r,'research_subject').description,(s,i)=>{const n=s.replace(new RegExp((i?'(culture[a-z ]*\\+)':'(production de culture \\+)')+Math.round(a*100)+'(\\s?%)','i'),'$1'+Math.round(v*100)+'$2');assert.notEqual(n,s,r+' '+(i?'en':'fr')+' '+s.slice(0,120));return n})}
  const u=(unit,a,b)=>({unit,count:[a,b??a]}),w=(unit,weight)=>({unit,weight});
  const raid=(f,paliers)=>revise(f,'player',p=>{const r=p.npc.raid_types;assert.equal(r.length,1);r[0].initial_delay_from_game_start=[900,1200];r[0].standard_cooldown=[480,720];assert.equal(r[0].composition_brackets.length,paliers.length);r[0].composition_brackets.forEach((c,i)=>{const [cap,req,ran]=paliers[i];c.supply_cap=cap;c.units={required_units:req,...(ran?{random_units:ran}:{})}})});
  const X='sgr_npc_asuran_battlecruiser',A='sgr_npc_asuran_aurora',D='sgr_npc_asuran_adamas',F='sgr87_aux_ancients_frigate_light',G='sgr87_aux_ancients_frigate_destroyer',C='sgr87_aux_asurans_replicator_corvette',H='sgr87_aux_asurans_replicator_hatak',B='sgr87_aux_asurans_replicator_beliskner';
  raid('sgr_npc_asurans',[[100,[u(F,2,3)],[w(F,5),w(C,4),w(G,2)]],[180,[u(X,1)],[w(F,5),w(C,4),w(G,2)]],[330,[u(X,1),u(F,2)],[w(F,4),w(C,4),w(G,2),w(H,3),w(B,2)]],[620,[u(A,1),u(X,1)],[w(X,5),w(F,3),w(A,5),w(G,1),w(C,4),w(H,3),w(B,2)]],[1000,[u(A,2,3),u(X,1,2)],[w(X,5),w(F,1),w(A,8),w(G,1),w(D,2),w(C,4),w(H,3),w(B,2)]]]);
  const M='npc_nakai_mothership',K='npc_berserker_command',S='npc_mercenary_assassin',Q='npc_grace_mothership';const R=[w(S,4),w(K,5),w(M,4),w(Q,1)];
  raid('sgr_npc_nakai',[[100,[u(M,1)],[w(S,1)]],[180,[u(M,1),u(K,1)],[w(S,1)]],[330,[u(M,1),u(K,1)],R],[620,[u(M,1,2),u(K,1,2)],R],[1000,[u(M,2),u(K,1,2)],R]]);
  // Un allié ne vend plus la paix : id conservé, contenu remplacé
  const don=(p,gui,corps,nom,desc)=>{const id='sgr_npc_'+p+'_alliance';revise(id,'npc_reward',r=>{delete r.alliance;delete r.exotics;delete r.assets;r.gui.hud_icon=gui;Object.assign(r,corps)});
    translate('npc_reward.'+id+'.name',...nom);const fin=['\nRéputation 0 • 3 influence • Réutilisation 30 min.','\nReputation 0 • 3 influence • Reuse after 30 min.'];for(const k of ['sgr86_terms_'+id,'npc_reward.'+id+'.description','sgr85_offer_'+id])if(phrases[0][k]!=null)translate(k,desc[0]+(k.startsWith('npc_')?'':fin[0]),desc[1]+(k.startsWith('npc_')?'':fin[1]))};
  const exo=(t,n)=>({type:'exotics',exotics:[{exotic_type:t,count:n}]});
  don('ursini','economic_exotic_stockpile_hud_icon',exo('economic',1),['Gratitude des survivants','Gratitude of the Survivors'],['Les Ursini partagent une part de leurs réserves : 1 andvar (exotique économique).','The Ursini share part of their reserves: 1 Andvar (economic exotic).']);
  don('tollan','defense_exotic_stockpile_hud_icon',exo('defense',1),['Échange scientifique de la Curie','Curia Scientific Exchange'],['La Curie autorise un échange de matériaux, jamais d’armes : 1 indurium (exotique défensif).','The Curia allows an exchange of materials, never weapons: 1 Indurium (defense exotic).']);
  don('tokra','utility_exotic_stockpile_hud_icon',exo('utility',1),['Livraison secrète de Vorash','Secret Vorash Delivery'],['Un agent tok’ra détourne une cargaison goa’uld : 1 kalanide (exotique utilitaire).','A Tok’ra operative diverts a Goa’uld shipment: 1 Kalanide (utility exotic).']);
  don('free_jaffa','credits_stockpile_npc_reward_0_hud_icon',{type:'assets',assets:{credits:700,metal:150}},['Tribut de Dakara','Dakara Tribute'],['Les Jaffa libres honorent leurs alliés : 700 crédits et 150 métal.','The Free Jaffa honor their allies: 700 credits and 150 metal.']);
};
