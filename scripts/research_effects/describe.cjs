// Turns the effects of a research into the blocks shown under its story.
'use strict';
const {pair}=require('./lexicon.cjs');
const HEADS={effect:'Effet|Effect',effects:'Effets|Effects',unlock:'Débloque|Unlocks',improve:'Améliore|Improves'};
const LIMITS={mem_supercapital:'super-capitaux|supercapitals'};
// Bonuses handed out through a mark that only the engine reads: they need words.
const MARKS={
  sgr_mutation_mobile_unit_factory_enabled:'les croiseurs Lun’tak construisent des corvettes sur le terrain, deux fois moins vite qu’un chantier|Lun’tak cruisers build corvettes in the field, at half the speed of a shipyard',
  sgr_ability_gate_travel_trigger:'voyage presque instantané vers tout monde à vous ou allié équipé d’une Porte|near-instant travel to any world of yours or an ally that has a gate',
  wraith_colonize_on_planet:'chaque planète ajoute {supply} de sa population au ravitaillement maximal|each planet adds {supply} of its population to maximum supply',
  wraith_on_board_population:'Ruches, Super-Ruches et bases stellaires abritent une population qui rapporte crédits et recherche|hives, super-hives and starbases house a population that yields credits and research',
  mem_on_board_population:'la cité abrite jusqu’à {population} habitants, qui rapportent crédits, recherche et culture|the city houses up to {population} people, who yield credits, research and culture',
  asgard_on_board_population:'chaque station abrite jusqu’à {population} habitants, qui rapportent crédits et recherche|each station houses up to {population} people, who yield credits and research'
};
const ANY=12;     // a component allowed on this many planet types fits everywhere
const LONG=250;   // beyond this, the figures of one object are left to its own tooltip

module.exports=function describe(ctx,tools,{index,reachable,mounts}) {
  const {entity,phrases,players,races}=ctx;
  const {both,number,list,plain,label,text,planetNames,sentence,direct,object,abilityLines,itemFacts,carriers,tracks,NB}=tools;
  const say=s=>pair(s);
  const colon=()=> ' — ', semicolon=()=> ' · ';
  const uniq=rows=>{ const seen=new Set(); return rows.filter(r=>r&&r[0]&&!seen.has(r[0])&&seen.add(r[0])); };
  const short={goauld:'Anubis|Anubis',goauld_baal:'Ba’al|Ba’al'};
  const valuesOf=d=>Object.fromEntries((d.action_values||[]).map(v=>[v.action_value_id,v.action_value.values]));

  // Ships that carry an ability, for one faction.
  function users(r,ability) {
    const names=[];
    for(const id of reachable[r].unit) if((entity(id,'unit').abilities||[]).some(a=>(a.abilities||[]).includes(ability))) names.push(object('unit',id).name);
    return uniq(names);
  }
  // Level a new ship starts at: thresholds are spent one after the other.
  function startLevel(id,xp) {
    let level=1;
    for(const l of entity(id,'unit').levels?.levels||[]) {
      if(l.experience_to_next_level===undefined||xp<l.experience_to_next_level) break;
      xp-=l.experience_to_next_level; level++;
    }
    return level;
  }
  function veterans(rows) {
    const xp=rows[0].xp;
    if(rows.some(row=>row.xp!==xp)) throw Error('Different starting XP across factions');
    const at=new Map();
    for(const id of new Set(rows.flatMap(row=>players[row.race].buildable_units))) {
      const d=entity(id,'unit');
      if(d.levels?.type!=='experience') continue;
      const n=startLevel(id,xp);
      if(!at.has(n)) at.set(n,[]);
      at.get(n).push(d.target_filter_unit_type==='titan'?say('les Titans|titans'):object('unit',id).name);
    }
    const levels=[...at.keys()].sort((a,b)=>b-a), main=levels.reduce((a,b)=>at.get(b).length>at.get(a).length?b:a);
    const rest=levels.filter(n=>n!==main);
    return both(i=>number(xp,i)+(i?' starting XP for capital ships and titans (level ':' XP à la construction des capitaux et Titans (niveau ')+main+
      rest.map(n=>(i?', level ':', niveau ')+n+(i?' for ':' pour ')+list(uniq(at.get(n)).map(x=>x[i]),i)).join('')+')');
  }
  // "20 × émetteur de plasma en plus (90 dégâts toutes les 3 s)".
  function guns(rows) {
    const count=new Map();
    for(const w of rows) count.set(w,(count.get(w)||0)+1);
    return [...count].map(([id,n])=>{
      const w=entity(id,'weapon');
      const bombs=w.weapon_type==='planet_bombing';
      const figure=i=>number(bombs?w.bombing_damage??w.damage:w.damage,i)+(i?(bombs?' bombing':'')+' damage every ':' dégâts'+(bombs?' de bombardement':'')+' toutes les ')+number(w.cooldown_duration,i)+(i?' s':NB+'s');
      return both(i=>(n>1?n+' × ':'')+label(phrases[i][w.name])+(i?' added (':' en plus (')+figure(i)+')');
    });
  }
  // The figures of an object, or its own words when it has none.
  function detail(o,body) {
    if(!body.length) {
      if(!o.description[0]||!o.description[1]) return null;
      return o.description.map(s=>label((/^.*?[.!?…](?=\s|$)/.exec(s)?.[0]||s).replace(/[\s.!?…]+$/,'')));
    }
    const kept=[]; let size=0;
    for(const b of body) { if(kept.length&&size+b[0].length>LONG) break; kept.push(b); size+=b[0].length; }
    const more=kept.length<body.length;
    return both(i=>kept.map(b=>b[i]).join(semicolon(i))+(more?semicolon(i)+(i?'see its own description for the rest':'le reste figure dans sa propre description'):''));
  }
  const entry=(o,where,body)=>{ const d=detail(o,body); return both(i=>o.name[i]+(where?' ('+where[i]+')':'')+(d?colon(i)+d[i]:'')); };
  // Lines of a bonus that the research hands to ships.
  function providerRows(b,from,to) {
    const d=entity(b.action_data_source,'action_data_source'), values=valuesOf(d), rows=[];
    for(const l of b.tooltip_lines||[]) {
      const kind=/^buff_(\w+)_modifier$/.exec(l.rendering_type)?.[1];
      const item=kind&&d['buff_'+kind+'_modifiers'].find(v=>v['buff_'+kind+'_modifier_id']===l[kind+'_modifier_id'])['buff_'+kind+'_modifier'];
      const v=values[item?item.value_id:l.value_id], a=v[from], z=v[Math.min(to,v.length-1)];
      if(from!==to&&a===z) continue;
      if(item) { rows.push({kind,m:item,values:from===to?[a]:[a,z]}); continue; }
      if(l.rendering_type!=='single_value') continue;
      const percent=l.value_float_format?.startsWith('percentage'), sign=/with_sign$/.test(l.value_float_format||'');
      rows.push(both(i=>{
        const show=x=>number(x,i,{percent,sign})+({per_second:'/s',per_minute:'/min',seconds:i?' s':NB+'s'}[l.value_suffix]||'');
        return label(phrases[i][l.label_text])+' '+(from===to?show(a):show(a)+' → '+show(z));
      }));
    }
    if(!rows.length) return null;
    // Neighbouring modifiers share one sentence.
    const parts=[]; let run=[];
    const flush=()=>{ if(run.length) parts.push(sentence(run)); run=[]; };
    for(const r of rows) { if(Array.isArray(r)) { flush(); parts.push(r); } else run.push(r); }
    flush();
    const head=b.tooltip_sub_header_label&&text(b.tooltip_sub_header_label).map(x=>plain(x).replace(/\s*:$/,''));
    return both(i=>(head?head[i]+colon(i):'')+parts.map(p=>p[i]).join(', '));
  }
  // A component that wins the game when faction victory is on.
  function victory(r,id) {
    const v=players[r].factional_victory;
    if(!v||!entity(id,'unit_item').is_factional_victory_item) return null;
    const n=v.objectives_required, min=v.victory_countdown_in_seconds/60;
    return say(`objectif de la victoire de faction${NB}: ${n} exemplaires à garder ${min}${NB}minutes|faction victory goal: hold ${n} of them for ${min} minutes`);
  }

  return function blocks(id) {
    const s=entity(id,'research_subject'), links=index.get(id)||[], effects=[], unlock=[], improve=[];
    const own=direct(s);
    if(own.length) effects.push(sentence(own));
    for(const b of s.buff_providers||[]) {
      if(b.tooltip_lines?.length) { effects.push(providerRows(b,0,0)); continue; }
      if(!MARKS[b.buff]) continue;
      const values=valuesOf(entity(b.action_data_source,'action_data_source'));
      effects.push(both(i=>say(MARKS[b.buff])[i]
        .replace('{supply}',()=>number(values.wraith_planet_supply_value[0],i,{percent:true}))
        .replace('{population}',()=>number(values.base_max_population[0],i))));
    }
    for(const f of links.filter(f=>f.way==='providerLevel')) effects.push(providerRows(entity(f.id,'research_subject').buff_providers[f.provider],f.level-1,f.level));

    // Empire-wide ways.
    const by=way=>links.filter(f=>f.way===way);
    const supply=by('supply');
    if(supply.length) {
      const [a,...others]=supply;
      effects.push(both(i=>(i?'maximum fleet supply ':'ravitaillement maximal de la flotte ')+number(a.from,i)+' → '+number(a.to,i)+
        others.filter(o=>o.from!==a.from||o.to!==a.to).map(o=>' ('+say(short[o.race])[i]+colon(i)+number(o.from,i)+' → '+number(o.to,i)+')').join('')));
    }
    if(by('veterans').length) effects.push(veterans(by('veterans')));
    const colonies=[...new Set(by('colonize').map(f=>f.planet))];
    if(colonies.length) effects.push(planetNames(colonies).map((p,i)=>(i?'allows colonizing ':'permet de coloniser les ')+p));
    // Development tracks: "exploitation minière niveaux 4 et 5".
    const lanes=new Map();
    for(const f of by('track')) {
      const key=f.planet+'|'+f.track;
      if(!lanes.has(key)) lanes.set(key,{...f,levels:new Set()});
      lanes.get(key).levels.add(f.level);
    }
    if(lanes.size) {
      const worlds=new Map();
      for(const l of lanes.values()) {
        if(!worlds.has(l.planet)) worlds.set(l.planet,[]);
        worlds.get(l.planet).push(l);
      }
      const shape=ls=>both(i=>ls.map(l=>{
        const n=[...l.levels].sort((a,b)=>a-b);
        if(!tracks[l.track]) ctx.missing.add('track '+l.track);
        return tracks[l.track]?.[i]+' '+(i?(n.length>1?'levels ':'level '):(n.length>1?'niveaux ':'niveau '))+list(n.map(String),i);
      }).join(', '));
      const groups=new Map();
      for(const [planet,ls] of worlds) { const x=shape(ls); if(!groups.has(x[0])) groups.set(x[0],{x,planets:[]}); groups.get(x[0]).planets.push(planet); }
      for(const {x,planets} of groups.values()) effects.push(planetNames(planets).map((p,i)=>(i?'opens on '+p+': ':'ouvre sur les '+p+NB+': ')+x[i]));
    }
    // Dominant culture.
    const seen=new Set();
    for(const who of ['friend','enemy']) {
      const rows=by('culture').filter(f=>f.who===who&&!seen.has(who+JSON.stringify(f.m)+f.value)&&seen.add(who+JSON.stringify(f.m)+f.value));
      if(!rows.length) continue;
      const body=sentence(rows.map(f=>({kind:f.kind,m:f.m,values:f.before===undefined?[f.value]:[f.before,f.value]})));
      effects.push(both(i=>(who==='friend'?(i?'where your culture is dominant: ':'là où votre culture domine'+NB+': '):(i?'enemy planets under your dominant culture: ':'planètes ennemies où votre culture domine'+NB+': '))+body[i]));
    }
    for(const f of by('trackCulture').slice(0,1)) effects.push(both(i=>i
      ?'every planet with its '+tracks[f.track][1]+' track at level '+f.level+' or more spreads your culture'
      :'chaque planète dont la piste de '+tracks[f.track][0]+' atteint le niveau '+f.level+' diffuse votre culture'));
    for(const f of by('propagation').slice(0,1)) effects.push(both(i=>{
      const less=number(1-f.to/f.from,i,{percent:true});
      return i?'culture loses '+less+' less strength with each jump to a neighbouring planet':'la culture perd '+less+' de force en moins à chaque saut vers une planète voisine';
    }));
    if(by('wormhole').length) effects.push(say('vos vaisseaux empruntent les trous de ver|your ships can travel through wormholes'));
    if(by('stars').length) effects.push(say('vos vaisseaux sautent d’un système stellaire à l’autre|your ships can jump between star systems'));
    if(by('npc').length) effects.push(say('vos éclaireurs localisent les factions mineures|your scouts locate minor factions'));
    if(by('exotic').length) effects.push(say('vos raffineries exotiques produisent du Quarnium, le matériau exotique ultime|your exotic refineries produce Quarnium, the ultimate exotic'));
    if(by('garrison').length) effects.push(say('les croiseurs rejoignent les garnisons planétaires|cruisers join planetary garrisons'));
    // Gifts, limits and pacts written in the research itself.
    const gift=s.windfall||{}, given=[], n=gift.influence_points_given;
    if(n) given.push(both(i=>i?n+' influence point'+(n>1?'s':''):n+' point'+(n>1?'s':'')+' d’influence'));
    for(const u of gift.units_given?.required_units||[]) given.push(both(i=>u.count[0]+' × '+object('unit',u.unit).name[i]));
    for(const x of gift.exotics_given||[]) if(x.exotic_type==='ultimate') given.push(both(i=>x.count+(i?' unit of Quarnium':' unité de Quarnium')));
    if(given.length) effects.push(both(i=>(i?'given at once: ':'offert aussitôt'+NB+': ')+list(given.map(g=>g[i]),i)));
    for(const l of s.bonus_unit_limits?.global||[]) effects.push(both(i=>(i?'limit of ':'limite de ')+say(LIMITS[l.tag])[i]+' +'+l.unit_limit));
    if(s.npc_alliance?.npc_tag==='pirates') effects.push(say('les pirates cessent le feu et partagent leur vision avec vous|pirates cease fire and share their vision with you'));
    if(s.arbitary_research_line?.unlock_label?.endsWith('unlock_phase_lane_detector')) effects.push(say('vos planètes repèrent les vaisseaux en hyperespace qui arrivent d’un puits gravitationnel voisin|your planets detect ships in hyperspace coming from a neighbouring gravity well'));
    if(s.provides_dominant_culture_detection) effects.push(say('vision sur tous les puits gravitationnels où votre culture domine|vision in every gravity well where your culture is dominant'));
    // Shield bursts are off until a research turns them on.
    const burst=(s.buff_providers||[]).find(b=>b.buff==='sgr_ability_unlock_shield_burst_restore');
    if(burst) {
      const kinds=burst.all_owned_units_target_filter.unit_types, race=races.find(r=>players[r].research.research_subjects.includes(id));
      const hulls=players[race].buildable_units.map(u=>entity(u,'unit')).filter(u=>kinds.includes(u.target_filter_unit_type)).flatMap(u=>u.health?.levels||[]).map(l=>l.shield_burst_restore).filter(Boolean);
      const scalar=1+(s.unit_modifiers?.find(m=>m.modifier_type==='shield_burst_restore_cooldown_duration')?.value||0);
      const parts=[...new Set(hulls.map(h=>h.restore_percentage))].sort((a,b)=>a-b), waits=[...new Set(hulls.map(h=>h.cooldown_duration*scalar))].sort((a,b)=>a-b);
      const span=(x,i,o)=>x.length>1?number(x[0],i,o).replace(/\s?%/,'')+(i?' to ':' à ')+number(x.at(-1),i,o):number(x[0],i,o);
      const caps=kinds.length===1&&kinds[0]==='capital_ship';
      effects.push(both(i=>i
        ?'when shields fail, '+(caps?'capital ships':'eligible units')+' recover '+span(parts,i,{percent:true})+' of maximum shields ('+span(waits,i)+' s cooldown)'
        :'à la rupture du bouclier, '+(caps?'les capitaux':'les unités équipées')+' récupèrent '+span(parts,i,{percent:true})+' du maximum (recharge de '+span(waits,i)+NB+'s)'));
    }
    for(const [f] of [...new Map(by('slots').map(f=>[f.id+f.to,[f]])).values()]) improve.push(both(i=>object('unit',f.id).name[i]+colon(i)+(i?'component slots ':'emplacements de composant ')+f.from+' → '+f.to));

    // Unlocked and improved objects. Shared hulls are listed once.
    const lone=[];
    const first=(way,key)=>[...new Map(by(way).map(f=>[key(f),f]).reverse()).values()].reverse();
    const ships=first('unit',f=>f.id);
    for(const f of ships) {
      const o=object('unit',f.id);
      lone.push(o);
      unlock.push(both(i=>o.name[i]+(o.role?' ('+label(o.role[i])+')':'')));
    }
    const planetsOf=item=>[...new Set(links.filter(f=>f.id===item&&f.planets).flatMap(f=>f.planets))];
    for(const f of first('item',f=>f.id)) {
      const o=object('unit_item',f.id), types=planetsOf(f.id), body=itemFacts(f.id,0,0);
      const added=mounts.get(f.race+'|'+f.id);
      // One battery per hull: a component fitting several ships is described by its first carrier.
      if(added) body.unshift(...guns(added.filter(m=>m.ship===added[0].ship).map(m=>m.weapon)));
      const where=types.length?(types.length>=ANY?say('toute planète|any planet'):planetNames(types)):carriers(o.d,f.race);
      const goal=victory(f.race,f.id);
      lone.push(o);
      unlock.push(entry(o,where,goal?[...body,goal]:body));
    }
    for(const f of first('itemLevel',f=>f.id+f.level)) {
      const o=object('unit_item',f.id), body=itemFacts(f.id,f.level-1,f.level);
      lone.push(o);
      improve.push(body.length?entry(o,null,body):o.name);
      if(!body.length) ctx.missing.add('no change '+id+' '+f.id);
    }
    for(const f of first('ability',f=>f.id+f.level)) {
      const o=object('ability',f.id), body=abilityLines(f.id,Math.max(0,f.level-1),f.level,{changes:f.level>0});
      const who=uniq(by('ability').filter(x=>x.id===f.id&&x.level===f.level).flatMap(x=>users(x.race,f.id)));
      // The unlock of a ship already covers the abilities it is born with.
      if(!f.level&&ships.some(x=>(entity(x.id,'unit').abilities||[]).some(a=>(a.abilities||[]).includes(f.id)))) continue;
      lone.push(o);
      const where=who.length?both(i=>list(who.map(w=>w[i]),i)):null;
      (f.level?improve:unlock).push(f.level&&!body.length?o.name:entry(o,where,body));
      if(f.level&&!body.length) ctx.missing.add('no change '+id+' '+f.id);
    }
    // Bonuses and weapons added to hulls already in service.
    const bonus=new Map();
    for(const f of by('unitBonus')) {
      const x=sentence([{kind:'unit',m:f.m,values:[f.m.value]}]);
      if(!bonus.has(x[0])) bonus.set(x[0],{x,names:[]});
      bonus.get(x[0]).names.push(object('unit',f.id).name);
    }
    for(const {x,names} of bonus.values()) improve.push(both(i=>list(uniq(names).map(u=>u[i]),i)+colon(i)+x[i]));
    const race=by('weapon')[0]?.race, turrets=new Map();
    for(const f of by('weapon')) if(f.race===race) turrets.set(f.id,[...turrets.get(f.id)||[],f.weapon]);
    for(const [ship,rows] of turrets) { const g=guns(rows); improve.push(both(i=>object('unit',ship).name[i]+colon(i)+g.map(x=>x[i]).join(', '))); }
    for(const f of first('unitCulture',f=>f.id)) improve.push(both(i=>object('unit',f.id).name[i]+colon(i)+(i?'spreads your culture':'diffuse votre culture')));

    return {effects:uniq(effects),unlock:uniq(unlock),improve:uniq(improve),lone};
  };
};
module.exports.HEADS=HEADS;
