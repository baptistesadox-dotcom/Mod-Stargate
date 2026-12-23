// Série 6, validée le 22/12/2026 : fiches de faction (G22), nettoyage (G25), silhouettes des Titans (V04), choix de faction (V15).
'use strict';
module.exports=({revise,entity,phrases,translate,assert,pending,fs,path,base,parse})=>{
  const F=['sgr_ancients','sgr_asgard','sgr_goauld','sgr_goauld_baal','sgr_wraith','sgr_tauri','sgr_asurans','sgr_ori'];
  // Fiches
  const remplacer=(k,paires)=>{const n=[0,1].map(i=>paires[i].reduce((s,[a,c])=>s.includes(c)?s:(assert(s.includes(a),k+' '+a),s.replace(a,c)),phrases[i][k]));if(n[0]!==phrases[0][k]||n[1]!==phrases[1][k])translate(k,...n)};
  const fiche=f=>entity(f,'player').gui.faction_description;
  remplacer(fiche('sgr_ancients'),[[['2 200 ravitaillement','2 140 ravitaillement']],[['2,200 Supply','2,140 Supply']]]);
  remplacer(fiche('sgr_asgard'),[[['2 000 ravitaillement','2 120 ravitaillement']],[['2,000 Supply','2,120 Supply']]]);
  remplacer(fiche('sgr_tauri'),[[['1 800 ravitaillement, 151 recherches','2 070 ravitaillement, 152 recherches'],['Titans BC-305 / Héphaïstos.','Titans BC-305, Héphaïstos ou super-cuirassé SOL (un seul à la fois).']],[['1,800 Supply, 151 technologies','2,070 Supply, 152 technologies'],['BC-305 / Hephestus Titans.','BC-305, Hephestus or SOL super-dreadnought Titans (one at a time).']]]);
  remplacer(fiche('sgr_ori'),[[['1 750 ravitaillement, 143 recherches','1 700 ravitaillement, 145 recherches']],[['1,750 Supply, 143 technologies','1,700 Supply, 145 technologies']]]);
  // Alliance lucienne
  for(const k of Object.keys(phrases[0]))if(/\bLuxien/.test(phrases[0][k]))translate(k,phrases[0][k].replace(/\bAlliance Luxienne\b/g,'Alliance lucienne').replace(/\bLuxienne\b/g,'lucienne').replace(/\bLuxien\b/g,'lucien'),phrases[1][k]);
  // Plafonds sans unité et catégories vides
  for(const f of F){const p=entity(f,'player');const unites=[...(p.buildable_units||[]),...(p.faction_buildable_units||[]),...(p.structures||[]),...(p.faction_structures||[])];const tags=new Set(unites.flatMap(x=>entity(x,'unit').tags||[]));
    if(Object.values(p.unit_limits).some(L=>L.some(l=>!tags.has(l.tag))))revise(f,'player',q=>{for(const k of Object.keys(q.unit_limits))q.unit_limits[k]=q.unit_limits[k].filter(l=>tags.has(l.tag))});
    if(f==='sgr_ori'||f==='sgr_asurans')revise(f,'player',q=>{const g=new Set(unites.map(x=>entity(x,'unit').build?.build_group_id));q.unit_build_groups=q.unit_build_groups.filter(x=>g.has(x.id));const large=f==='sgr_ori'?{cruiser:3,capital_ship:3}:{corvette:2};for(const x of q.unit_build_groups)if(large[x.id])x.column_count=large[x.id]})}
  // Silhouettes
  const etapes=(id,fn)=>{const s=entity(id,'unit').skin_groups[0].skins[0];revise(s,'unit_skin',o=>o.skin_stages.forEach(fn))};
  for(const t of ['tauri_bc305_titan','tauri_titan_hephestus','tauri_titan_sol','asurans_titan_epheus','ori_adria_titan','ori_titan_sanctuary'])etapes(t,g=>{g.main_view_icon.group='titan';g.is_main_view_icon_visible_camera_distance=150000});
  for(const t of ['asurans_capital_battleship','asurans_capital_antaeus','asurans_replicator_battlecruiser','ori_capital_expurgation','ori_mothership','ori_ark','ori_capital_deliverance'])etapes(t,g=>{g.main_view_icon.group='capital_ship'});
  // Choix de faction
  const cle='gui/front_end/faction_picker_pages.manifest',m=parse(fs.readFileSync(path.join(base,cle),'utf8'));
  const plus={sgr_ancients:{capital_ships:['ancients_titan_atlantis'],cruisers:['ancients_cruiser_legatus'],corvettes:['ancients_corvette_covert_puddlejumper'],military_structures:['ancients_starbase','ancients_orbital_lagrangian','ancients_dakara_superweapon']},
    sgr_asgard:{capital_ships:['asgard_titan_thor'],cruisers:['asgard_cruiser_forseti','asgard_cruiser_freyr'],military_structures:['asgard_starbase'],civilian_structures:['asgard_orbital_factory_titan']},
    sgr_goauld:{capital_ships:['goauld_titan_anubis','goauld_titan_baal'],cruisers:['goauld_cruiser_hatak_anubis','goauld_cruiser_kull_assault','goauld_hatak_artillery'],military_structures:['goauld_starbase'],civilian_structures:['goauld_orbital_factory_titan']},
    sgr_wraith:{capital_ships:['wraith_cruiser_todd_hive','wraith_titan_superhive'],frigates:['wraith_frigate_scourge'],cruisers:['wraith_cruiser_warmonger','wraith_cruiser_harbinger'],military_structures:['wraith_starbase'],civilian_structures:['wraith_orbital_factory_titan','wraith_orbital_cloning']},
    sgr_tauri:{capital_ships:['tauri_bc304','tauri_titan_sol']},sgr_asurans:{cruisers:['asurans_aurora_oberoth'],frigates:['asurans_heavy_transport']},sgr_ori:{capital_ships:['ori_titan_sanctuary'],cruisers:['ori_cruiser_purifier']}};
  for(const [race,S] of Object.entries(plus))for(const [id,U] of Object.entries(S)){const s=m.unit_sections.find(x=>x.race===race&&x.section_id===id);assert(s,race+' '+id);for(const x of U){entity(x,'unit');if(!s.unit_ids.includes(x))s.unit_ids.push(x)}}
  const monde=(r,x)=>{const h=m.homeworld_brushes.find(y=>y.race===r);assert(h);h.brush=x};monde('sgr_wraith','swamp_planet_hud_picture');monde('sgr_asurans','terran_planet_hud_picture');
  pending.set(cle,m);
};
