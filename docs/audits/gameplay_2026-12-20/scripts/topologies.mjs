// Épreuve de sensibilité. On lit le tracé installé en mémoire, sans redistribuer les scénarios.
import path from 'node:path';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {layers,loc,csv,saveJson,uniq,count,round,sum,avg,med} from './base.mjs';
import {scenario} from './archive.mjs';
export const selection=[
 ['public_face_off','public_power_struggle','sgr87_routes_2','public_storm_front'],
 ['public_titans_of_cimtar','public_all_as_one','public_exavorta','public_ashred']
];
const txt=loc('fr'), en=loc('en');
const all=[];
function build(name,m,z){
 const file=layers.map(dir=>path.join(dir,'scenarios',name+'.scenario')).find(f=>fs.existsSync(f));
 const {galaxy_chart:chart,scenario_info:info}=scenario(fs.readFileSync(file));
 const nodes=[];
 function add(node){nodes.push(node);for(const n of node.child_nodes||[])add(n)}
 chart.root_nodes.forEach(add);
 const byId=new Map(nodes.map(t=>[t.id,t])),adj=new Map(nodes.map(n=>[n.id,[]]));
 for(const e of chart.phase_lanes){adj.get(e.node_a).push(e.node_b);adj.get(e.node_b).push(e.node_a)}
 const homes=nodes.filter(t=>t.ownership?.player_index!=null).toSorted((a,b)=>a.ownership.player_index-b.ownership.player_index);
 assert.equal(homes.length,[2,8][m]);assert.ok(homes.every(h=>h.filling_name==='player_home_planet'));
 const blocked=nodes.filter(t=>t.ownership&&t.ownership.player_index==null);
 const transit=nodes.filter(t=>/star$|uncolonizable|fixture/.test(t.filling_name));
 const connected=new Set(homes.map(t=>t.id)),todo=[...connected];
 for(let i=0;i<todo.length;i++)for(const target of adj.get(todo[i]))if(!blocked.includes(byId.get(target))&&!connected.has(target)){todo.push(target);connected.add(target)}
 const keep=nodes.filter(t=>!transit.includes(t)&&!blocked.includes(t)&&connected.has(t.id));
 const ordered=[...homes,...keep.filter(t=>!homes.includes(t))];
 const graph=ordered.map((o,i)=>{
  const neighbors=[],seen=new Set([o.id]);
  function next(k){
   if(seen.has(k))return;seen.add(k);
   const v=byId.get(k);
   if(blocked.includes(v))return;
   if(transit.includes(v)){for(const n of adj.get(k))next(n);return}
   const target=ordered.indexOf(v);assert.ok(target>=0);neighbors.push(target);
  }
  for(const k of adj.get(o.id))next(k);
  return {id:i,home:i<homes.length?i:-1,neighbors,biome:o.filling_name.replace(/random_|_planet/g,'')};
 });
 const steps=homes.map((h,i)=>{
  const q=[i],seen=new Map([[i,0]]);
  for(let j=0;j<q.length;j++)for(const r of graph[q[j]].neighbors)if(!seen.has(r)){seen.set(r,seen.get(q[j])+1);q.push(r)}
  return Array.from({length:graph.length},(_,k)=>seen.get(k)??Infinity);
 });
 for(const n of graph){
  n.depth=Math.min(...steps.map(d=>d[n.id]));
  if(!Number.isFinite(n.depth))throw Error(name+' déconnecté '+n.id);
  for(const k of n.neighbors)assert.ok(graph[k].neighbors.includes(n.id));
 }
 const distances=steps.map((d,i)=>Math.min(...d.slice(0,homes.length).filter((t,k)=>k!==i)));
 assert.ok(distances.every(Number.isFinite));
 all.push({Format:m?'Chacun pour soi':'Duel',Groupe:z+1,ID:name,Nom:txt[info.name]||en[info.name]||name,Planètes_déclarées:info.planet_counts,Nœuds_bruts:nodes.length,Liaisons_brutes:chart.phase_lanes.length,Bloqués_PNJ:blocked.length,Transits_contractés:transit.length,Nœuds_simulés:graph.length,Liaisons_retenues:sum(graph.map(t=>t.neighbors.length))/2,Degrés_capitales:graph.slice(0,homes.length).map(t=>t.neighbors.length),Distance_adversaire_le_plus_proche:distances,Indices_originaux:homes.map(h=>h.ownership.player_index)});
 all.at(-1).Annexes_derrière_PNJ=nodes.filter(t=>!connected.has(t.id)&&!blocked.includes(t)&&!transit.includes(t)).length;
 return graph;
}
export const graphs=selection.map((names,m)=>names.map((n,z)=>build(n,m,z)));
export const counts=graphs.map(row=>row.map(ar=>ar.length));
export function graphMap(graph,keys,pick,rng,bias,mult){
 return graph.map(n=>{
  const id=n.id,home=n.home>=0;
  let tp=home?'terran':n.biome.replace('home_','');
  if(tp==='ice_volcanic')tp=rng()<.5?'ice':'volcanic';
  if(tp.includes('asteroid')||tp.includes('moon')||tp==='poor')tp='asteroid';
  if(tp==='swamp')tp='oceanic';
  if(tp==='barren')tp='desert';
  if(tp.startsWith('rich'))tp=rng()<.5?'crystalline':'oceanic';
  if(!keys[tp])tp=pick(rng,bias);
  const a=keys[tp];
  const hp=home?5000:a.baseHp;
  return {id,owner:n.home,isHome:home,homeOf:n.home,type:tp,pop:home?180:40,popCap:a.popCap,metalAst:a.metalAst,crysAst:a.crysAst,metalExt:0,crysExt:0,commLv:home?1:0,mineLv:home?1:0,defLv:home?1:0,logLv:home?1:0,hp,maxHp:hp,militiaSup:home?0:Math.round(a.militiaSup*(.7+.35*Math.min(3,n.depth))*mult),neighbors:[...n.neighbors],structures:[],starbase:false,planetItems:[]};
 });
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 csv('traces',all);saveJson('donnees/bilan_traces.json',all);
 console.log(all.map(r=>[r.Nom,r.Nœuds_simulés,r.Distance_adversaire_le_plus_proche.join('/')].join(' ')).join('\n'));
}
