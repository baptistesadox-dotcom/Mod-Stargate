// Variantes isolées par import en mémoire. Aucun fichier du jeu ou du simulateur de référence n'est écrit.
import {ids,ent,player} from './base.mjs';
import assert from 'node:assert/strict';
const cost=v=>['paliers','combine','prix_seuls'].includes(v);
const path=v=>['sauts','transit','combine'].includes(v);
const speed=v=>['vitesse','transit','combine'].includes(v);
export function setup(g,v){
 for(const id of ids){
  const f=g.factions[id];
  if(cost(v)){
   f.tiers={};
   for(const [d,domain] of Object.entries(player(id).research.research_domains)){
    f.tiers[d]=domain.research_tiers.map(t=>{
     const x=t.player_modifiers||{};
     return {min:t.required_research_points,duration:t.acquire_time,price:t.price,exos:Object.fromEntries((t.exotic_price||[]).map(o=>[o.exotic_type,o.count])),emp:x.empire_modifiers||[],u:x.unit_modifiers||[],w:x.weapon_modifiers||[]};
    });
   }
  }
  if(speed(v))for(const u of Object.values(f.units)){
   const h=ent(u.id).hyperspace;u.voyage=h?[h.speed,h.charge_time]:null;
  }
 }
 return g;
}
// Insertion figeant les bonus de chaque niveau acquis jusqu'à la fin de la partie. Les délais de montée
// sont parallèles aux sujets normaux. Une montée en cours au plus par domaine. Aucun stock gratuit ajouté.
function payTier(p,f,t){
 for(const [d,labs] of [['civilian',p.civLabs],['military',p.milLabs]]){
  const step=p.gate[d]+1,req=f.tiers[d][step];
  if(!req)continue;
  if(p.due[d]){
   if(t>=p.due[d]){p.gate[d]++;p.due[d]=0;p.mods=tierBonuses(p,f)}
  }else if(labs>=req.min&&canAfford(p,req.price,req.exos)){
   spend(p,req.price,req.exos);
   p.due[d]=t+req.duration;
  }
 }
}
function tierBonuses(p,f){
 const mods=computeFactionModifiers(f,p.techs);
 p.inc=[0,0,0];
 for(const d of ['civilian','military'])for(let k=0;k<=p.gate[d];k++){
  const r=f.tiers[d][k];
  for(const z of r.emp){
   if(z.value_behavior==='additive'){
    const idx=['credit_income_rate','metal_income_rate','crystal_income_rate'].indexOf(z.modifier_type);
    if(idx>=0)p.inc[idx]+=z.value;
   }else if(z.modifier_type in mods.emp)mods.emp[z.modifier_type]+=z.value;
  }
  for(const [list,where] of [[r.u,mods.unitByTag],[r.w,mods.wpnByTag]]){
   for(const z of list)for(const tag of z.tags?.length?z.tags:['ALL']){
    const b=where[tag]??={};
    b[z.modifier_type]=(b[z.modifier_type]||0)+z.value;
   }
  }
 }
 return mods;
}
// Distance sur le graphe non pondéré, y compris les routes passant par un territoire hostile.
// Cache permanent pour la carte d'une seule partie. Ne modifie jamais la liste des voisins.
function steps(planets,from,to){
 if(from===to)return 1;
 const src=planets[from];
 if(!src.route){
  const route=src.route=new Int16Array(planets.length).fill(-1),q=[from];route[from]=0;
  for(let k=0;k<q.length;k++)for(const next of planets[q[k]].neighbors){
   if(route[next]<0){route[next]=route[q[k]]+1;q.push(next)}
  }
 }
 if(src.route[to]<1)throw Error('Graphe sans trajet');
 return src.route[to];
}
function phase(p,hSpeed,base){
 // 18 secondes de phase pour la référence 240 000, charge 7 s. Même distance de référence pour tous.
 // Dans le cas d'une attaque, l'ancienne composante de 20 s garde sa pondération relative.
 let worst=0;
 const chargeFactor=Math.max(.2,1+(p.mods.unitByTag.ALL?.hyperspace_charge_time||0));
 for(const sh of p.fleet){
  const props=p.faction.units[sh.uid].voyage;
  if(props?.[0]>0)worst=Math.max(worst,(props[1]??7)*chargeFactor+11*240000/(props[0]*hSpeed));
 }
 return worst?base*worst/18:base/hSpeed;
}
export function alter(v,patch){
 if(cost(v)){
  patch('      peakPlanets: 1,','      gate:{civilian:-1,military:-1},due:{civilian:0,military:0},inc:[0,0,0],\n      peakPlanets: 1,');
  patch('computeMaxUnlockedTier(pState.civLabs, f.researchTiers.civilian)','Math.min(pState.gate.civilian,computeMaxUnlockedTier(pState.civLabs, f.researchTiers.civilian))');
  patch('computeMaxUnlockedTier(pState.milLabs, f.researchTiers.military)','Math.min(pState.gate.military,computeMaxUnlockedTier(pState.milLabs, f.researchTiers.military))');
  const funcs=payTier.toString()+'\n'+(v==='prix_seuls'?'function tierBonuses(p,f){return computeFactionModifiers(f,p.techs)}':tierBonuses.toString());
  patch('function pickNextResearch(',funcs+'\nfunction pickNextResearch(');
  patch('      // (d) Queue Trade Ports','      payTier(p,f,t);\n      // (d) Queue Trade Ports');
  patch('          p.mods = computeFactionModifiers(f, p.techs);','          p.mods = tierBonuses(p,f);');
  patch('      let crInc = 0, mInc = 0, cInc = 0;','      let [crInc,mInc,cInc]=p.inc;');
 }
 if(path(v)||speed(v)){
  patch('function computeMaxUnlockedTier(',steps.toString()+'\n'+phase.toString()+'\nfunction computeMaxUnlockedTier(');
  for(const [fixed,base] of [[27,18],[30,20]]){
   const fac=path(v)?'steps(planets,p.fleetPlanetId,p.travelTarget)':'1';
   const term=speed(v)?'phase(p,hSpeed,'+base+')':base+' / hSpeed';
   patch('('+fixed+' + '+base+' / hSpeed)',fac+'*('+fixed+' + '+term+')');
  }
  if(path(v))patch('            p.travelEta = 30;','            p.travelEta = 30*steps(planets,p.fleetPlanetId,p.travelTarget);');
 }
}
