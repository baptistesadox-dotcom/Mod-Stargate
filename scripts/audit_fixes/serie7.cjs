// Série 7 — images : silhouettes de carte, peuples mineurs, emblèmes des peuples jouables (questions 25 à 27).
'use strict';
module.exports=({entity,revise,pending,parse,read,path,base,layers,image,echelles,assert})=>{
  // 25. Dix silhouettes tournées vers la droite, comme toutes les autres
  for(const u of ['tauri_titan_sol','asurans_capital_antaeus','asurans_replicator_battlecruiser','asurans_heavy_transport','ori_mothership','ori_titan_sanctuary','ori_cruiser_purifier','npc_aschen_battleship_eaw','npc_aschen_cruiser_eaw','npc_pegasus_cyborg_mothership']){
    const skin=entity(u,'unit').skin_groups[0].skins[0],m=entity(skin,'unit_skin').skin_stages[0].main_view_icon;
    for(const [champ,suffixe] of [['icon',''],['selected_icon','_selected'],['sub_selected_icon','_sub_selected']]){assert(m[champ].startsWith(u)||/^(sgr|npc|asurans|ori|tauri)/.test(m[champ]),u+' '+m[champ]);echelles(m[champ],'silhouettes/'+u+'_main_view_icon'+suffixe)}}
  const tailles=(prefixe,liste)=>({sizes:Object.fromEntries(liste.map(t=>[t,prefixe+'_'+t]))});
  // 26. Un portrait, un emblème et un panneau par peuple mineur
  for(const n of ['ursini','tollan','nakai','travelers','free_jaffa','tokra']){const id='sgr_npc_'+n;
    pending.set('player_portraits/'+id+'_0.player_portrait',tailles('player_portrait_'+id+'_0',['tiny','medium','large']));
    pending.set('player_icons/'+id+'.player_icon',tailles('player_icon_'+id,['tiny','medium','large']));
    for(const t of ['tiny','medium','large']){echelles('player_portrait_'+id+'_0_'+t,'peuples/player_portrait_'+id+'_0_'+t);echelles('player_icon_'+id+'_'+t,'peuples/player_icon_'+id+'_'+t)}
    echelles('sgr_npc_panel_'+n,'peuples/sgr_npc_panel_'+n);
    revise(id,'player',p=>{const v=p.npc.visuals[0];v.reputation_panel='sgr_npc_panel_'+n;if(n==='ursini'||n==='nakai')v.color_group=id})}
  const couleur=(c,s,e,f)=>({user_interface_color:c,main_view_planet_background_color:c,mesh_colors:[{primary:c,secondary:s,primary_emissive:e,secondary_emissive:f}]});
  pending.set('player_colors/sgr_npc_ursini.player_color_group',couleur('#8fd18a','#c9a3a0','#b6f7a8','#d6f5c8'));
  pending.set('player_colors/sgr_npc_nakai.player_color_group',couleur('#7d86e8','#4d5a8c','#a6adff','#c9cdff'));
  // 27. Vignette, emblèmes et plaque de chaque peuple jouable
  const F=['ancients','asgard','goauld','goauld_baal','wraith','tauri','asurans','ori'],V=['','_2','_3','_4'];
  const fiche='uniforms/player_race.uniforms',races=pending.get(fiche)||parse(read(path.join(base,fiche)));
  for(const f of F){const id='sgr_'+f;
    revise(id,'player',p=>{p.gui.faction_icon=id+'_faction_icon';p.gui.player_slot_plates[0]=id+'_player_slot_plate'});
    echelles(id+'_faction_icon','factions/'+id+'_faction_icon');image(id+'_player_slot_plate','factions/'+id+'_player_slot_plate');
    for(const v of V){pending.set('player_icons/'+id+v+'.player_icon',tailles('player_icon_'+id+v,['tiny','medium','large']));for(const t of ['tiny','medium','large'])echelles('player_icon_'+id+v+'_'+t,'factions/player_icon_'+id+v+'_'+t)}}
  for(const r of races.races)if(/^sgr_/.test(r.name)){const l=r.name==='sgr_goauld'?['sgr_goauld','sgr_goauld_baal']:[r.name];r.icons=V.flatMap(v=>l.map(x=>x+v))}
  pending.set(fiche,races);
};
