// Série 5, validée le 22/12/2026 : récompenses (G18), raids jaffa et tok'ra (G19), hangars des PNJ (G13).
'use strict';
module.exports=({revise,create,entity,exists,phrases,translate,assert})=>{
  const u=(unit,a,b)=>({unit,count:[a,b??a]}),w=(unit,weight)=>({unit,weight});
  const H='sgr87_aux_goauld_cruiser_hatak',A='goauld_corvette_alkesh',T='goauld_corvette_teltak';
  // Composants uniques du dernier palier
  const neuf=(peuple,court,modele,visuel,mods,nom,desc)=>{const item='sgr_item_'+peuple+'_'+court,rec='sgr_npc_'+peuple+'_'+court+'_reward';
    if(!exists(item,'unit_item'))create(item,'unit_item',structuredClone(entity(modele,'unit_item')));
    revise(item,'unit_item',o=>{o.hud_icon=visuel+'_hud_icon';o.tooltip_picture=visuel+'_tooltip_picture';o.name=item+'_name';o.description=item+'_description';o.build_group_id='utility';delete o.unit_modifiers;delete o.planet_modifiers;Object.assign(o,mods)});
    const planete=!!mods.planet_modifiers;
    if(!exists(rec,'npc_reward'))create(rec,'npc_reward',{version:0,gui:{hud_icon:visuel+'_hud_icon',name:item+'_name',description:'sgr86_terms_'+rec},type:planete?'planet_component':'ship_component',item});
    translate(item+'_name',...nom);translate(item+'_description',...desc);
    translate('sgr86_terms_'+rec,desc[0]+'\nRéputation 3 • 8 influence • Réutilisation 20 min.\n'+(planete?'Composant planétaire. Limite par planète • 1.':'Équipement de bord. Limite par vaisseau • 1. Actif tant que le module reste installé.'),desc[1]+'\nReputation 3 • 8 influence • Reuse after 20 min.\n'+(planete?'Planet component. Limit per planet • 1.':'Ship equipment. Limit per ship • 1. Active while installed.'));
    revise('sgr_npc_'+peuple,'player',p=>{const r=p.npc.reputation.rewards.find(x=>x.required_reputation_level===3);assert(r);r.reward=rec});};
  const s=(modifier_type,v,value_behavior='scalar')=>({modifier_type,value_behavior,values:[v]});
  neuf('free_jaffa','dakara_veterans','sgr_item_tollan_orbital_grid','sgr_sgf_tauri_research_jaffa_alliance',{planet_modifiers:[s('max_garrison_supply',150,'additive'),s('bombing_population_damage_taken',-.3),s('factory_unit_build_time',-.1)]},
    ['Vétérans de Dakara','Veterans of Dakara'],['Des guerriers qui ont tenu tête à leurs anciens dieux s’installent sur la planète : +150 de garnison, −30 % de pertes de population sous les bombardements et −10 % de temps de construction des vaisseaux.','Warriors who defied their former gods settle on the planet: +150 garrison, -30% population losses from bombing and -10% ship build time.']);
  neuf('tokra','infiltrated_cell','sgr_item_tollan_phase_matrix','sgr_sgf_tauri_research_tokra_intel',{unit_modifiers:[s('ability_cooldown_duration',-.15),s('hyperspace_charge_time',-.25),s('max_linear_speed',.1)]},
    ['Cellule tok’ra infiltrée','Infiltrated Tok’ra Cell'],['Des agents tok’ra embarqués transmettent les plans de l’ennemi : −15 % de recharge des capacités, −25 % de charge d’hyperespace et +10 % de vitesse.','Embedded Tok’ra operatives relay enemy plans: -15% ability cooldown, -25% hyperspace charge time and +10% speed.']);
  // Renforts
  revise('sgr_npc_free_jaffa_reinforcements','npc_reward',r=>{r.spawn_units.spawn_units={required_units:[u(H,2)]};r.spawn_units.supply=64});
  revise('sgr_npc_tokra_raid','npc_reward',r=>{r.spawn_units.spawn_units={required_units:[u(A,3),u(T,4)]};r.spawn_units.supply=40});
  revise('sgr_npc_asuran_base_code_command','npc_reward',r=>{r.spawn_units.spawn_units.required_units=[u('sgr_npc_asuran_aurora',1),u('sgr_npc_asuran_battlecruiser',1)];r.spawn_units.supply=350});
  const dire=(k,paires)=>{const n=[0,1].map(i=>phrases[i][k].replace(...paires[i]));if(n[0]!==phrases[0][k]||n[1]!==phrases[1][k])translate(k,...n);paires.forEach(([,b],i)=>assert(n[i].includes(b),k))};
  dire('sgr86_terms_sgr_npc_free_jaffa_reinforcements',[["Un Ha'tak de la Nation jaffa libre attaque","Deux Ha'tak de la Nation jaffa libre attaquent"],["A Free Jaffa Ha'tak attacks","Two Free Jaffa Ha'tak attack"]]);
  dire('sgr86_terms_sgr_npc_tokra_raid',[["Un Ha'tak détourné de la Tok'ra attaque","Trois Al'kesh et quatre Tel'tak de la Tok'ra attaquent"],["A captured Tok'ra Ha'tak attacks","Three Tok'ra Al'kesh and four Tel'tak attack"]]);
  // Raids
  const raids=(f,P)=>revise(f,'player',p=>{const B=p.npc.raid_types[0].composition_brackets;assert.equal(B.length,P.length);B.forEach((c,i)=>{c.units={required_units:P[i][0],random_units:P[i][1]}})});
  raids('sgr_npc_tokra',[[[u(A,2,3)],[w(T,5),w(A,4)]],[[u(A,3,4)],[w(T,5),w(A,4),w(H,1)]],[[u(A,4,6)],[w(T,4),w(A,5),w(H,1)]],[[u(A,6,8),u(H,1)],[w(T,4),w(A,5),w(H,2)]],[[u(A,8,10),u(H,2)],[w(T,3),w(A,5),w(H,3)]]]);
  raids('sgr_npc_free_jaffa',[[[u(H,1,2)],[w(A,4),w(T,3),w(H,2)]],[[u(H,2,3)],[w(A,4),w(T,3),w(H,3)]],[[u(H,3,4)],[w(A,4),w(T,2),w(H,4)]],[[u(H,4,5)],[w(A,4),w(T,2),w(H,5)]],[[u(H,5,7)],[w(A,3),w(T,1),w(H,6)]]]);
  // Hangars
  const plus=(p,k,x)=>{p[k]??=[];if(!p[k].includes(x))p[k].push(x)};
  for(const f of ['sgr_npc_free_jaffa','sgr_npc_tokra'])revise(f,'player',p=>plus(p,'buildable_strikecraft','goauld_interceptor_deathglider'));
  revise('sgr_npc_free_jaffa','player',p=>plus(p,'buildable_units',A));revise('sgr_npc_tokra','player',p=>plus(p,'buildable_units',T));
  revise('sgr_npc_ori_crusade','player',p=>plus(p,'buildable_strikecraft','ori_bomber'));
};
