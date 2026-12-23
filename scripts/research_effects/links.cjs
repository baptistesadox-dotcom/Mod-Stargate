// Every way a research takes effect, faction by faction.
'use strict';
const skipped=new Set(['ai','gui','sounds','research','theme_picker_mesh_preview_units','unit_names','victory_gui']);
const cosmetic=/skin|name|icon|picture|effect|sound|tag/;

module.exports=function links({entity,exists,races,players}) {
  // Follow identifiers from the player file: only what a faction can really use counts.
  function reach(r) {
    const found={unit:new Set(),unit_item:new Set(),ability:new Set(),buff:new Set()}, queue=[];
    const add=(ext,id)=>{ if(!found[ext].has(id)&&exists(id,ext)) { found[ext].add(id); queue.push([ext,id]); } };
    const walk=(node,key,top)=>{
      if(typeof node==='string') {
        if(top) { for(const ext of Object.keys(found)) add(ext,node); return; }
        if(/abilit/.test(key)) add('ability',node);
        if(/buff/.test(key)) add('buff',node);
        if(/item/.test(key)) add('unit_item',node);
        if(!cosmetic.test(key)) add('unit',node);
      } else if(Array.isArray(node)) node.forEach(v=>walk(v,key,top));
      else if(node&&typeof node==='object') for(const [k,v] of Object.entries(node)) if(!(top&&skipped.has(k))) walk(v,k,top);
    };
    walk(players[r],'',true);
    while(queue.length) { const [ext,id]=queue.pop(); walk(entity(id,ext),'',false); }
    return found;
  }
  const index=new Map(), reachable={}, mounts=new Map();
  for(const r of races) {
    const p=players[r], subjects=new Set(p.research.research_subjects), found=reachable[r]=reach(r);
    const note=(gate,fact)=>{ for(const s of new Set((gate||[]).flat(9))) if(subjects.has(s)) {
      if(!index.has(s)) index.set(s,[]);
      index.get(s).push({race:r,...fact});
    } };
    for(const id of found.unit) {
      const d=entity(id,'unit');
      note(d.build?.prerequisites,{way:'unit',id});
      for(const m of d.unit_modifiers||[]) note(m.prerequisites,{way:'unitBonus',id,m});
      for(const w of d.weapons?.weapons||[]) {
        note(w.required_research_prerequisites,{way:'weapon',id,weapon:w.weapon});
        // Guns that wait for a component: "Canons à plasma légers" adds a battery to the titan.
        if(w.required_unit_item) { const k=r+'|'+w.required_unit_item; (mounts.get(k)||mounts.set(k,[]).get(k)).push({ship:id,weapon:w.weapon}); }
      }
      (d.items?.levels||[]).forEach((l,level)=>note(l.prerequisites,{way:'slots',id,from:d.items.levels[level-1]?.max_ship_component_count,to:l.max_ship_component_count}));
      note(d.culture_provider?.research_prerequisites,{way:'unitCulture',id,rate:d.culture_provider?.base_culture_rate});
    }
    for(const id of found.unit_item) {
      const d=entity(id,'unit_item');
      note(d.build_prerequisites,{way:'item',id});
      for(const g of d.planet_type_groups||[]) note(g.build_prerequisites,{way:'item',id,planets:g.planet_types});
      (d.item_level_prerequisites||[]).forEach((g,n)=>note(g,{way:'itemLevel',id,level:n+1}));
    }
    for(const id of found.ability) (entity(id,'ability').level_prerequisites||[]).forEach((g,level)=>note(g,{way:'ability',id,level}));
    for(const s of subjects) (entity(s,'research_subject').buff_providers||[]).forEach((b,n)=>
      (b.extra_level_prerequisites||[]).forEach((g,level)=>note(g,{way:'providerLevel',id:s,provider:n,level:level+1})));
    for(const t of p.planet_types||[]) {
      note(t.colonization_research_prerequisites,{way:'colonize',planet:t.planet_type});
      for(const [track,levels] of Object.entries(t.tracks||{})) if(Array.isArray(levels))
        levels.forEach((l,level)=>note(l.prerequisites,{way:'track',planet:t.planet_type,track,level:level+1,of:levels.length}));
    }
    (p.max_supply?.levels||[]).forEach((l,n,all)=>note(l.prerequisites,{way:'supply',from:all[n-1]?.max_supply,to:l.max_supply}));
    (p.unit_starting_experience?.levels||[]).forEach(l=>note(l.prerequisites,{way:'veterans',xp:l.starting_experience}));
    const c=p.culture||{};
    for(const [group,kind,who] of [['friendly_unit_modifiers','unit','friend'],['friendly_weapon_modifiers','weapon','friend'],
      ['friendly_planet_modifiers','planet','friend'],['enemy_planet_modifiers','planet','enemy'],['enemy_unit_modifiers','unit','enemy']])
      for(const m of c[group]||[]) (m.values||[]).forEach((v,n,all)=>note(v.prerequisites,{way:'culture',who,kind,m,value:v.value,before:all[n-1]?.value}));
    for(const v of c.planet_track_level_culture_providers||[]) note(v.prerequisites,{way:'trackCulture',track:v.track_type,level:v.minimum_level,rate:v.rate});
    (c.propagation_rates||[]).forEach((v,n,all)=>note(v.prerequisites,{way:'propagation',from:all[0].propagation_rate_scalar,to:v.propagation_rate_scalar}));
    for(const e of p.buildable_exotics||[]) note(e.exotic_definition?.factory_build_prerequisites,{way:'exotic',id:e.exotic_type||e.exotic});
    note(p.wormhole_research,{way:'wormhole'});
    note(p.hyperspace_between_stars_research,{way:'stars'});
    note(p.find_npc_explore_prerequisites,{way:'npc'});
    for(const k of p.garrison?.build_kinds||[]) note(k.prerequisites,{way:'garrison',kind:k.build_kind});
  }
  return {index,reachable,mounts};
};
