// Lire les archives des cartes sans extraction et vérifier les liaisons et définitions de PNJ.
import fs from 'node:fs';
import path from 'node:path';
import {scenario} from './archive.mjs';
import assert from 'node:assert/strict';
import {out,ids,frIds,rows,entry,ent,at,round,sum,avg,uniq,group,count,csv,saveJson,starter,formation,player,price,lookup,layers,loc} from './base.mjs';
const unique=new Map();
for(const [i,folder] of layers.entries()){
 const dir=path.join(folder,'scenarios');if(!fs.existsSync(dir))continue;
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.scenario')))if(!unique.has(f))unique.set(f,[i+1,path.join(dir,f)]);
}
const rec=lookup('uniforms/galaxy_generator.uniforms'),opts=lookup('uniforms/player.uniforms');
const npcs=Object.fromEntries(rec.obj.fillings.npc_fillings.map(f=>[f.name,f.filling]));
const registry=opts.obj.npc_players_with_reputation,fr=loc('fr'),en=loc('en');
const data=[],maps=[],routes=[],conflicts=[],placed=[],logs=[],probes=[],bad=[],manifests=[],overrides=[];
const fsum=Object.values(npcs).filter(t=>t.npc_filling_type==='friendly_faction').length;
const esum=Object.values(npcs).filter(t=>t.npc_filling_type==='enemy_faction').length;
function collect(o,key,ar=[]){
 if(!o||typeof o!=='object')return ar;
 for(const [k,v] of Object.entries(o)){if(k===key)ar.push(v);else collect(v,key,ar)}return ar;
}
for(const [name,q] of Object.entries(npcs)){
 const uid=q.player_definition,p=player(uid),npc=p?.npc,v=npc?.visuals?.[0]||{};
 const rewards=uniq(collect(npc,'reward').filter(t=>typeof t==='string'));
 data.push({PNJ:name,Définition:uid,Nom:fr[v.name],Type:q.npc_filling_type,Allié_au_début:npc?.start_allied_to_playable_players,Réputation:registry.includes(uid),Récompenses:rewards,Métal:!!npc?.metal_market,Cristal:!!npc?.crystal_market,Exotiques:!!npc?.exotic_market,Offres_aux_enchères:!!npc?.auctions,Source:at(rec,'"'+name+'"'),Fichier:entry(uid,'player').source});
}
for(const [file,[layer,full]] of unique){
 let v;try{v=scenario(fs.readFileSync(full))}catch(e){bad.push({file,layer,error:e.message.slice(0,200)});continue}
 const info=v.scenario_info||{},chart=v.galaxy_chart,generator=v.galaxy_chart_generator_params;
 const head={Fichier:file,Source:'L'+layer+'/scenarios/'+file,Nom:fr[info.name]||en[info.name]||info.name,Joueurs:info.desired_player_slots_configuration?.player_count};
 const fixed=!!chart,systems=generator?.solar_systems||[];
 const nodes=[];
 function add(node){nodes.push(node);for(const n of node.child_nodes||[])add(n)}
 for(const n of chart?.root_nodes||[])add(n);
 const asks=fixed?nodes.filter(n=>n.ownership?.npc_filling_type||n.ownership?.npc_filling_name).map(n=>({...n.ownership,where:n.id})):systems.flatMap((s,i)=>(s.npcs||[]).map(n=>({...n,where:'système '+(i+1)})));
 const totals={};let lacking=0,incompatible=0;
 const permitted=uniq([...Object.keys(npcs),...(v.galaxy_chart_fillings?.npc_fillings||[]).map(t=>t.name)]);
 for(const obj of asks){
   const f=obj.npc_filling_name,t=obj.npc_filling_type||'', qtd=Array.isArray(obj.count)?obj.count.at(-1):obj.count??1;
   let expected=npcs[f]?.npc_filling_type;
   const cls=t||expected;
   if(cls)totals[cls]=(totals[cls]||0)+qtd;
   const reason=f&&!permitted.includes(f)?'nom hors registre actif':t&&expected&&expected!==t?'type en conflit':'';
   if(reason==='nom hors registre actif')lacking++;
   if(reason==='type en conflit')incompatible++;
   const req={...head,Repère:obj.where,PNJ:f,Type:t,Classe_centrale:expected,Nombre:qtd,Classement:reason||'compatible ou tirage',Preuve:f&&npcs[f]?at(rec,'"'+f+'"'):'',Fichier_interne:fixed?'galaxy_chart.json':'galaxy_chart_generator_params.json'};
   placed.push(req);if(reason)conflicts.push(req);
 }
 const allies=totals.friendly_faction||0,enemies=totals.enemy_faction||0;
 maps.push({...head,Type:fixed?'fixe':'générée',Planètes:info.planet_counts,Étoiles:info.star_counts,PNJ_annoncés:info.has_npcs,Amitié_demandée:allies,Ennemis_demandés:enemies,Déficit_potentiel_amical:Math.max(0,allies-fsum),Déficit_potentiel_ennemi:Math.max(0,enemies-esum),Hors_liste:lacking,Conflit_de_type:incompatible,Limite:fixed?'Nœuds de la carte':'Somme des systèmes déclarés, certains sont optionnels'});
 if(layer!==1||!fixed)continue;
 const worlds=nodes.filter(n=>n.ownership?.player_index!=null);
 const neighbors=new Map(nodes.map(n=>[n.id,[]]));
 for(const e of chart.phase_lanes){neighbors.get(e.node_a).push(e.node_b);neighbors.get(e.node_b).push(e.node_a)}
 const excluded=nodes.filter(n=>n.ownership?.npc_filling_name).map(n=>n.id),centers=chart.root_nodes.map(t=>t.id);
 const bfs=(root,exclude=[])=>{
   const disabled=new Set(exclude),closed=new Map([[root,0]]),path=[root];
   for(let j=0;j<path.length;j++){
    const n=path[j];
    for(const k of neighbors.get(n))if(!disabled.has(k)&&!closed.has(k)){closed.set(k,closed.get(n)+1);path.push(k)}
   }
   return closed;
 };
 for(const home of worlds){
  const before=bfs(home.id),d=bfs(home.id,excluded);
  const exits=neighbors.get(home.id).filter(k=>!excluded.includes(k));
  const enemy=worlds.filter(t=>t.id!==home.id);
  const route=dist=>enemy.every(k=>dist.has(k.id))&&centers.every(k=>dist.has(k));
  const choke=nodes.filter(t=>!excluded.includes(t.id)&&!worlds.includes(t)&&!centers.includes(t.id)&&!route(bfs(home.id,[...excluded,t.id])));
  const closest=set=>Math.min(...set.map(k=>d.get(k.id)??Infinity));
  const ranked=excluded.map(k=>({node:k,dist:before.get(k),id:nodes.find(n=>n.id===k).ownership.npc_filling_name}));
  const near=ranked.filter(t=>t.dist===Math.min(...ranked.map(o=>o.dist)));
  const topology=ranked.some(t=>t.node===56&&t.id==='sgr_aschen')?['actuel','Tok’ra au nœud 56','Échange 55 et 60 + type 56']:['actuel'];
  for(const test of topology){
    const changed=a=>test.startsWith('Échange')?({55:'sgr_ursini',60:'sgr_asurans'}[a.node]||a.id):test==='actuel'||a.node!==56?a.id:'sgr_tokra';
    const friendly=t=>npcs[changed(t)]?.npc_filling_type==='friendly_faction';
    const allies=ranked.filter(friendly),enemies=ranked.filter(t=>!friendly(t));
    const distance=ar=>ar.length?Math.min(...ar.map(t=>t.dist)):null;
    probes.push({...head,Siège:home.ownership.player_index+1,Variante:test,Proches:near.map(changed),Alliés_proches:near.filter(friendly).length,Hostiles_proches:near.filter(t=>!friendly(t)).length,Distance_allié:distance(allies),Distance_ennemi:distance(enemies),Total_alliés:allies.length,Total_hostiles:enemies.length,PNJ_distincts:uniq(ranked.map(changed)).length});
  }
  const asymmetry=exits.map(k=>nodes.find(n=>n.id===k)).map(k=>k.filling_name+' '+round(Math.hypot(...k.position.map((v,i)=>v-home.position[i])),1));
  routes.push({...head,Siège:home.ownership.player_index+1,Origine:home.id,Sorties:exits,Connexions:asymmetry,Plus_proche_capitale:closest(enemy),Centre_sans_PNJ:Math.min(...centers.map(k=>d.get(k)??Infinity)),Jusqu_aux_PNJ:excluded.map(t=>t+' à '+before.get(t)),Connexe:before.size===nodes.length,Connexe_sans_PNJ:d.size===nodes.length-excluded.length,Perte_d_une_sortie_tolérée:exits.every(t=>route(bfs(home.id,[...excluded,t]))),Passages_obligés:choke.map(t=>t.id),Orbites_fixes:!nodes.some(n=>n.orbit_speed_scalar!==0&&n.orbit_speed_scalar!=null)});
 }
}
for(const [k,v] of Object.entries({factions_mineures:data,cartes:maps,routes:routes,noeuds_pnj:placed,incompatibilites_pnj:conflicts}))csv(k,v);
csv('voisinage',probes);
// Parcourir les 6! permutations pour minimiser le nombre d'identités déplacées.
const reference=probes.filter(t=>t.Joueurs===6&&t.Variante==='actuel').sort((a,b)=>a.Siège-b.Siège);
const original=placed.filter(t=>t.Fichier==='sgr87_routes_6.scenario').sort((a,b)=>a.Repère-b.Repère);
const list=original.map(t=>t.PNJ);
const variants=[];
function testOrders(seq,remaining){
 if(remaining.length){for(const item of remaining)testOrders(seq.concat(item),remaining.filter(k=>k!==item));return}
 const linked=Object.fromEntries(list.map((v,i)=>[v,seq[i]]));
 const balance=reference.map(t=>t.Proches.filter(x=>npcs[linked[x]].npc_filling_type==='friendly_faction').length);
 const score=balance.filter(t=>t!==1).length;
 variants.push({Nœuds_55_à_60:seq,Alliés_par_siège:balance,Sièges_sans_parité:score,Déplacements:seq.filter((t,i)=>t!==list[i]).length,Types_à_corriger:seq.filter((t,i)=>npcs[t].npc_filling_type!==original[i].Type).length});
}
testOrders([],list);
variants.sort((a,b)=>a.Sièges_sans_parité-b.Sièges_sans_parité||a.Déplacements-b.Déplacements||a.Types_à_corriger-b.Types_à_corriger);
assert.equal(variants.length,720);
assert.equal(variants[0].Déplacements,2);
assert.ok(probes.filter(t=>t.Variante.startsWith('Échange')).every(t=>t.Alliés_proches===1&&t.Hostiles_proches===1));
csv('permutations_couronne',variants);
const meta={nombre:unique.size,ouvertes:maps.length,non_lues:bad,par_couche:count(maps.map(t=>t.Source.slice(0,2))),publiques:maps.filter(t=>t.Fichier.startsWith('public_')).length,fixes:maps.filter(t=>t.Type==='fixe').length,ami:fsum,ennemi:esum,sièges:routes.length,sorties_insuffisantes:routes.filter(t=>!t.Connexe_sans_PNJ||!t.Perte_d_une_sortie_tolérée||t.Sorties.length<2).length,conflits:count(conflicts.map(t=>t.Classement)),personnalisés:conflicts.filter(t=>t.Source.startsWith('L1')),déficit_amis:maps.filter(t=>t.Déficit_potentiel_amical>0).map(t=>t.Fichier),déficit_ennemis:maps.filter(t=>t.Déficit_potentiel_ennemi>0).map(t=>t.Fichier)};
saveJson('donnees/bilan_cartes.json',meta);
console.log({...meta,non_lues:bad.slice(0,2),déficit_ennemis:meta.déficit_ennemis.length});
