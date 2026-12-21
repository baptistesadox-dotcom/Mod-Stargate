// Variantes en mémoire. Aucun script du jeu, du mod ou du simulateur de référence n'est réécrit.
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {sim,ids,ent,starter,player,formation,isGoa,read,sum,lookup} from './base.mjs';
import {loadAllGameData} from '../../../../scripts/simulator/data_loader.mjs';
import {createRng,DOCTRINES,MAP_SIZES} from '../../../../scripts/simulator/match_engine.mjs';
export const sizes=MAP_SIZES;
export const modes=['duel','libre'];
export const worlds=[[12,20,28,44],[32,48,80,112]];
export const ecos=['balanced','metal_rich','crystal_rich','commerce_rich'];
export const profils=DOCTRINES;
export const avecEscadres=['escadres','effectif','recrue','approche','prolonge','chantier','alternative','reserve','priorites','centres','traces','ultime','financement','navigation','debuts','priorite_ultime','cibles','reciblage'];
export const alt=['mixte','durabilite','condition','regles','reglage','arbitrage','etendu',...avecEscadres];
export const preciser=(v)=>avecEscadres.includes(v)&&v!=='escadres';
export const temoin=v=>({
 mixte:'normal',durabilite:'mixte',condition:'mixte',regles:'normal',escadres:'regles',effectif:'escadres',
 recrue:'effectif',approche:'effectif',prolonge:'effectif',chantier:'effectif',alternative:'effectif',reserve:'effectif',priorites:'effectif',centres:'effectif',traces:'hors-grille',ultime:'effectif',priorite_ultime:'ultime',financement:'priorite_ultime',navigation:'effectif',debuts:'effectif'
})[v]??(['cibles','reciblage'].includes(v)?'effectif':alt.includes(v)?'regles':'normal');
export const physique=alt.filter(x=>!['mixte','condition'].includes(x));
export const variantesObjets=alt.filter(x=>!['mixte','durabilite'].includes(x));
export const variants=['historique','normal','instant','proposition','coque','revenus','siege','long','priorite','pistes','ordre',...alt];
// Échantillonnage stratifié. Chaque bloc porte les deux sièges ou les huit rotations.
export function* blocks(duelN,ffaN,only='tous'){
 for(let m=0;m<2;m++)for(let z=0;z<4;z++){
  const n=m?ffaN:duelN;
  for(let b=0;b<n;b++)for(let i=0;i<(m?1:7);i++)for(let j=i+1;j<(m?2:8);j++){
   if(!m&&only==='goa'&&![2,3].includes(i)&&![2,3].includes(j))continue;
   if(!m&&only==='tauri'&&i!==5&&j!==5)continue;
   if(!m&&only==='wraith'&&i!==4&&j!==4)continue;
   let key=[m,z,b,i,j].join('-');
   const seed=41000000+m*10000000+z*1000000+100*b+i*10+j;
   const rand=createRng(seed+7201729);
   const rnd=arr=>{for(let k=arr.length-1;k>0;k--){const o=Math.floor(rand()*(k+1));[arr[o],arr[k]]=[arr[k],arr[o]]}return arr};
   const factions=m?rnd([0,1,2,3,4,5,6,7]):[i,j];
   const biome=b%4, x=Math.floor(b/4), batch=Math.floor(x/5);
   const docs=m?factions.map(k=>(k%5+x+Math.floor(k/5)*2)%5):[x%5,(x*2+batch+i+j)%5];
   const militia=[.85,.95,1,1.05,1.15][(x+biome+batch*2+i+j)%5];
   yield {key,m,z,b,seed,biome,militia,factions,docs};
  }
 }
}
export function opts(block,rotation,variant){
 let {seed,biome,militia,z,docs,factions}=block;
 const shift=ar=>[...ar.slice(rotation),...ar.slice(0,rotation)];
 return [shift(factions).map(n=>ids[n]),{seed,ecoBias:ecos[biome],militiaMult:militia,mapSize:sizes[z],doctrines:shift(docs).map(n=>profils[n]),maxTimeSec:['long','etendu','prolonge'].includes(variant)?10800:5400,variant,rotationLocale:alt.includes(variant)}];
}
export function data(variant){
 const gd=loadAllGameData();
 for(const [id,f] of Object.entries(gd.factions)){
  f.extraSupply=0; f.starterTech=[]; f.arrivals=[];
  if(variant==='historique')continue;
  const cfg=starter(id), h=cfg.home_planet, p=player(id);
  const a=formation(cfg); const tb=h.home_planet_track_levels??p.home_planet.starting_track_levels;
  f.startAssets=cfg.starting_assets;
  f.starterTech=cfg.starting_research?.starting_research_subjects||[];
  f.initial={pop:h.home_planet_starting_population[0],commLv:tb.commerce??0,mineLv:tb.mining??0,logLv:tb.logistics??0,defLv:tb.defense??0,type:f.isWraithSupply?'swamp':'terran'};
  f.initExo=Object.fromEntries(cfg.starting_exotics.map(k=>[k.exotic_type,k.count]));
  f.startCapUnits=[]; f.startStructures=[];
  for(const uid of a){
   const u=f.units[uid]; assert.ok(u,uid);
   if(u.isScout){f.extraSupply+=u.supply;continue}
   if(u.tags.includes('structure'))f.startStructures.push({uid,role:u.role});
   else if(h.starting_units_in_hyperspace_duration)f.arrivals.push({uid,rem:h.starting_units_in_hyperspace_duration});
   else f.startCapUnits.push(uid);
  }
  if(isGoa(id)){
   const u=f.units.goauld_capital_carrier;
   if(variant==='instant')f.startCapUnits.push(u.id);
   else f.arrivals.push({uid:u.id,rem:u.buildTime});
   // Valeurs 5dc58cd du porteur. Aucun changement de vitesse ou de ravitaillement.
   if(['proposition','coque','reglage'].includes(variant))u.levels.forEach((v,i)=>{v.hull=4250+i*340; v.shield=3250+i*325});
   if(['proposition','revenus','reglage'].includes(variant))f.homeIncome={credits:1.70,metal:.76,crystal:.72};
   if(variant==='pistes'){
    // Piste de commerce de la planète mère, uniquement au départ.
    f.initial.commLv=2;
   }
  }
  if(['priorite','priorites','alternative','reserve'].includes(variant)&&id==='sgr_tauri'){
    const chain=new Set();function visit(id){if(chain.has(id)||!f.research[id])return;chain.add(id);for(const pre of f.research[id].prereqs.flat())visit(pre)}
    visit(['priorites','alternative'].includes(variant)?'tauri_research_v7_titan_hephestus':'tauri_research_bc305_titan');f.auditChain=chain;
  }
  if(physique.includes(variant))for(const u of Object.values(f.units))u.durability=ent(u.id).health?.durability||0;
  if(variantesObjets.includes(variant)){
   for(const it of [...f.planetItems,...f.shipItems])it.prereqs=ent(it.id,'unit_item')?.build_prerequisites||[];
   for(const u of Object.values(f.units)){
    const mounts=ent(u.id).weapons?.weapons||[];
    // Borne prudente, aucune option conditionnelle active, même à haut palier.
    for(const w of u.weapons)w.count=mounts.filter(m=>m.weapon===w.id&&!m.required_unit_item&&!m.required_research_prerequisites).length;
    u.weapons=u.weapons.filter(w=>w.count>0);
    u.totalBaseDps=sum(u.weapons.filter(w=>!w.isBombing).map(w=>w.count*w.baseDps*(w.isPD ? .6:1)));
    u.totalPdDps=sum(u.weapons.filter(w=>w.isPD).map(w=>w.count*w.baseDps));
   }
  }
  if(variant==='arbitrage'){
   if(isGoa(id))f.initial.commLv=2;
   if(id==='sgr_wraith')f.initial.commLv=1;
  }
  if(avecEscadres.includes(variant))for(const u of Object.values(f.units)){
   const d=ent(u.id),s=d.carrier?.base_max_squadron_capacity||0;
   u.squads=(d.levels?.levels||[]).map(l=>d.carrier?(s+(l.unit_modifiers?.additive_values?.max_squadron_capacity||0)):0);
   u.squadCap=u.squads[0]??s;
   for(const a of u.abilities){
    const obj=ent(a.id,'ability');
    a.minimum=(obj?.min_required_unit_levels?.[0]||0)+1;
    a.requires=(obj?.level_prerequisites?.[0]||[]).flat(Infinity);
   }
   if(variant==='approche'){
    const w=d.weapons?.weapons?.[d.weapons?.max_range_weapon_index]?.weapon;
    u.rangeIndex=ent(w,'weapon')?.range;
   }
  }
  if(['cibles','reciblage'].includes(variant)){
   const filters=lookup('uniforms/target_filter.uniforms').obj.common_target_filters;
   for(const u of Object.values(f.units)){
    u.kind=ent(u.id).target_filter_unit_type;
    for(const w of u.weapons){
     const key=ent(w.id,'weapon').uniforms_target_filter_id;
     const x=filters.find(t=>t.target_filter_id===key);
     assert.ok(x,key);
     w.validTargets=x.target_filter.unit_types;
    }
   }
  }
  if(variant==='recrue'&&isGoa(id)){
   const c=f.units.goauld_cruiser_colony;
   f.startAssets={...f.startAssets};for(const k of ['credits','metal','crystal'])f.startAssets[k]-=c.price[k];
   f.arrivals.push({uid:c.id,rem:c.buildTime});
  }
  if(['ultime','priorite_ultime','financement'].includes(variant)){
   const recipe=p.buildable_exotics.find(t=>t.exotic_name==='ultimate').exotic_definition;
   f.ultimateTech=recipe.factory_build_prerequisites.flat()[0];
   const conditional=ent(f.ultimateTech,'research_subject');
   f.freeUltimate=conditional.windfall?.exotics_given?.find(t=>t.exotic_type==='ultimate')?.count||0;
   if(variant!=='ultime'){
    const chain=new Set();function visit(t){if(chain.has(t))return;chain.add(t);for(const k of f.research[t].prereqs.flat())visit(k)}
    visit(f.ultimateTech);f.auditChain=chain;
   }
  }
  if(variant==='financement'){
   f.tiers=Object.fromEntries(['civilian','military'].map(k=>[k,p.research.research_domains[k].research_tiers.map(t=>({
    req:t.required_research_points,duration:t.acquire_time,cost:t.price,ex:Object.fromEntries((t.exotic_price||[]).map(r=>[r.exotic_type,r.count])),
    bonus:(t.player_modifiers?.empire_modifiers||[]).filter(m=>m.value_behavior==='additive'&&['credit_income_rate','metal_income_rate','crystal_income_rate'].includes(m.modifier_type))
   }))]));
  }
  if(variant==='navigation')for(const u of Object.values(f.units)){
   const hs=ent(u.id).hyperspace;u.speedJump=hs?.speed||250000;u.chargeJump=hs?.charge_time??7;
  }
 }
 return gd;
}
function patch(src,term,subst){
 const n=src.split(term).length-1; assert.equal(n,1,'Ancre du moteur '+term);
 return src.replace(term,()=>subst);
}
export function combatSource(variant='regles'){
 let c=read(path.join(sim,'combat_engine.mjs')).replaceAll('\r','');
 c=patch(c,'    uid: unitDef.id,','    uid: unitDef.id, durability: unitDef.durability||0,');
 c=patch(c,'  let dealt = 0;', '  dmg*=100/(100+Math.max(0,(target.durability||0)-pen));\n  let dealt = 0;');
 c=patch(c,'Math.max(0, target.armorStr - pen)','Math.max(0, target.armorStr)');
 if(avecEscadres.includes(variant)){
  c=patch(c,'  const lv = unitDef.levels[lvIdx];','  const lv = unitDef.levels[lvIdx];\n  if(unitDef.squads?.length)unitDef={...unitDef,squadCap:unitDef.squads[lvIdx]??unitDef.squadCap};');
 }
 if(preciser(variant)){
  c=patch(c,'return { wpnByTag, unitByTag, emp };','return { wpnByTag, unitByTag, emp, unlocked:new Set(completedTechsSet) };');
  c=patch(c,'const abilities = unitDef.abilities.map(a => ({','const abilities = unitDef.abilities.filter(a=>level >= (a.minimum||1) && (a.requires||[]).every(k=>mods.unlocked.has(k))).map(a => ({');
 }
 if(variant==='approche'){
  c=patch(c,'maxRange: maxRange || 5000,','maxRange: maxRange || 5000, rangeIndex:unitDef.rangeIndex,');
  c=patch(c,'const desiredRange = u.maxRange * 0.85;','const desiredRange = (u.rangeIndex||u.maxRange) * 0.85;');
 }
 if(['cibles','reciblage'].includes(variant)){
  c=patch(c,'uid: unitDef.id, durability:','uid: unitDef.id, kind:unitDef.kind, durability:');
  for(const s of ['true','false'])c=patch(c,'isPD: '+s,'isPD: '+s+', validTargets:w.validTargets');
  const a=c.indexOf('        for (const w of u.weapons) {\n          if (newDist <= w.range) {'),b=c.indexOf('// 2. Active Combat Abilities',a);
  assert.ok(a>0&&b>a);const src=c.slice(a,b);
  const code=[
   '        for (const w of u.weapons) {',
   '          let victim=target;',
   '          if(w.validTargets&&!w.validTargets.includes(target.kind||target.role)){',
   variant==='cibles'?'            continue;':[
    '            victim=null;let best=Infinity;',
    '            for(const h of enemies){',
    '              if(!h.alive||h.escaped||!w.validTargets.includes(h.kind||h.role))continue;',
    '              const d=Math.abs(h.x-u.x);if(d<=w.range&&d<best){victim=h;best=d;}',
    '            }if(!victim)continue;'
   ].join('\n'),
   '          }',
   '          if (Math.abs(u.x-victim.x) <= w.range) {',
   src.slice(src.indexOf('            const wasAlive')).replaceAll(/\btarget\b/g,'victim')
  ].join('\n');
  c=patch(c,src,code);
 }
 return c+'\nexport {applyDamageToUnit};';
}
export const url=src=>'data:text/javascript;base64,'+Buffer.from(src).toString('base64');
export async function makeMatch(variant='normal',remap=null){
 let s=read(path.join(sim,'match_engine.mjs')).replaceAll('\r','');
 const subst=(term,rep)=>{s=patch(s,term,rep)};
 subst("'./combat_engine.mjs'",JSON.stringify(physique.includes(variant)?url(combatSource(variant)):pathToFileURL(path.join(sim,'combat_engine.mjs')).href));
 subst('function generateFfaMap(numPlayers, rng, ecoBias, militiaMult) {\n  const perPlayer = 6;', 'function generateFfaMap(numPlayers, rng, ecoBias, militiaMult, size) {\n  const perPlayer = [4,6,10,14][MAP_SIZES.indexOf(size)];');
 subst('generateFfaMap(factionIds.length, rng, ecoBias, militiaMult);','generateFfaMap(factionIds.length, rng, ecoBias, militiaMult,mapSize);');
 // Anneau à deux branches. Six planètes par secteur donnent strictement le graphe original.
 const lo=s.indexOf('    link(off + 1, off + 3);'),hi=s.indexOf('\n  }\n  return planets;',lo);
 assert.ok(lo>0&&hi>lo);
 subst(s.slice(lo,hi),[
 '    const fin=perPlayer-1;',
 '    for(let i=3;i<fin;i++)link(off+i-2,off+i);',
 '    link(off+fin-2,off+fin); link(off+fin-1,off+fin);',
 '    link(off+fin-2,nextOff+fin-1); link(off+fin,nextOff+fin);',
 '    if(numPlayers>=4)link(off+fin,oppOff+fin);'
 ].join('\n'));
 subst('let s = 0;\n  for (const sh of pState.fleet)', 'let s = pState.faction.extraSupply??0;\n  for (const sh of pState.fleet)');
 subst('    const pState = {',[
 '    if(faction.initial){Object.assign(homePl,faction.initial); homePl.popCap=Math.max(homePl.popCap,homePl.pop)}',
 '    const pState = {',
 '      stats:{firstColony:null,firstPaidCap:null,firstExotic:null,firstT4:null,sv:{},built:{},studies:[],bomb:0,fiction:0,capLoss:0,labMil:0,labCiv:0,extra:0},'
 ].join('\n'));
 subst('techs: new Set(),','techs: new Set(faction.starterTech),');
 subst('    pState.mods = computeFactionModifiers(faction, pState.techs);',[
 '    if(faction.initExo)pState.exotics={...faction.initExo,ultimate:0};',
 '    for(const a of faction.arrivals){const u=faction.units[a.uid];pState.shipQueue.push({...a,supply:u.supply,role:u.role,initial:true})}',
 '    pState.mods = computeFactionModifiers(faction, pState.techs);'
 ].join('\n'));
 subst('          p.techs.add(q.id);','          p.techs.add(q.id); p.stats.studies.push(q.id); if(q.tier===4)p.stats.firstT4??=t;');
 subst('          if (q.role === \'titan\' && p.titanBuiltAt < 0)',[
 '          if(!q.initial){p.stats.built[q.uid]=(p.stats.built[q.uid]||0)+1; if(q.role==="capital")p.stats.firstPaidCap??=t;}',
 '          if (q.role === "titan" && p.titanBuiltAt < 0)'
 ].join('\n'));
 subst('          p.exoticFactories++;','          p.exoticFactories++; p.stats.firstExotic??=t;');
 subst('    let priority = 8 + rs.tier * 1.6;', '    let priority = 8 + rs.tier * 1.6; if(f.auditChain?.has(rs.id))priority+=15;');
 if(['chantier','alternative'].includes(variant)){
  subst('tf && hasPrereqs(tf.prereqs, p.techs) && canAfford(p, tf.price, tf.exotics)', 'tf && (hasPrereqs(tf.prereqs, p.techs)||(tf.id==="tauri_orbital_factory_titan"&&p.techs.has("tauri_research_v7_titan_hephestus"))) && canAfford(p, tf.price, tf.exotics)');
 }
 if(['ultime','priorite_ultime','financement'].includes(variant)){
  subst('p.techs.add(q.id); p.stats.studies.push(q.id);','p.techs.add(q.id); if(q.id===f.ultimateTech)p.exotics.ultimate+=f.freeUltimate; p.stats.studies.push(q.id);');
  subst('const need = exoTypes.find(et => {','const need = exoTypes.find(et => {\n          if(et==="ultimate"&&!p.techs.has(f.ultimateTech))return false;');
 }
 if(variant==='financement'){
  subst('    const pState = {','    const pState = {\n      tiers:{military:-1,civilian:-1},tierJobs:{},revTier:{credits:0,metal:0,crystal:0},');
  subst('computeMaxUnlockedTier(pState.civLabs, f.researchTiers.civilian)','pState.tiers.civilian');
  subst('computeMaxUnlockedTier(pState.milLabs, f.researchTiers.military)','pState.tiers.military');
  subst('      p.credits += crInc * DT;',[
   '      crInc+=p.revTier.credits;mInc+=p.revTier.metal;cInc+=p.revTier.crystal;',
   '      p.credits += crInc * DT;'
  ].join('\n'));
  subst('      // (d) Queue Trade Ports on interior planets',[
   '      for(const field of ["civilian","military"]){',
   '        const points=field==="civilian"?p.civLabs:p.milLabs;',
   '        const step=f.tiers[field][p.tiers[field]+1];if(!step||step.req>points)continue;',
   '        if(p.tierJobs[field]){',
   '          if((p.tierJobs[field]-=DT)<=0){p.tiers[field]++;delete p.tierJobs[field];',
   '            for(const q of step.bonus)p.revTier[q.modifier_type.startsWith("credit")?"credits":q.modifier_type.startsWith("metal")?"metal":"crystal"]+=q.value;',
   '          }',
   '        }else if(canAfford(p,step.cost,step.ex)){spend(p,step.cost,step.ex);p.tierJobs[field]=step.duration;}',
   '      }',
   '      // (d) Queue Trade Ports on interior planets'
  ].join('\n'));
 }
 if(variant==='navigation'){
  // Sensibilité à la vitesse du vaisseau le plus lent, sur un tronçon fictif commun.
  subst('        const adjNeutral = [];',[
   '        const jumpDuration=(delay,mult)=>{let transit=0;',
   '          for(const row of p.fleet){const def=f.units[row.uid];transit=Math.max(transit,def.chargeJump+(delay-7)*250000/def.speedJump/mult)}',
   '          return Math.max(20,Math.round(transit));};',
   '        const adjNeutral = [];'
  ].join('\n'));
  for(const time of [45,50])subst('Math.max(20, Math.round('+time+' / hSpeed))','jumpDuration('+time+',hSpeed)');
 }
 if(variant==='centres')subst("p.exoticFactories > 0 || (f.isWraithSupply && p.fleet.some(s => s.role === 'capital'))",[
   'p.exoticFactories > 0 || (f.isWraithSupply && p.mobileInstalled && p.fleet.some(s => s.uid==="wraith_capital_hiveship"||s.uid==="wraith_cruiser_todd_hive"||s.uid==="wraith_capital_hiveship_kamikaze"));',
   '      if(f.isWraithSupply && p.techs.has("wraith_research_unlock_item_mobile_exotic_factory") && !p.mobileOrdered && p.fleet.some(s => s.uid==="wraith_capital_hiveship"||s.uid==="wraith_cruiser_todd_hive"||s.uid==="wraith_capital_hiveship_kamikaze") && canAfford(p,{credits:1200,metal:375,crystal:250})){',
   '        spend(p,{credits:1200,metal:375,crystal:250});p.mobileOrdered=t+40;',
   '      }if(p.mobileOrdered&&p.mobileOrdered<=t)p.mobileInstalled=true'
 ].join('\n'));
 subst('      if (myPlanets.length > p.peakPlanets)',[
 '      if(myPlanets.length>1)p.stats.firstColony??=t;',
 '      if(myPlanets.length>p.peakPlanets)'
 ].join('\n'));
 subst('      // (j) Fleet movement, homeworld defense, neutral expansion & enemy attacks!',[
 '      if([300,600,1200,1800,2700,3600,5400].includes(t)){',
 '        const sup=p.fleet.reduce((a,b)=>a+b.supply,0)+f.extraSupply;',
 '        p.stats.sv[t]=[myPlanets.length,sup,p.maxSupply,Math.round(p.credits),Math.round(p.metal),Math.round(p.crystal),p.techs.size,p.milLabs,p.civLabs,p.fleet.filter(sh=>sh.role==="capital").length];',
 '      }',
 '      p.stats.labMil=p.milLabs; p.stats.labCiv=p.civLabs;',
 '      if(p.shipQueue.filter(q=>q.role==="titan").length>1)p.stats.extra++;'
 ].join('\n'));
 subst('              for (const sh of p.fleet) bombDps += (f.units[sh.uid].totalBombDps || 0) + 12;',[
 '              for (const sh of p.fleet) bombDps += (f.units[sh.uid].totalBombDps || 0);',
 '              p.stats.bomb++;',
 '              if(bombDps*35<targetPl.hp&&(bombDps+12*p.fleet.length)*35>=targetPl.hp)p.stats.fiction++;',
 '              if(opts.variant!=="siege")bombDps+=12*p.fleet.length;'
 ].join('\n'));
 subst('      idx: p.idx,\n      factionId: p.factionId,','      idx: p.idx, stats:p.stats,\n      factionId: p.factionId,');
 subst('    winnerIdx,\n    winnerFaction:',[
 '    winnerIdx,',
 '    nWorlds:planets.length,',
 '    scorePlanets:players.map(p=>p.alive?planets.filter(pl=>pl.owner===p.idx).length:-1),',
 '    scoreFleet:players.map(p=>p.alive?p.fleet.reduce((a,b)=>a+b.supply,0):-1),',
 '    winnerFaction:'
 ].join('\n'));
 subst('  const maxTimeSec = opts.maxTimeSec',[
 '  const randomOrder=createRng(seed^0x3945c4ad);',
 '  function shuffle(arr){for(let i=arr.length-1;i>0;i--){const j=Math.floor(randomOrder()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr}',
 '  const mixed=opts.rotationLocale||opts.variant==="mixte";',
 '  const maxTimeSec = opts.maxTimeSec'
 ].join('\n'));
 subst('    const alivePlayers = players.filter(p => p.alive);',[
 '    const alivePlayers = players.filter(p => p.alive);',
 '    if(opts.variant==="inverse")alivePlayers.reverse();',
 '    if(opts.variant==="ordre"||mixed)shuffle(alivePlayers);'
 ].join('\n'));
 subst('      const myPlanets = planets.filter(pl => pl.owner === p.idx);',[
 '      const myPlanets = planets.filter(pl => pl.owner === p.idx);',
 '      if(mixed){const off=myPlanets.findIndex(q=>q.id>=p.homePlanetId);if(off>0)myPlanets.push(...myPlanets.splice(0,off));}'
 ].join('\n'));
 if(variant==='traces'){
   const {graphs,graphMap}=await import('./topologies.mjs');
   const lo=s.indexOf('  const planets = factionIds.length === 2'),hi=s.indexOf('  const players = factionIds.map(',lo);
   assert.ok(lo>=0&&hi>lo);
   subst(s.slice(lo,hi),'  const planets = graphMap(realGraphs[factionIds.length===2?0:1][MAP_SIZES.indexOf(mapSize)],BIOME_PROFILES,pickBiome,rng,ecoBias,militiaMult);\n');
   if(remap){
    subst('  const planets = graphMap(realGraphs','  const planets = remap(graphMap(realGraphs');
    subst('BIOME_PROFILES,pickBiome,rng,ecoBias,militiaMult);','BIOME_PROFILES,pickBiome,rng,ecoBias,militiaMult),opts);');
    s+='\nconst remap='+remap.toString()+';\n';
   }
   s+='\nconst realGraphs='+JSON.stringify(graphs)+';\n'+graphMap.toString()+'\n';
 }
 s+='\nexport {generateFfaMap,generateSymmetric1v1Map,computeMaxSupply,computePlanetIncome,hasPrereqs,scoreUnitForBuild,createRng as prng};';
 return import('data:text/javascript;base64,'+Buffer.from(s).toString('base64'));
}
