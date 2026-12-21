// Cibles ponctuelles sur le plan de la coque. Estimation des lignes de tir indépendamment du moteur.
import path from 'node:path';
import assert from 'node:assert/strict';
import {out,rows,ent,entry,at,round,sum,avg,uniq,group,csv,saveJson} from './base.mjs';
const units=rows(path.join(out,'donnees/unites.csv')).filter(t=>t.Faction!=='Annexe');
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=v=>v.map(t=>t/Math.sqrt(dot(v,v)));
const angle=(y,x)=>Math.atan2(y,x)*180/Math.PI;
const includes=(a,v)=>a.min_angle-.0001<=v&&v<=a.max_angle+.0001;
const vector=degrees=>[Math.sin(degrees*Math.PI/180),0,Math.cos(degrees*Math.PI/180)];
function fixed(u){
 return (ent(u.ID).weapons?.weapons||[]).filter(m=>!m.required_unit_item&&!m.required_research_prerequisites)
  .map(m=>{const w=ent(m.weapon,'weapon'),f=norm(m.forward),side=norm(cross(m.up,f)),up=cross(f,side);
   return {id:m.weapon,w,m,side,up,f,rate:(w.damage||0)/(w.cooldown_duration||1),pd:w.tags?.includes('point_defense')}});
}
function seen({m,side,up,f},v){
 const forward=dot(f,v),x=dot(side,v),y=dot(up,v);
 const yaw=angle(x,forward),pitch=angle(y,Math.hypot(x,forward));
 return includes(m.yaw_arc,yaw)&&includes(m.pitch_arc,pitch);
}
const directions=Array.from({length:360},(_,i)=>vector(i));
const ar=[],angles=[],raids=[],sources=[];
for(const u of units){
 const pool=fixed(u).filter(m=>!m.pd&&m.w.weapon_type!=='planet_bombing');
 if(!pool.length)continue;
 const lead=pool.filter(x=>x.w.range>= +u.Portée_index);
 const calc=pool=>directions.map(dir=>sum(pool.filter(w=>seen(w,dir)).map(m=>m.rate)));
 const points=calc(pool), atRange=calc(lead);const best=Math.max(...points),gross=sum(pool.map(m=>m.rate));
 ar.push({Faction:u.Faction,ID:u.ID,Nom:u.Nom_FR,Montages:pool.length,Total_nominal:round(gross),Avant:round(points[0]),Droite:round(points[90]),Arrière:round(points[180]),Gauche:round(points[270]),Premier_angle_optimal:points.indexOf(best),Meilleur_angle:round(best),Part_concentrable_pct:gross?round(best*100/gross):null,Portée_index:u.Portée_index,Avant_à_cette_portée:round(atRange[0]),Moyenne_tous_angles:round(avg(points)),Source:u.Source});
}
csv('angles',ar);
const ship=units.find(t=>t.ID==='wraith_cruiser_destroyer'),id='wraith_cruiser_destroyer_plasma_light__wraith_cruiser_destroyer';
const six=fixed(ship).filter(t=>t.id===id);
assert.equal(six.length,6);
for(const [i,t] of directions.entries())angles.push({Angle_degrés:i,Montages:sum(six.map(x=>+seen(x,t))),DPS_nominal:sum(six.filter(x=>seen(x,t)).map(m=>m.rate))});
csv('fleche_arcs',angles);
const w=six[0].w;
assert.equal(angles[0].Montages,0);assert.equal(angles[90].Montages,2);assert.equal(Math.max(...angles.map(t=>t.Montages)),3);
for(const value of [10000,16000,30000,60000,86000]){
 for(const range of [...new Set([w.range,8600,86000])]){
  for(const u of units.filter(t=>t.Type==='corvette'&&t.Faction!=="Ba'al")){
   const speed=+u.Vitesse, closure=(value-8000)/speed;
   const acq=w.target_acquired_duration_required_to_fire;
   const start=Math.max(0,(value-range)/speed)+acq,velocity=w.firing.travel_speed;
   let hits=0, fired=0,impact=null;
   for(let time=start;time<closure;time+=w.cooldown_duration){
    fired++;
    const hit=time+(value-time*speed)/(velocity+speed);
    if(hit<closure){impact??=hit;hits++}
   }
   for(const direction of [0,90,120,180]){
    const mounts=angles[direction].Montages;
    raids.push({Cible:u.ID,Faction:u.Faction,Vitesse:speed,Portée_testée:range,Configuration:range===w.range?'actuelle':range===86000?'ancienne':'hypothèse',Distance_initiale:value,Angle:direction,Montages:mounts,Approche_avant_8000_s:round(closure),Première_touche_avant_8000_s:mounts&&impact!=null?round(impact):null,Cycles_tirés_avant_8000:mounts*fired,Cycles_arrivés_avant_8000:mounts*hits,Brut_avant_8000:mounts*hits*w.damage,PV_cible:u.PV_bruts,Rapport_brut_pct:round(mounts*hits*w.damage*100/Number(u.PV_bruts)),Source:ship.Source,Arme:at(entry(id,'weapon'),'"range"')});
   }
  }
 }
}
csv('fleche_approches',raids);
const summary={arcs:ar.length,batteries:ar.filter(t=>t.Part_concentrable_pct!=null&&t.Part_concentrable_pct<70).length,approches:raids.length,maximum:Math.max(...angles.map(t=>t.Montages)),exemple:raids.filter(t=>t.Cible==='goauld_corvette_teltak'&&t.Angle===90&&t.Portée_testée!==8000&&[30000,60000].includes(t.Distance_initiale)).map(t=>[t.Distance_initiale,t.Portée_testée,t.Brut_avant_8000])};
saveJson('donnees/bilan_angles.json',summary);console.log(summary);
