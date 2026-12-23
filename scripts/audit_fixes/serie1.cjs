// Série 1, validée le 22/12/2026 : IA (G03, G14), planètes goa'uld (G02), départ Basique (G01).
'use strict';
module.exports=({fs,path,base,parse,entity,revise,pending,assert})=>{
  // G03 + G14
  const key='uniforms/player_ai.uniforms',ia=parse(fs.readFileSync(path.join(base,key),'utf8'));
  assert([2,4].includes(ia.research_labs.labs_per_planet));ia.research_labs.labs_per_planet=4;
  const holders=[];(function go(x){if(x&&typeof x==='object'){if(x.late_cap?.minimum_supply_cap)holders.push(x.late_cap);Object.values(x).forEach(go)}})(ia);
  assert.equal(holders.length,1);assert([2000,1500].includes(holders[0].minimum_supply_cap));holders[0].minimum_supply_cap=1500;
  pending.set(key,ia);
  // G02 : base fixe et part par habitant ne diminuent jamais d'un niveau à l'autre
  for(const f of ['sgr_goauld','sgr_goauld_baal'])revise(f,'player',p=>{for(const w of p.planet_types)for(const [piste,res] of [['commerce',['credits']],['mining',['metal','crystal']]])for(const r of res)for(const s of ['_income_rate','_income_rate_per_population']){let max=0;for(const l of w.tracks[piste]||[]){const v=l[r+s]||0;if(v<max)l[r+s]=max;else max=v}}});
  // G01
  revise('basic_start_mode','start_mode',s=>{const c=id=>s.faction_configurations.find(x=>x.player_definition_id===id);
    const modele=structuredClone(c('sgr_asgard').home_planet);modele.starting_units_in_gravity_well.required_units=[{unit:'tauri_orbital_factory_frigate',count:[1,1]}];c('sgr_tauri').home_planet=modele;
    for(const [id,unit] of [['sgr_asurans','asurans_frigate_colony'],['sgr_ori','ori_prior_mission']]){const h=structuredClone(c('sgr_ancients').home_planet);h.starting_units_in_hyperspace.required_units=[{unit,options:{is_temporary_ruler_ship:true}}];c(id).home_planet=h}
    const w=c('sgr_wraith');w.starting_assets={credits:100,metal:50,crystal:25};w.starting_exotics.forEach(x=>{x.count=1})});
};
