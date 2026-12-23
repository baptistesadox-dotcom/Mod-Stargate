// Série 3, validée le 22/12/2026 : Titans (G06), victoires (G09), exotiques de départ (G12).
'use strict';
module.exports=({revise,phrases,translate,assert})=>{
  for(const f of ['asgard_orbital_factory_titan','tauri_orbital_factory_titan'])revise(f,'unit',u=>{u.build.price={credits:2500,metal:500,crystal:500};u.build.build_time=150});
  revise('tauri_research_bc305_titan','research_subject',r=>{r.prerequisites=[['tauri_research_asgard_legacy_beams']]});
  revise('asgard_research_unlock_ship_titan_thor','research_subject',r=>{r.price={credits:2600,metal:550,crystal:750}});
  revise('sgr_asgard','player',p=>{p.factional_victory.objectives_required=3;p.factional_victory.victory_countdown_in_seconds=1200});
  const k='asgard_research_unlock_item_ancient_repository_description';
  const [fr,en]=[phrases[0][k].replace(/5(\s+)exemplaires à garder 30(\s+)minutes/,'3$1exemplaires à garder 20$2minutes'),phrases[1][k].replace('hold 5 of them for 30 minutes','hold 3 of them for 20 minutes')];
  assert(/3\s+exemplaires à garder 20/.test(fr)&&/hold 3 of them for 20/.test(en));translate(k,fr,en);
  const prix={credits:20000,metal:32000,crystal:48000};
  revise('wraith_orbital_cloning','unit',u=>{u.build.price=prix});revise('wraith_orbital_cloning','unit_item',u=>{u.price=prix});
  const un=c=>c.starting_exotics.forEach(x=>{x.count=1});
  revise('normal_start_mode','start_mode',s=>un(s.faction_configurations.find(c=>c.player_definition_id==='sgr_wraith')));
  revise('quick_start_mode','start_mode',s=>un(s.faction_configurations.find(c=>c.player_definition_id==='sgr_asgard')));
  revise('sgr_wraith','player',p=>p.default_starting_exotics.forEach(x=>{x.count=1}));
};
