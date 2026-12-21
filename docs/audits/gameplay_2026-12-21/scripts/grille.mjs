// Plan expérimental du 21 décembre. Une graine indépendante par bloc. Les rotations restent groupées.
import {alter,setup} from './variantes.mjs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {sim,ids,ent,starter,player,formation,isGoa,read,sum,lookup} from './base.mjs';
import {loadAllGameData} from '../../../../scripts/simulator/data_loader.mjs';
import {createRng,DOCTRINES,MAP_SIZES} from '../../../../scripts/simulator/match_engine.mjs';
export const sizes=MAP_SIZES,formats=['Duel','Chacun pour soi'],ecos=['balanced','metal_rich','crystal_rich','commerce_rich'],profils=DOCTRINES;
export const fields=['faction','actif','planetes','plafond','recherches','palier','titan','bases','colonie','capital','usine','T4','flotte','sieges','sans_bombe','double','mesures','achats','sujets','tues','perdus','labsM','labsC','ultime','raffinerieMobile','queueIncluse','prise','destruction','credits','metal','cristal'];
export function* blocks(nd,nf,who='tous'){
 for(let m=0;m<2;m++)for(let z=0;z<sizes.length;z++){
  for(let b=0;b<(m?nf:nd);b++)for(let i=0;i<(m?1:7);i++)for(let j=i+1;j<(m?2:8);j++){
   if(!m&&who!=='tous'&&![i,j].some(q=>who.split(',').includes(String(q))))continue;
   const seed=61000000+m*10000000+z*1000000+100*b+i*10+j;
   const rand=createRng(seed+7201729);
   const rnd=arr=>{for(let k=arr.length-1;k>0;k--){const o=Math.floor(rand()*(k+1));[arr[o],arr[k]]=[arr[k],arr[o]]}return arr};
   const factions=m?rnd([0,1,2,3,4,5,6,7]):[i,j];
   const biome=b%4,x=Math.floor(b/4),batch=Math.floor(x/5);
   const docs=m?factions.map(k=>(k%5+x+Math.floor(k/5)*2)%5):[x%5,(x*2+batch+i+j)%5];
   const militia=[.85,.95,1,1.05,1.15][(x+biome+batch*2+i+j)%5];
   yield {key:[m,z,b,i,j].join('-'),m,z,b,seed,biome,militia,factions,docs};
  }
 }
}
export function opts(block,rotation,variant){
 const {seed,biome,militia,z,docs,factions}=block;
 const shift=ar=>[...ar.slice(rotation),...ar.slice(0,rotation)];
 const maxTimeSec=variant==='commun'?5400:variant==='prolonge'?10800:z<3?5400:7200;
 return [shift(factions).map(n=>ids[n]),{seed,ecoBias:ecos[biome],militiaMult:militia,mapSize:sizes[z],doctrines:shift(docs).map(n=>profils[n]),maxTimeSec,marketsEnabled:true,raidsEnabled:true}];
}
export const url=src=>'data:text/javascript;base64,'+Buffer.from(src).toString('base64');
export function data(variant){
 const g=loadAllGameData();
 return setup(g,variant);
}
export async function makeMatch(variant='actuel'){
 let s=read(path.join(sim,'match_engine.mjs')).replaceAll('\r','');
 const patch=(mark,body)=>{
  assert.equal(s.split(mark).length,2,'Ancre de mesure absente ou répétée '+mark);
  s=s.replace(mark,()=>body);
 };
 patch("'./combat_engine.mjs'",JSON.stringify(pathToFileURL(path.join(sim,'combat_engine.mjs')).href));
 patch('      eliminatedAt: -1', '      eliminatedAt: -1,obs:{col:null,cap:null,us:null,quatre:null,bomb:0,vide:0,doublon:0,sv:{},built:{},capture:0}');
 patch('      if (myPlanets.length > p.peakPlanets)', '      if(myPlanets.length>1)p.obs.col??=t;\n      if (myPlanets.length > p.peakPlanets)');
 patch('          p.techs.add(q.id);','          p.techs.add(q.id);if(q.tier===4)p.obs.quatre??=t;');
 patch('          p.exoticFactories++;','          p.exoticFactories++;p.obs.us??=t;');
 patch("          if (q.role === 'titan' && p.titanBuiltAt < 0)",'          if(!q.initial){p.obs.built[q.uid]=(p.obs.built[q.uid]||0)+1; if(q.role==="capital")p.obs.cap??=t;}\n          if (q.role === "titan" && p.titanBuiltAt < 0)');
 patch('              targetPl.hp -= bombDps * bombDuration;','              p.obs.bomb++;p.obs.vide+=+(bombDps===0);p.obs.capture+=+(targetPl.hp<=bombDps*bombDuration);\n              targetPl.hp -= bombDps * bombDuration;');
 patch('      const homeUnderThreat = players.some(ep =>',[
 '      if([300,600,1200,1800,2700,3600,5400,7200].includes(t)){',
 '        const sup=p.fleet.reduce((a,b)=>a+b.supply,0)+(f.extraSupply||0);',
 '        p.obs.sv[t]=[myPlanets.length,sup,p.maxSupply,Math.round(p.credits),Math.round(p.metal),Math.round(p.crystal),p.techs.size,p.milLabs,p.civLabs,p.fleet.filter(sh=>sh.role==="capital").length];',
 '      }',
 '      if(p.shipQueue.filter(q=>q.role==="titan").length>1)p.obs.doublon++;',
 '      const homeUnderThreat = players.some(ep =>'
 ].join('\n'));
 patch('      abHeal: Math.round(p.totalAbHeal)','      abHeal: Math.round(p.totalAbHeal),obs:{...p.obs,tech:[...p.techs],ult:+p.techs.has(p.faction.ultimateTech),mobile:+p.mobileInstalled,fl:p.fleet.reduce((a,b)=>a+b.supply,0),used:getUsedSupply(p),mil:p.milLabs,civ:p.civLabs,dead:p.eliminatedAt,balances:[p.credits,p.metal,p.crystal].map(Math.round)}');
 // Points d'insertion des variantes. Le témoin ci-dessus ne fait que lire les compteurs.
 if(variant==='cartes'){
   const {graphs,graphMap}=await import('./topologies.mjs');
   const lo=s.indexOf('  const planets = factionIds.length === 2'),hi=s.indexOf('  const players = factionIds.map(',lo);
   assert.ok(lo>=0&&hi>lo);
   patch(s.slice(lo,hi),'  const planets = reorder(graphMap(realGraphs[factionIds.length===2?0:1][opts.chart],BIOME_PROFILES,pickBiome,rng,ecoBias,militiaMult),opts);\n');
   s+='\nconst realGraphs='+JSON.stringify(graphs)+';\n'+graphMap.toString()+'\n'+reorder.toString()+'\n';
 }
 alter(variant,patch);
 s+='\nexport {computeMaxSupply,computePlanetIncome,getUsedSupply,scoreUnitForBuild};';
 return import(url(s));
}
export function compact(p,full=true){
 const t=p.obs;
 return [ids.indexOf(p.factionId),p.alive?1:0,p.planetsEnd,p.peakMaxSupply,p.techsDone,p.maxTier,p.titanBuiltAt,p.starbasesBuilt,t.col,t.cap,t.us,t.quatre,t.fl,t.bomb,t.vide,t.doublon,full?t.sv:null,full?t.built:null,full?t.tech:null,p.supplyKilled,p.supplyLost,t.mil,t.civ,t.ult,t.mobile,t.used,t.capture,t.dead,...t.balances];
}
function reorder(planets,opts){
 if(opts.order==='original')return planets;
 const index=planets.map(go=>go.id);
 if(opts.order==='inversé')index.reverse();
 else{
  const rnd=createRng(opts.seed^192005);
  for(let k=index.length-1;k>0;k--){const j=Math.floor(rnd()*(k+1));[index[j],index[k]]=[index[k],index[j]]}
 }
 return planets.map(go=>({...go,id:index[go.id],neighbors:go.neighbors.map(q=>index[q])})).sort((a,b)=>a.id-b.id);
}
