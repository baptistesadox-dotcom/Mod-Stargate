'use strict';
const {isDeepStrictEqual:same}=require('node:util');
const {TUNE,ADD,SWAP,WIDEN,FLEETS,LINES,VETERANS}=require('./values.cjs');
const {pair}=require('./lexicon.cjs');

// Keep the values, their recipients and the native tooltip rows in sync.
module.exports=function apply({assert,entity,revise,translate,phrases},tools) {
  const balanced=new Set();
  const change=(id,fn)=>{ balanced.add(id); revise(id,'research_subject',fn); };
  function set(obj,key,old,value,id) {
    if(same(obj[key],value)) return;
    assert.deepEqual(obj[key],old,id+' unexpected '+key);
    obj[key]=value;
  }
  function one(rows,test,id) {
    const matches=rows.filter(test);
    assert.equal(matches.length,1,id+' expected one match');
    return matches[0];
  }
  for(const [id,key,before,after,tag] of TUNE) change(id,s=>{
    const [kind,type]=key.split('.');
    const m=one(s[kind+'_modifiers'],x=>x.modifier_type===type&&(!tag||x.tags?.includes(tag)),id);
    set(m,'value',before,after,id);
  });
  for(const [id,kind,mod] of ADD) change(id,s=>{
    const rows=s[kind+'_modifiers']??=[];
    const old=rows.find(x=>x.modifier_type===mod.modifier_type);
    if(old) assert.deepEqual(old,mod,id);
    else rows.push(mod);
  });
  for(const [id,kind,before,after] of SWAP) change(id,s=>{
    const rows=s[kind+'_modifiers'];
    const old=one(rows,x=>same(x,before)||same(x,after),id);
    rows[rows.indexOf(old)]=after;
  });
  for(const [id,kind,type,key,before,after] of WIDEN) change(id,s=>{
    set(one(s[kind+'_modifiers'],x=>x.modifier_type===type,id),key,before,after,id);
  });
  for(const [id,levels] of Object.entries(VETERANS)) revise(id,'player',p=>{
    const rows=p.unit_starting_experience.levels;
    assert.equal(rows.length,levels.length,id);
    levels.forEach(([before,after],n)=>{
      set(rows[n],'starting_experience',before,after,id);
      for(const key of rows[n].prerequisites.flat()) balanced.add(key);
    });
  });

  function tooltip(id,n,header,lines) {
    revise(id,'research_subject',s=>{
      const b=s.buff_providers[n];
      if(header==='*') {
        const filter=b.all_owned_units_target_filter;
        const ids=filter.constraints?.flatMap(c=>c.constraints||[c]).map(c=>c.unit_definition)
          ?? ['ancients_titan_atlantis'];
        if(!filter.constraints) assert.equal(id,'ancients_research_unlock_titan');
        const names=ids.map(u=>{
          const ship=tools.object('unit',u);
          assert(filter.unit_types.includes(ship.d.target_filter_unit_type),id+' excludes '+u);
          return ship.name;
        });
        header=tools.both(i=>tools.list(names.map(x=>x[i]),i));
      }
      if(Array.isArray(header)) {
        const key=id+'_beneficiaries';
        translate(key,...(header.length===1?pair(header[0]):header));
        header=key;
      }
      if(header) b.tooltip_sub_header_label=header;
      for(const key of [header,...lines.map(l=>l.label_text)].filter(Boolean))
        assert(phrases.every(dict=>dict[key]),id+' missing '+key);
      b.tooltip_lines=lines;
    });
  }
  for(const row of LINES) tooltip(...row);
  // A cooldown reduction by itself cannot enable the burst. Use the same
  // permanent mutation as the Asgard, limited to Tau'ri capital ships.
  change('tauri_research_zonal_barrier',s=>{
    const [burst]=structuredClone(entity('asgard_research_unlock_shield_burst_restore','research_subject').buff_providers);
    assert.equal(burst.buff,'sgr_ability_unlock_shield_burst_restore');
    assert(entity(burst.buff,'buff').unit_mutations.includes('enable_can_have_shields_burst_restored'));
    burst.all_owned_units_target_filter.unit_types=['capital_ship'];
    set(s,'buff_providers',undefined,[burst],'tauri_research_zonal_barrier');
  });
  // Morpheus kept its old file name after moving from frigates to corvettes.
  change('sgr89_tauri_fleet_2',s=>{
    set(s.buff_providers[0].all_owned_units_target_filter,'unit_types',
      ['capital_ship','frigate'],['capital_ship','corvette'],'Morpheus');
  });
  for(const [id,[before,after,extra={}]] of Object.entries(FLEETS)) {
    const b=entity(id,'research_subject').buff_providers[0];
    balanced.add(id);
    const fields=['legacy',...Object.keys(extra)];
    const lines=fields.map(unit_modifier_id=>({rendering_type:'buff_unit_modifier',unit_modifier_id}));
    revise(b.action_data_source,'action_data_source',d=>{
      set(one(d.action_values,v=>v.action_value_id==='amount',id).action_value,'values',[before],[after],id);
      for(const [key,[value_behavior,value]] of Object.entries(extra)) {
        const row=d.action_values.find(v=>v.action_value_id===key);
        const next={action_value_id:key,action_value:{values:[value]}};
        if(row) assert.deepEqual(row,next,id);
        else d.action_values.push(next);
        const modifier={buff_unit_modifier_id:key,buff_unit_modifier:{modifier_type:key,value_behavior,value_id:key}};
        const existing=d.buff_unit_modifiers.find(m=>m.buff_unit_modifier_id===key);
        if(existing) assert.deepEqual(existing,modifier,id);
        else d.buff_unit_modifiers.push(modifier);
      }
      assert.deepEqual(d.buff_unit_modifiers.map(m=>m.buff_unit_modifier_id),fields,id);
    });
    revise(b.buff,'buff',buff=>{
      const mods=fields.map(buff_unit_modifier_id=>({buff_unit_modifier_id}));
      set(buff,'unit_modifiers',mods.slice(0,1),mods,id);
      set(buff.gui.tooltip_line_groups[0],'lines',lines.slice(0,1),lines,id);
    });
    tooltip(id,0,'*',lines);
  }
  return balanced;
};
